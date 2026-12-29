'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {randomBytes,createHash}=require('node:crypto')
const nonce=()=>randomBytes(32).toString('hex')
const digest=s=>createHash('sha256').update(s).digest('hex')
const cookie=(req,name)=>req.headers.cookie?.split(/;\s*/).find(v=>v.startsWith(name+'='))?.slice(name.length+1)
const writeCookie=(name,value,seconds)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+seconds
const session='__Host-tosty', state='__Host-tosty-state'
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.md':'text/plain; charset=utf-8'}
function asset(req,res,pathname){
 const name=pathname==='/'?'index.html':pathname.slice(1)
 const type=mime[path.extname(name)]
 if(!type||!(/^(ui|content)\/[a-zA-Z0-9_./-]+$/.test(name)||['index.html','manifest.webmanifest','sw.js'].includes(name))||name.includes('..'))return false
 const file=path.join(__dirname,'..',name),stat=fs.statSync(file,{throwIfNoEntry:false})
 if(!stat?.isFile())return false
 const size=stat.size
 let start=0,end=size-1
 const headers={'Content-Type':type,'Accept-Ranges':'bytes','Cache-Control':/\.(mp3|jpg|woff2)$/.test(name)?'public, max-age=86400':'no-cache'}
 if(req.headers.range){
  const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
  if(m?.[1])start=Number(m[1])
  if(m?.[2]){if(m[1])end=Math.min(end,Number(m[2]));else start=Math.max(0,size-Number(m[2]))}
  if(!m||!(m[1]||m[2])||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return true}
  headers['Content-Range']='bytes '+start+'-'+end+'/'+size
 }
 res.writeHead(req.headers.range?206:200,{...headers,'Content-Length':end-start+1})
 if(req.method==='HEAD')res.end()
 else fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 return true
}
module.exports=function web(db,identity,register,env=process.env,send=fetch){
 const origin=env.WEB_ORIGIN
 const redirect_uri=origin+'/auth/kakao/callback'
 const client_id=env.KAKAO_REST_KEY?.trim(),client_secret=env.KAKAO_CLIENT_SECRET?.trim()
 const loginEnabled=!!(client_id&&client_secret&&origin)
 const ref=key=>db.doc('tostyWebSessions/'+digest(key))
 return async(req,res,reply)=>{
  const url=new URL(req.url,'https://localhost')
  const route=url.pathname
  const key=cookie(req,session)
  const logged=/^[a-f0-9]{64}$/.test(key||'')
  const redirect=where=>{res.writeHead(303,{Location:where,'Cache-Control':'no-store'});res.end()}
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  if(req.method==='GET'&&route==='/auth/kakao'){
   if(!loginEnabled)return reply(503,{error:'카카오 연동 준비 중입니다.'})
   const code=nonce()
   res.setHeader('Set-Cookie',writeCookie(state,code,600))
   return redirect('https://kauth.kakao.com/oauth/authorize?'+new URLSearchParams({response_type:'code',client_id,redirect_uri,state:code}))
  }
  if(req.method==='GET'&&route==='/auth/kakao/callback'){
   const expected=cookie(req,state),code=url.searchParams.get('code')
   const clear=writeCookie(state,'',0)
   res.setHeader('Set-Cookie',clear)
   if(!loginEnabled||!expected||expected!==url.searchParams.get('state')||!code)return redirect('/?login=cancel#settings')
   try{
    const token=await send('https://kauth.kakao.com/oauth/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
     body:new URLSearchParams({grant_type:'authorization_code',client_id,client_secret,redirect_uri,code})})
    if(!token.ok)throw Error()
    const member=await identity((await token.json()).access_token,env.KAKAO_APP_ID)
    const created=await register(member),next=nonce(),ttl=7*86400
    await ref(next).create({member,expiresAt:new Date(Date.now()+ttl*1000)})
    if(logged)await ref(key).delete()
    res.setHeader('Set-Cookie',[clear,writeCookie(session,next,ttl)])
    return redirect('/?login='+(created?'joined':'ok')+'#settings')
   }catch{return redirect('/?login=failed#settings')}
  }
  if(route.startsWith('/web/')){
   if(!origin||req.headers['x-tosty-web']!=='1'||(req.method!=='GET'&&req.headers.origin!==origin))
    return reply(403,{error:'앱에서 다시 시도해 주세요.'})
   if(route==='/web/logout'&&req.method==='POST'){
    if(logged)await ref(key).delete()
    res.setHeader('Set-Cookie',writeCookie(session,'',0))
    return reply(200,{signedIn:false})
   }
   const record=logged?(await ref(key).get()).data():null
   const valid=!!record?.member&&record.expiresAt.toMillis()>Date.now()
   if(route==='/web/session'&&req.method==='GET')return reply(200,{signedIn:valid,loginEnabled})
   if(!valid)return reply(401,{error:'설정에서 카카오 로그인 후 이용해 주세요.'})
   if(!/^\/web\/(status|coach|grade)$/.test(route))return reply(404,{error:'지원하지 않는 요청'})
   req.url=req.url.replace(/^\/web\//,'/api/')
   return 'kakao:'+record.member
  }
  if((req.method==='GET'||req.method==='HEAD')&&asset(req,res,route))return
  return reply(404,{error:'페이지를 찾을 수 없어요.'})
 }
}
