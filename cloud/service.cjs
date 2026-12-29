'use strict'
const http=require('node:http')
const {createHash}=require('node:crypto')
const {evaluate,generate,body}=require('../scoring/server.cjs')
const prompts=require('../scoring/preview.cjs')
const hash=x=>createHash('sha256').update(x).digest('hex')
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
const {summary,coach}=require('../scoring/coach.cjs')
async function kakaoIdentity(token,appId,send=fetch){
 if(!appId||!/^\d+$/.test(appId))fail(503,'카카오 로그인 설정을 확인하세요.')
 if(!token||token.length>4096||/\s/.test(token))fail(401,'카카오로 다시 로그인해 주세요.')
 let info
 try{
  const r=await send('https://kapi.kakao.com/v1/user/access_token_info',{
   headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(8000)
  })
  if(r.status===401||r.status===400)return fail(401,'카카오로 다시 로그인해 주세요.')
  if(!r.ok)throw Error()
  info=await r.json()
 }catch(e){
  if(e.status===401)throw e
  fail(502,'카카오 인증을 확인할 수 없어요. 잠시 후 다시 시도하세요.')
 }
 if(String(info?.app_id)!==appId||!Number.isSafeInteger(info?.id)||info.id<1||!(info.expires_in>0))
  fail(403,'카카오 계정 인증에 실패했어요.')
 return hash('kakao:'+appId+':'+info.id)
}
async function register(db,member){
 const ref=db.doc('tostyMembers/'+member)
 return db.runTransaction(async tx=>{
  if((await tx.get(ref)).exists)return false
  tx.create(ref,{createdAt:new Date()})
  return true
 })
}
function services(config){
 const app=require('firebase-admin/app').initializeApp({projectId:config.projectId})
 const auth=require('firebase-admin/auth').getAuth(app)
 const check=require('firebase-admin/app-check').getAppCheck(app)
 const db=require('firebase-admin/firestore').getFirestore(app)
 return {
  web:require('./web.cjs')(db,kakaoIdentity,member=>register(db,member)),
  async authenticate(headers){
   const token=/^Bearer (\S+)$/.exec(headers.authorization||'')?.[1],proof=headers['x-firebase-appcheck']
   if(!token||!proof)fail(401,'인증이 필요해요.')
   try{
    const [user,device]=await Promise.all([auth.verifyIdToken(token),check.verifyToken(proof)])
    if(device.appId!==config.appId)throw Error()
    return user.uid
   }catch{fail(403,'앱 또는 사용자 인증에 실패했어요.')}
  },
  register:member=>register(db,member),
  reserve:(uid,fingerprint)=>reserve(db,uid,fingerprint)
 }
}
// Reserve before model calls, across all instances. Store only counters and short-lived fingerprints.
async function reserve(db,uid,fingerprint,env=process.env,now=Date.now()){
 const day=new Date(now+9*3600000).toISOString().slice(0,10),user=hash(uid)
 const limits=[['day-'+user+'-'+day,env.DAILY_LIMIT??60],['month-'+user+'-'+day.slice(0,7),env.MONTHLY_LIMIT??600],['global-'+day,env.GLOBAL_DAILY_LIMIT??200]]
 const refs=limits.map(([name])=>db.doc('tostyLimits/'+name))
 const recent=db.doc('tostyLimits/recent-'+user)
 await db.runTransaction(async tx=>{
  const [last,...counts]=await tx.getAll(recent,...refs)
  const entries=(last.data()?.entries||[]).filter(e=>now-e.at<120000)
  if(entries.some(e=>e.id===fingerprint))fail(409,'같은 요청을 처리했어요. 2분 뒤 다시 시도하세요.')
  if(entries.filter(e=>now-e.at<60000).length>=24)fail(429,'잠시 후 다시 시도하세요.')
  for(const [i,doc] of counts.entries()){
   const n=doc.data()?.n||0,limit=Number(limits[i][1])
   if(!Number.isSafeInteger(limit)||n>=limit)fail(429,'채점 이용 한도에 도달했어요.')
   tx.set(refs[i],{n:n+1})
  }
  tx.set(recent,{entries:[...entries,{at:now,id:fingerprint}]})
 })
}
function server(config,key,{authenticate,reserve,register,web,kakaoAppId=process.env.KAKAO_APP_ID,send=fetch}){
 return http.createServer(async(req,res)=>{
  function reply(status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
  try{
   let webUser
   if(web&&!req.url.startsWith('/api/')){
    webUser=await web(req,res,reply)
    if(!webUser)return
   }
   if(req.method==='GET'&&req.url==='/api/config')return reply(200,config)
   const status=req.method==='GET'&&req.url==='/api/status'
   const id=/^\/api\/grade\?id=([PM][1-5]-\d{3})$/.exec(req.url)?.[1]
   const isCoach=req.url==='/api/coach'
   const login=req.method==='POST'&&req.url==='/api/account'
   if(!status&&!login&&!(req.method==='POST'&&(isCoach||prompts.has(id))))return reply(404,{error:'지원하지 않는 요청'})
   let uid=webUser||await authenticate(req.headers)
   const token=webUser?undefined:req.headers['x-tosty-kakao']
   if(login||token!==undefined){
    const member=await kakaoIdentity(token,kakaoAppId,send)
    if(login)return reply(200,{signedIn:true,created:await register(member)})
    uid='kakao:'+member
   }
   if(status)return reply(200,{configured:!!key&&process.env.PAUSED!=='true',coaching:true})
   if(!key||process.env.PAUSED==='true')fail(503,'채점이 일시 중지됐어요.')
   const bytes=await body(req,isCoach?4096:2300000)
   let data
   if(isCoach)data=summary(bytes)
   else if(bytes.length<=44||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,16)!=='WAVEfmt '||bytes.readUInt16LE(20)!==1||bytes.readUInt16LE(22)!==1||bytes.readUInt32LE(24)!==16000||bytes.readUInt16LE(34)!==16||bytes.toString('ascii',36,40)!=='data'||bytes.readUInt32LE(40)!==bytes.length-44)fail(400,'녹음 형식을 확인하세요.')
   await reserve(uid,hash((id||'coach')+hash(isCoach?JSON.stringify(data):bytes)))
   const start=performance.now()
   const result=isCoach?await coach(data,key,send,generate):await evaluate(prompts.get(id),bytes,key,send)
   reply(200,{...result,elapsedMs:Math.round(performance.now()-start)})
  }catch(e){
   if([400,401,403,409,413,429,502,503,504].includes(e.status))return reply(e.status,{error:e.message})
   console.error('Tosty request failure',String(e.code||e.name).slice(0,60))
   reply(500,{error:'채점 서버 설정을 확인하세요.'})
  }
 })
}
if(require.main===module){
 const {FIREBASE_PROJECT_ID:projectId,FIREBASE_APP_ID:appId,FIREBASE_CLIENT_KEY:apiKey,GEMINI_API_KEY:key}=process.env
 if(!projectId||!appId||!apiKey||!key||apiKey===key)throw Error('Missing or invalid deployment configuration')
 const config={projectId,appId,apiKey,senderId:appId.split(':')[1],packageName:'kr.tosty.study'}
 server(config,key,services(config)).listen(Number(process.env.PORT||8080),'0.0.0.0')
}
module.exports={server,reserve,summary,register}
