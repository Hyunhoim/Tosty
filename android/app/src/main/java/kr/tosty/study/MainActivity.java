package kr.tosty.study;

import android.app.Activity;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.URLConnection;
import java.net.*;
import org.json.JSONObject;

public class MainActivity extends Activity {
    static final String ROOT="https://appassets.androidplatform.net/";
    WebView web;
    CloudClient cloud;
    KakaoAccount account;
    PermissionRequest microphone;
    boolean local(Uri uri){return uri.toString().startsWith(ROOT);}
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        cloud=new CloudClient(this);
        account=new KakaoAccount(this);
        FrameLayout frame=new FrameLayout(this);
        web=new WebView(this);
        frame.addView(web);
        setContentView(frame);
        frame.setOnApplyWindowInsetsListener((v,w)->{
            if(Build.VERSION.SDK_INT>=30){
                android.graphics.Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            }
            return w;
        });
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportMultipleWindows(false);
        web.addJavascriptInterface(new Feedback(),"TostyPhone");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                return !local(r.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl();
                if(!local(uri))return new WebResourceResponse("text/plain","UTF-8",null);
                String name=uri.getPath().substring(1);
                if(name.isEmpty())name="index.html";
                if(name.contains("..")||name.contains("\\"))return new WebResourceResponse("text/plain","UTF-8",null);
                String type=URLConnection.guessContentTypeFromName(name);
                if(name.endsWith(".js"))type="application/javascript";
                if(name.endsWith(".css"))type="text/css";
                if(name.endsWith(".mp3"))type="audio/mpeg";
                if(name.endsWith(".svg"))type="image/svg+xml";
                if(name.endsWith(".woff2"))type="font/woff2";
                try{return new WebResourceResponse(type,null,getAssets().open(name));}
                catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",null);}
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r){
                if(!local(r.getOrigin())||microphone!=null||!java.util.Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){r.deny();return;}
                microphone=r;
                if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)grantMic(true);
                else requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},7);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r){if(microphone==r)microphone=null;}
        });
        web.loadUrl(ROOT+"index.html");
    }
    void grantMic(boolean ok){
        if(microphone==null)return;
        if(ok)microphone.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else microphone.deny();
        microphone=null;
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] grants){
        super.onRequestPermissionsResult(code,permissions,grants);
        if(code==7)grantMic(grants.length==1&&grants[0]==PackageManager.PERMISSION_GRANTED);
    }
    byte[] export;
    @Override protected void onActivityResult(int code,int result,android.content.Intent data){
        super.onActivityResult(code,result,data);
        if(code!=8)return;
        final byte[] content=export;
        export=null;
        if(result!=RESULT_OK||content==null||data==null||data.getData()==null)return;
        new Thread(()->{
            try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
                out.write(content);
            }catch(Exception e){runOnUiThread(()->Toast.makeText(this,"녹음 저장 실패",Toast.LENGTH_LONG).show());}
        }).start();
    }
    void deliver(int id,String result){
        String script="window.tostyReceive?.("+id+","+JSONObject.quote(result)+")";
        web.post(()->{if(!isDestroyed())web.evaluateJavascript(script,null);});
    }
    public final class Feedback {
        @JavascriptInterface public void saveAudio(String b64,boolean mp4){
            if(b64.length()>14000000)return;
            final byte[] bytes=android.util.Base64.decode(b64,0);
            runOnUiThread(()->{
                if(export!=null)return;
                export=bytes;
                android.content.Intent pick=new android.content.Intent(android.content.Intent.ACTION_CREATE_DOCUMENT);
                pick.setType(mp4?"audio/mp4":"audio/webm");
                pick.putExtra(android.content.Intent.EXTRA_TITLE,"Tosty-"+System.currentTimeMillis()+(mp4?".m4a":".webm"));
                startActivityForResult(pick,8);
            });
        }
        @JavascriptInterface public String endpoint(){return cloud.address();}
        @JavascriptInterface public boolean signedIn(){return account.signedIn();}
        @JavascriptInterface public void request(int id,String route,String data){
            if(route.equals("login")||route.equals("logout")){
                runOnUiThread(()->account.handle(id,route.equals("logout")));
                return;
            }
            if(!route.matches("status|coach|grade[?]id=[PM][1-5]-[0-9]{3}")||data.length()>3200000)return;
            new Thread(()->{
                String result;
                try{
                    result=cloud.request(route,data,account.token()).toString();
                }catch(Exception e){result="{\"error\":\"채점 서버 연결을 확인하세요.\"}";}
                deliver(id,result);
            }).start();
        }
        @JavascriptInterface public void tap(boolean confirm){
            web.post(()->web.performHapticFeedback(confirm&&Build.VERSION.SDK_INT>=30?HapticFeedbackConstants.CONFIRM:HapticFeedbackConstants.CLOCK_TICK));
        }
        @JavascriptInterface public void awake(boolean on){web.post(()->web.setKeepScreenOn(on));}
    }
    @Override public void onBackPressed(){
        if(web.getUrl()!=null&&web.getUrl().contains("/content/mock-01/"))web.evaluateJavascript("document.getElementById('return')?.click()",null);
        else if(web.canGoBack())web.goBack();else super.onBackPressed();
    }
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
