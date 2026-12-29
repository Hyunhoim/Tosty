'use strict'
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
const areas=['pronunciation','stress','intonation','fluency','grammar','tense','vocabulary','cohesion','content','accuracy']
function summary(bytes){
 let data
 try{data=JSON.parse(bytes.toString())}catch{}
 if(!Array.isArray(data?.history)||data.history.length<1||data.history.length>3||!['IM','IH','AL','AM','AH'].includes(data.goal))fail(400,'학습 요약을 확인하세요.')
 const history=data.history.map(row=>{
  if(!Array.isArray(row?.values)||row.values.length!==5||!row.values.every(n=>Number.isInteger(n)&&n>=0&&n<=100))fail(400,'파트별 점수가 필요해요.')
  const issues={}
  for(const area of areas){
   const n=row.issues?.[area]
   if(Number.isInteger(n)&&n>0&&n<=33)issues[area]=n
  }
  return {values:row.values,issues}
 })
 return {goal:data.goal,history}
}
async function coach(data,key,send,generate){
 const payload={model:'gemini-helium',store:false,generation_config:{thinking_level:'minimal'},
  input:[{type:'text',text:JSON.stringify(data)}],
  system_instruction:'토익스피킹 학습자에게 한국어 해요체로 짧은 조언 2문장(총 110자 이내)을 작성하세요. history는 오래된 순서이며 마지막이 선택 회차입니다. values는 Part 1 낭독, 2 사진 묘사, 3 질문 답변, 4 표 활용, 5 의견 제시의 득점률(%)입니다. issues는 해당 시험 전체의 피드백 유형별 언급 횟수이며 특정 파트에서 발생했다고 추정하지 마세요. 최근 점수와 추이를 근거로 보완할 역량 하나와 바로 해볼 구체적 연습 하나를 말하세요. 동점이면 반복된 피드백을 우선하세요. 한 회만 있으면 변화 언급 금지. 실제 발화, 원인, 공식 등급 추정 금지. 마크다운 금지.',
  response_format:{type:'text',mime_type:'application/json',schema:{type:'object',properties:{advice:{type:'string'}},required:['advice'],additionalProperties:false}}}
 const {result,usage,usd}=await generate(payload,key,send)
 const advice=result?.advice
 if(typeof advice!=='string'||!/[가-힣]/.test(advice)||advice.length>200)fail(502,'코칭을 다시 요청해 주세요.')
 return {advice:advice.trim(),usage,usd}
}
module.exports={summary,coach}
