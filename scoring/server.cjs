'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {attachLesson}=require('./lessons.cjs')
const root=path.join(__dirname,'..')
function fail(status,message){throw Object.assign(new Error(message),{status})}
async function body(req,limit){
 const chunks=[]
 let size=0
 for await(const chunk of req){
  size+=chunk.length
  if(size>limit)fail(413,'녹음이 너무 큽니다. 다시 녹음해 주세요.')
  chunks.push(chunk)
 }
 return Buffer.concat(chunks)
}
// The schema uses only closed objects, arrays, strings, enums and bounded nullable integers.
function valid(schema,value){
 if(schema.type==='object')return value!==null&&typeof value==='object'&&!Array.isArray(value)
   &&Object.keys(value).length===schema.required.length
   &&schema.required.every(k=>Object.hasOwn(value,k)&&valid(schema.properties[k],value[k]))
 if(schema.type==='array')return Array.isArray(value)&&value.length<=schema.maxItems&&value.every(x=>valid(schema.items,x))
 if(schema.type==='string')return typeof value==='string'&&value.length<=2000&&(!schema.enum||schema.enum.includes(value))
 return value===null||Number.isInteger(value)&&value>=schema.minimum&&value<=schema.maximum
}
function spoken(s){
 return s.toLowerCase().replaceAll('’',"'").replace(/\bwon't\b/g,'will not').replace(/\bcan't\b|\bcannot\b/g,'can not').replace(/n't\b/g,' not')
  .replace(/\b(it|that|there|he|she|what|where|who)'s\b/g,'$1 is').replace(/'(ll|m|re|ve|d)\b/g,(_,k)=>' '+({ll:'will',m:'am',re:'are',ve:'have',d:'would'})[k])
  .replace(/[^a-z0-9]+/g,' ').trim()
}
const verbs=('send/sent go/went/gone buy/bought bring/brought write/wrote/written see/saw/seen come/came get/got/gotten give/gave/given take/took/taken make/made tell/told say/said pay/paid find/found meet/met eat/ate/eaten leave/left choose/chose/chosen think/thought teach/taught know/knew/known speak/spoke/spoken drive/drove/driven ride/rode/ridden run/ran spend/spent begin/began/begun feel/felt keep/kept build/built lose/lost sell/sold win/won hear/heard wear/wore/worn understand/understood become/became sit/sat stand/stood hold/held catch/caught fly/flew/flown fall/fell/fallen break/broke/broken drink/drank/drunk forget/forgot/forgotten bring/brought have/has/had do/does/did/done be/is/am/are/was/were/been/being').split(' ').map(s=>s.split('/'))
function grammarEdit(transcript,quote,fix){
 if(!quote.trim()||!fix.trim()||!transcript.toLowerCase().includes(quote.toLowerCase())||spoken(quote)===spoken(fix))return false
 const content=s=>spoken(s).split(' ').filter(w=>!['a','an','the','more','most','to','in','on','at','for'].includes(w))
 const a=content(quote),b=content(fix)
 return a.length===b.length&&a.every((x,i)=>{
  const y=b[i]
  if(x===y)return true
  if(!/^[a-z]+$/.test(x+y))return false
  if(verbs.some(group=>group.includes(x)&&group.includes(y)))return true
  const stem=w=>w.replace(/(ies|ing|ed|es|s|y)$/,'')
  return stem(x).length>=2&&stem(x)===stem(y)||x+'s'===y||y+'s'===x
 })
}
function grade(prompt,result){
 const {id,part}=prompt.item
 const invalid=()=>fail(502,'채점 결과 형식이 올바르지 않아요. 다시 요청해 주세요.')
 if(!valid(prompt.responseSchema,result)||result.id!==id||!result.reason.trim())invalid()
 const {status,pronunciation:p,intonationStress:s,holistic:h,checks,feedback}=result
 const scores=part===1?[p,s]:[h],max=part===5?5:3
 if(part===1?h!==null:p!==null||s!==null)invalid()
 if(status==='scored'){
  if(!checks.length||scores.some(v=>!(v>0&&v<=max)))invalid()
 }else if(scores.some(v=>v!==(status==='zero'?0:null))||checks.length||feedback.length)invalid()
 const score=status==='retry'?null:Math.round(100*scores.reduce((a,b)=>a+b,0)/(scores.length*max))/10
 const writing=/문장\s*부호|구두점|쉼표|마침표|철자|맞춤법|띄어쓰기|대소문자|대문자|소문자|하이픈|아포스트로피|축약형|줄임말|스펠링|punctuation|capitalization|spelling|hyphen/i
 const textOnly=!!prompt.item.transcript
 const transcript=textOnly?prompt.item.transcript:result.transcript
 const language=['grammar','tense','vocabulary']
 const usable=[]
 for(const f of feedback){
  if(!f.note.trim()||writing.test(f.note)||textOnly&&['pronunciation','stress','intonation','fluency'].includes(f.area))continue
  if(!language.includes(f.area)){usable.push(f);continue}
  if(part===1||!spoken(f.quote)||!spoken(f.fix)||spoken(f.quote)===spoken(f.fix))continue
  if(!(' '+spoken(transcript)+' ').includes(' '+spoken(f.quote)+' '))continue
  usable.push(grammarEdit(transcript,f.quote,f.fix)?f:{...f,kind:'coach',rephrase:true})
 }
 const strength=writing.test(result.strength)||/아쉽|부족|미흡|모순|잘못|불명확|필요합니다|필요해요|못했|않았|하세요|해 보|면 좋|해야|권장|바꾸|고치|수정|부정확|부적절|어색/.test(result.strength)?'':result.strength
 const lesson=status==='scored'?attachLesson(prompt,result):null
 const tips=score!==10?usable:usable.filter(f=>language.includes(f.area)).map(f=>({...f,kind:'coach',rephrase:true}))
 return {...result,lesson,score,transcript,strength,feedback:tips,reason:writing.test(result.reason)?'':result.reason,improved:part===1||status!=='scored'?'':result.improved}
}
async function evaluate(prompt,wav,key,send,audit){
 const input=[{type:'text',text:JSON.stringify(prompt.item)}]
 if(prompt.image)input.push({type:'image',mime_type:'image/jpeg',data:fs.readFileSync(path.join(root,prompt.image),'base64')})
 if(wav)input.push({type:'audio',mime_type:'audio/wav',data:wav.toString('base64')})
 const payload={model:prompt.model,store:false,system_instruction:prompt.system,input,
  generation_config:{thinking_level:'minimal'},
  response_format:{type:'text',mime_type:'application/json',schema:prompt.responseSchema}}
 const {result,usage,usd}=await generate(payload,key,send,audit)
 return {...grade(prompt,result),usage,usd}
}
async function generate(payload,key,send=fetch,audit){
 let response
 try{
  response=await send('https://generativelanguage.googleapis.com/v1beta/interactions',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(90000),
   headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},body:JSON.stringify(payload)})
 }catch{fail(504,'Gemini 연결이 지연되거나 끊어졌어요. 잠시 후 다시 시도하세요.')}
 const raw=await response.text()
 if(!response.ok){
  const badKey=response.status===400&&/API_KEY_INVALID|API key not valid/i.test(raw)
  if(badKey||[401,403].includes(response.status))fail(403,'채점 서버의 모델 사용 권한을 확인하세요.')
  if(response.status===429)fail(429,'Gemini 요청 한도에 도달했어요. 할당량을 확인하고 잠시 후 다시 시도하세요.')
  fail(502,'Gemini 요청 실패 ('+response.status+'). Helium 사용 권한과 API 설정을 확인하세요.')
 }
 if(audit)audit.raw(raw)
 let result,usage
 try{
  const data=JSON.parse(raw)
  if(data.usage){
   const {total_input_tokens:input,total_cached_tokens:cached=0,total_output_tokens:output,total_thought_tokens:thought=0,total_tokens:total}=data.usage
   if([input,cached,output,thought,total].every(n=>Number.isSafeInteger(n)&&n>=0)&&cached<=input)
    usage={input,cached,output,thought,total}
  }
  if(data.status&&data.status!=='completed')throw Error()
  const output=data.steps?.filter(step=>step.type==='model_output').at(-1)?.content
  result=JSON.parse(output?.filter(x=>x.type==='text').map(x=>x.text).join('')||data.output_text)
 }catch{fail(502,'Gemini가 완전한 채점 결과를 반환하지 않았어요. 다시 요청해 주세요.')}
 const usd=usage&&usage.total===usage.input+usage.output+usage.thought?
  ((usage.input-usage.cached)*1.5+usage.cached*.075+(usage.output+usage.thought)*7.5)/1e6:null
 return {result,usage,usd}
}
module.exports={evaluate,generate,body}
