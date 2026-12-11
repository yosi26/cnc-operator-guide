package app.opguide.cnc;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/* Serves the guide under https://appassets.androidplatform.net/.
   With internet, every file comes from the live site, so the app always matches the site
   (new chapters and new 3D models appear without a new APK). Each file is kept on the phone,
   so the last version seen also opens offline. The copy bundled in the APK is the fallback
   for the very first run without internet. */
public class Client extends WebViewClient {
  static final String HOST = "appassets.androidplatform.net";
  static final String SITE = "https://yosi26.github.io/cnc-operator-guide";
  private final Activity act;
  public Client(Activity a) { act = a; }
  static String mime(String p) {
    p = p.toLowerCase();
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js")) return "application/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".glb")) return "model/gltf-binary";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".webp")) return "image/webp";
    if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
    if (p.endsWith(".svg")) return "image/svg+xml";
    if (p.endsWith(".json")) return "application/json";
    return "application/octet-stream";
  }
  private File cached(String path) { return new File(new File(act.getFilesDir(), "site"), path.substring(1)); }
  /* Downloads one file from the live site into the phone's copy. Returns false without internet. */
  private boolean fetch(String path, File dest) {
    HttpURLConnection c = null;
    try {
      boolean big = path.endsWith(".glb");
      c = (HttpURLConnection) new URL(SITE + path).openConnection();
      c.setConnectTimeout(big ? 8000 : 4000);
      c.setReadTimeout(big ? 60000 : 8000);
      c.setUseCaches(false);
      /* Ask only for files that changed, so a 3D model is downloaded once, not on every view. */
      if (dest.exists()) c.setIfModifiedSince(dest.lastModified());
      int code = c.getResponseCode();
      if (code == 304) return true;
      if (code != 200) return false;
      long mod = c.getLastModified();
      dest.getParentFile().mkdirs();
      File part = new File(dest.getPath() + ".part");
      InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part);
      byte[] buf = new byte[65536]; int n;
      while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
      out.close(); in.close();
      if (dest.exists()) dest.delete();
      if (!part.renameTo(dest)) return false;
      if (mod > 0) dest.setLastModified(mod);
      return true;
    } catch (Exception e) {
      return false;
    } finally { if (c != null) c.disconnect(); }
  }
  /* The live page offers the APK download; inside the app that button is not needed. */
  private WebResourceResponse page(InputStream in) throws java.io.IOException {
    java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
    byte[] buf = new byte[16384]; int n;
    while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
    in.close();
    String html = b.toString("UTF-8").replaceAll("window\\.APK_URL=\"[^\"]*\";?", "");
    return new WebResourceResponse("text/html", "UTF-8", new java.io.ByteArrayInputStream(html.getBytes("UTF-8")));
  }
  @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
    Uri u = r.getUrl();
    if (!HOST.equals(u.getHost())) return null;
    String path = u.getPath(); if (path == null || path.equals("/")) path = "/index.html";
    if (path.contains("..")) return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    String m = mime(path);
    String enc = m.startsWith("text/") || m.endsWith("javascript") ? "UTF-8" : null;
    File f = cached(path);
    try {
      if (fetch(path, f) || f.exists()) {
        if (path.equals("/index.html")) return page(new FileInputStream(f));
        return new WebResourceResponse(m, enc, new FileInputStream(f));
      }
      if (path.equals("/index.html")) return page(act.getAssets().open("index.html"));
      return new WebResourceResponse(m, enc, act.getAssets().open(path.substring(1)));
    } catch (Exception e) {
      return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    }
  }
  @SuppressWarnings("deprecation")
  @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
    Uri u = Uri.parse(url);
    if (HOST.equals(u.getHost())) return false;
    try { act.startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) {}
    return true;
  }
  @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
    Uri u = r.getUrl();
    if (HOST.equals(u.getHost())) return false;
    try { act.startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) {}
    return true;
  }
}
