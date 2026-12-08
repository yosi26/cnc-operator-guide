package app.opguide.cnc;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;
public class Client extends WebViewClient {
  static final String HOST = "appassets.androidplatform.net";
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
  @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
    Uri u = r.getUrl();
    if (!HOST.equals(u.getHost())) return null;
    String path = u.getPath(); if (path == null || path.equals("/")) path = "/index.html";
    try {
      InputStream in = act.getAssets().open(path.substring(1));
      String m = mime(path);
      return new WebResourceResponse(m, m.startsWith("text/") || m.endsWith("javascript") ? "UTF-8" : null, in);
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
