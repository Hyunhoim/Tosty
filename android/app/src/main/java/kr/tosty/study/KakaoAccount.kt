package kr.tosty.study

import com.kakao.sdk.auth.TokenManagerProvider
import com.kakao.sdk.auth.model.OAuthToken
import com.kakao.sdk.common.KakaoSdk
import com.kakao.sdk.common.model.ClientError
import com.kakao.sdk.common.model.ClientErrorCause
import com.kakao.sdk.user.UserApiClient
import org.json.JSONObject
import java.util.concurrent.CompletableFuture
import java.util.concurrent.TimeUnit

class KakaoAccount(private val activity: MainActivity) {
    private val ready = activity.getString(R.string.kakao_native_key).isNotBlank()
    private val prefs = activity.getSharedPreferences("account", 0)
    private val manager get() = TokenManagerProvider.instance.manager
    private val api get() = UserApiClient.instance
    private var busy = false
    init {
        if (ready) KakaoSdk.init(activity.applicationContext, activity.getString(R.string.kakao_native_key))
    }
    fun signedIn() = ready && prefs.getBoolean("verified", false) && manager.getToken()!=null
    // Called on the network worker only. Never return the token to the WebView.
    fun token(): String? {
        if (!signedIn()) return null
        val current = requireNotNull(manager.getToken())
        if (current.accessTokenExpiresAt.time <= System.currentTimeMillis()+30000) {
            val refreshed = CompletableFuture<Boolean>()
            api.accessTokenInfo { info, error -> refreshed.complete(info!=null && error==null) }
            check(refreshed.get(15,TimeUnit.SECONDS))
        }
        return requireNotNull(manager.getToken()).accessToken
    }
    fun handle(id:Int, logout:Boolean) {
        fun error(text:String) = JSONObject().put("error",text)
        fun finish(data:JSONObject) {
            busy=false
            activity.deliver(id,data.toString())
        }
        if (busy) return activity.deliver(id,error("인증이 진행 중이에요.").toString())
        if (!ready) return finish(error("이 빌드에는 카카오 앱 키가 없어요."))
        busy=true
        if (logout) {
            prefs.edit().remove("verified").apply()
            api.logout {
                manager.clear()
                finish(JSONObject().put("signedIn",false))
            }
            return
        }
        val callback: (OAuthToken?,Throwable?) -> Unit = { token, cause ->
            if (token==null || cause!=null) {
                val cancelled = cause is ClientError && cause.reason==ClientErrorCause.Cancelled
                finish(error(if(cancelled) "로그인을 취소했어요." else "로그인에 실패했어요. 카카오계정으로 다시 시도해 주세요."))
            } else {
                Thread {
                    val result=try { activity.cloud.request("account","",token.accessToken) }
                    catch(_:Exception){ error("회원 인증 서버에 연결할 수 없어요.") }
                    activity.runOnUiThread {
                        val ok=result.optBoolean("signedIn")
                        prefs.edit().putBoolean("verified",ok).apply()
                        if(!ok) manager.clear()
                        finish(result)
                    }
                }.start()
            }
        }
        try {
            if(api.isKakaoTalkLoginAvailable(activity)) {
                api.loginWithKakaoTalk(activity) { token, cause ->
                    if(cause!=null && !(cause is ClientError && cause.reason==ClientErrorCause.Cancelled))
                        api.loginWithKakaoAccount(activity,callback=callback)
                    else callback(token,cause)
                }
            } else api.loginWithKakaoAccount(activity,callback=callback)
        } catch(_:Exception) { finish(error("카카오 로그인 화면을 열 수 없어요.")) }
    }
}
