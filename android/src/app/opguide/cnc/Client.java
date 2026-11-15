package app.opguide.cnc;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebView;
import android.webkit.WebViewClient;
public class Client extends WebViewClient {
  private final Activity act;
  public Client(Activity a) { act = a; }
  @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
    if (url.startsWith("file:///android_asset/")) return false;
    try { act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) {}
    return true;
  }
}
