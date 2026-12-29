'use strict'
const fs=require('node:fs'),vm=require('node:vm')
const {lessons,stages}=vm.runInNewContext(fs.readFileSync(require.resolve('../ui/lessons.js'),'utf8')+'\n;({lessons,stages})')
const tokens=s=>String(s).toLowerCase().match(/[a-z가-힣]{2,}/g)||[]
const clean=s=>s.replaceAll('**','')
function lessonFor(item,q){
 const i=item.part-1,groups=stages[i],bank=lessons[i]
 const hints=q?.hint.split('|'),labels=q?.labels
 const map=i===3?Array(labels?.length||1).fill(item.type-8):
  i===1&&labels?[0,1,2,2,3,4]:i===4&&labels?.length===5?[1,2,1,2,4]:
  groups.map((_,j)=>j).slice(0,labels?.length??(i===2&&item.type!==7?2:groups.length))
 const phrases=new Map(),steps=map.map((idx,j)=>{
  const group=groups[idx],label=labels?.[j]||group.label
  const [start,first]=group.start,[count,n]=group.size
  const hint=hints?.[j]||bank[0][start][1]
  const target=new Set(tokens([hint,label,item.text,item.title,q?.category,q?.clue].join(' ')))
  const rank=([a,b])=>[...new Set(tokens(a+' '+b))].reduce((s,w)=>s+(target.has(w)?w.length:0),0)
  const frames=bank[0].slice(start,start+count).sort((a,b)=>rank(b)-rank(a))
  const frame=clean(hints && (i===2 || i===3 || (i===4 && idx===0)) ? hint : frames[0][1])
  const examples=bank[1].slice(first,first+n).map((pair,k)=>({id:'E'+(first+k+1),pair,rank:rank(pair)}))
   .sort((a,b)=>b.rank-a.rank).slice(0,3)
  for(const {id,pair} of examples)phrases.set(id,{id,topic:pair[0],text:clean(pair[1])})
  return {label,stage:group.label,frame,hint:clean(hint),ids:examples.map(x=>x.id)}
 })
 const guide=steps.map(({label,frame,ids},j)=>[label,i===0?'':frame,'T'+(j+1),...ids.slice(0,2)])
 const choices=Object.fromEntries(steps.flatMap(s=>s.ids.slice(0,2).map(id=>[id,i===0?phrases.get(id).topic:phrases.get(id).text])))
 return {steps,phrases,reading:i===0?q?.reading||item.text:null,
  instruction:'\nStudy only [step, frame, frame ID, example IDs]: '+JSON.stringify(guide)+'\nPatterns (ignore example facts): '+JSON.stringify(choices)}
}
function attachLesson(prompt,r){
 const {steps,phrases,reading}=prompt.lesson
 const progress=steps.map(({ids,...s},i)=>({...s,state:r.stageUse.length!==steps.length?'uncertain':r.stageUse[i]==='missed'&&prompt.item.part===2?'optional':r.stageUse[i]}))
 const {part,text}=prompt.item
 if(part===2&&/\bleft\b/i.test(r.transcript)&&/\bright\b/i.test(r.transcript)){
  for(const s of progress)if(s.label.startsWith('위치')&&s.state==='optional')s.state='uncertain'
 }
 if(part===4&&!/\bhow many\b/i.test(text)){
  for(const s of progress)if(s.label==='개수'&&s.state==='missed')s.state='optional'
 }
 if(part===3&&!/\b(why|explain|reasons?)\b/i.test(text)){
  for(const s of progress)if(s.label==='이유'&&s.state==='missed')s.state='optional'
 }
 const normalize=t=>' '+t.toLowerCase().replaceAll('’',"'").replace(/[^a-z0-9'$]+/g,' ').trim()+' '
 const reference=normalize(reading?prompt.item.text:r.improved)
 const selected=[]
 for(const {source,line} of r.adapted){
  const matches=steps.map((s,j)=>source==='T'+(j+1)||s.ids.slice(0,2).includes(source)?j:-1).filter(j=>j>=0)
  const idx=matches[0]??-1
  const text=line.trim()
  if(idx<0||!/[A-Za-z]/.test(text)||text.length>220||text.includes('__')||!reference.includes(normalize(text))||selected.some(p=>normalize(p.text)===normalize(text)))continue
  selected.push({id:source,topic:matches.length>1?steps[idx].stage:steps[idx].label,text,frame:steps[idx].frame})
 }
 return {progress,selected,reading,library:[...phrases.values()]}
}
module.exports={lessonFor,attachLesson}
