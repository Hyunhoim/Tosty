package kr.tosty.study;

import android.content.Context;

import android.util.Base64;
import com.google.android.gms.tasks.Tasks;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.appcheck.FirebaseAppCheck;
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory;
import java.io.*;
import java.net.URL;
import java.util.concurrent.TimeUnit;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

final class CloudClient {
    private final Context context;
    private FirebaseApp app;
    private String bound;
    CloudClient(Context c) {
        context=c.getApplicationContext();
    }
    String address(){return context.getString(R.string.tosty_server);}
    private static JSONObject error(String text) throws Exception {return new JSONObject().put("error",text);}

    private JSONObject call(String base,String route,byte[] post,String auth,String integrity,String kakao) throws Exception {
        HttpsURLConnection c=(HttpsURLConnection)new URL(base+"/api/"+route).openConnection();
        try {
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(9000);
            c.setReadTimeout(post==null?12000:98000);
            if(kakao!=null)c.setRequestProperty("X-Tosty-Kakao",kakao);
            if(auth!=null){
                c.setRequestProperty("Authorization","Bearer "+auth);
                c.setRequestProperty("X-Firebase-AppCheck",integrity);
            }
            if(post!=null){
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type",!route.startsWith("grade")?"application/json":"audio/wav");
                c.setFixedLengthStreamingMode(post.length);
                try(OutputStream out=c.getOutputStream()){out.write(post);}
            }
            int code=c.getResponseCode();
            if(code>=300&&code<400)throw new IOException();
            try(InputStream in=code>=400?c.getErrorStream():c.getInputStream()){
                if(in==null)throw new IOException();
                ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                byte[] buf=new byte[8192];int n;
                while((n=in.read(buf))!=-1){
                    if(bytes.size()+n>200000)throw new IOException();
                    bytes.write(buf,0,n);
                }
                JSONObject result=new JSONObject(bytes.toString("UTF-8"));
                if(code>=400&&!result.has("error"))throw new IOException();
                return result;
            }
        }finally{c.disconnect();}
    }
    private synchronized FirebaseApp setup(String base) throws Exception {
        if(app!=null&&base.equals(bound))return app;
        JSONObject config=call(base,"config",null,null,null,null);
        if(!context.getString(R.string.tosty_project).equals(config.optString("projectId"))||!"kr.tosty.study".equals(config.optString("packageName")))throw new IOException();
        FirebaseOptions options=new FirebaseOptions.Builder()
            .setApiKey(config.getString("apiKey")).setApplicationId(config.getString("appId"))
            .setProjectId(config.getString("projectId")).setGcmSenderId(config.getString("senderId")).build();
        if(app!=null){app.delete();app=null;}
        FirebaseApp next=FirebaseApp.initializeApp(context,options,"tosty-"+config.getString("projectId"));
        FirebaseAppCheck.getInstance(next).installAppCheckProviderFactory(PlayIntegrityAppCheckProviderFactory.getInstance());
        app=next;bound=base;
        return next;
    }
    private synchronized String userToken(FirebaseApp instance) throws Exception {
        FirebaseAuth auth=FirebaseAuth.getInstance(instance);
        if(auth.getCurrentUser()==null)Tasks.await(auth.signInAnonymously(),18,TimeUnit.SECONDS);
        return Tasks.await(auth.getCurrentUser().getIdToken(false),15,TimeUnit.SECONDS).getToken();
    }
    JSONObject request(String route,String data,String kakao) throws Exception {
        String base=address();
        if(base.isEmpty())return new JSONObject().put("configured",false);
        FirebaseApp instance;
        try{instance=setup(base);}catch(Exception e){return error("Tosty 서버 주소와 인터넷 연결을 확인하세요.");}
        String user,attestation;
        try{attestation=Tasks.await(FirebaseAppCheck.getInstance(instance).getAppCheckToken(false),25,TimeUnit.SECONDS).getToken();}
        catch(Exception e){
            Throwable cause=e;
            while(cause.getCause()!=null&&cause.getCause()!=cause)cause=cause.getCause();
            String reason=cause.getClass().getSimpleName();
            if(cause instanceof com.google.android.play.core.integrity.IntegrityServiceException)
                reason+=" "+((com.google.android.play.core.integrity.IntegrityServiceException)cause).getErrorCode();
            android.util.Log.w("TostyIntegrity",reason);
            return error("기기 인증에 실패했어요. Play 스토어와 Google Play 서비스를 업데이트하고 다시 시도하세요.");
        }
        try{user=userToken(instance);}catch(Exception e){return error("Firebase 익명 로그인 설정을 확인하세요.");}
        boolean status=route.equals("status");
        JSONObject result=call(base,status?"status":route,status?null:Base64.decode(data,0),user,attestation,kakao);
        return result;
    }
}
