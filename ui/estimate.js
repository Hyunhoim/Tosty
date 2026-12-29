'use strict'
// Transparent practice-only estimate, not an ETS conversion table.
function examEstimate(results){
 if(results.length!==11||new Set(results.map(r=>r.id)).size!==11)return null
 const parts=[1,1,2,2,3,3,3,4,4,4,5]
 let raw=0
 for(const [i,r] of results.entries()){
  if(!['scored','zero'].includes(r.status)||!(r.id.startsWith('M'+parts[i]+'-')||r.id==='legacy-'+(i+1)))return null
  const scores=i<2?[r.pronunciation,r.intonationStress]:[r.holistic]
  if(scores.some(v=>!Number.isInteger(v)||v<0||v>(i===10?5:3)))return null
  raw+=scores.reduce((s,v)=>s+v,0)/scores.length
 }
 const points=Math.round(raw*20/35)*10
 const band=[[200,'AH'],[180,'AM'],[160,'AL'],[140,'IH'],[130,'IM3'],[120,'IM2'],[110,'IM1'],[90,'IL'],[60,'NH'],[0,'NM/NL']].find(([n])=>points>=n)[1]
 return {raw,max:35,points,band,method:'practice-linear-35-v1'}
}
if(typeof module!=='undefined')module.exports=examEstimate
