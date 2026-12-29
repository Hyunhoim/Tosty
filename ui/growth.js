'use strict'
const growth=(()=>{
 const names=['지문 읽기','사진 묘사','질문 답변','표 활용','의견 제시']
 const pct=(v,max)=>Math.round(v*100/max)
 // Previously saved rows only have a display label. New rows also carry raw points.
 function snapshot(run){
  if(run.mode!==-1||run.recorded.length!==11||!run.recorded.every(Boolean)||!run.runId)return
  try{
   const rows=new Map(JSON.parse(localStorage.getItem('cheatos-grade-'+run.runId)||'[]').map(([id,label,raw,areas])=>[id,{label,raw,areas}]))
   const sums=[0,0,0,0,0],issues={}
   for(const q of examItems(-1,run.index)){
    const row=rows.get(q.id)
    if(!row)return
    const i=Number(q.id[1])-1,max=i===4?5:3
    let raw=row.raw
    if(raw===undefined){
     const match=i===0?/^발음 ([0-3])\/3 · 억양·강세 ([0-3])\/3$/.exec(row.label):/^([0-5]) \/ ([35])점$/.exec(row.label)
     if(!match||i&&+match[2]!==max)return
     raw=i===0?(+match[1]+ +match[2])/2:+match[1]
    }
    if(!Number.isFinite(raw)||raw<0||raw>max||!Number.isInteger(raw*(i===0?2:1)))return
    for(const area of row.areas||[])if(/^(pronunciation|stress|intonation|fluency|grammar|tense|vocabulary|cohesion|content|accuracy)$/.test(area))issues[area]=(issues[area]||0)+1
    sums[i]+=raw
   }
   return {run,issues,values:sums.map((n,i)=>pct(n,widths[i]*(i===4?5:3))),total:pct(sums.reduce((a,b)=>a+b,0),35)}
  }catch{return}
 }
 function point(i,value){
  const angle=i*2*Math.PI/5
  return [170+value*Math.sin(angle),146-value*Math.cos(angle)].map(Math.round)
 }
 function radar(current,previous){
  const shape=(values,style)=>'<polygon class="'+style+'" points="'+values.map((v,i)=>point(i,v).join(',')).join(' ')+'"/>'
  const grid=[25,50,75,100].map(n=>shape(names.map(()=>n),'ring')).join('')+names.map((_,i)=>'<path class="ring" d="M170 146 L'+point(i,100).join(' ')+'"/>').join('')
  const dots=current?current.values.map((v,i)=>{const [x,y]=point(i,v);return '<circle cx="'+x+'" cy="'+y+'" r="4"/>'}).join(''):''
  const labels=names.map((name,i)=>{
   const [x,y]=[[170,16],[302,96],[253,274],[87,274],[38,96]][i]
   return '<g class="partTag" transform="translate('+x+' '+(y-24)+')"><rect x="-24" y="-10" width="48" height="18" rx="6"/><text y="3">Part '+(i+1)+'</text></g><text x="'+x+'" y="'+y+'">'+name+'<tspan x="'+x+'" dy="19">'+(current?current.values[i]+'%':'–')+'</tspan></text>'
  }).join('')
  return '<figure data-picture aria-label="파트별 득점률"><svg viewBox="0 -24 340 324" aria-hidden="true">'+grid+(previous?shape(previous.values,'prior'):'')+(current?shape(current.values,'now'):'')+dots+labels+'</svg>'+
   (current?'<figcaption>실선 · 선택 회차'+(previous?'　점선 · 직전 시험':'')+'</figcaption>':'<figcaption>11문항 채점 후 표시</figcaption>')+'</figure>'
 }
 function change(n){
  return n===0?'변동 없음':(n>0?'+':'−')+Math.abs(n)+'%p'
 }
 function trend(rows,index){
  const start=Math.max(0,Math.min(index-3,rows.length-7)),slice=rows.slice(start,start+7)
  const x=i=>22+296*i/(slice.length-1),y=v=>119-v
  const points=slice.map(({total},i)=>[x(i),y(total)].join(','))
  return '<figure data-picture class="trend" aria-label="전체 모의고사 득점률 추이"><svg viewBox="0 0 340 146" aria-hidden="true">'+
   [0,50,100].map(v=>'<path class="ring" d="M10 '+y(v)+' H330"/>').join('')+
   '<polyline points="'+points.join(' ')+'"/>'+slice.map(({total},i)=>{
    const n=i+start
    return '<g class="'+(n===index?'chosen':'')+'"><circle cx="'+x(i)+'" cy="'+y(total)+'" r="4"/><text x="'+x(i)+'" y="'+(y(total)-8)+'">'+total+'%</text><text x="'+x(i)+'" y="140">'+(n+1)+'차</text></g>'
   }).join('')+'</svg><figcaption>전체 득점률 · 35점 만점</figcaption></figure>'
 }
 let rows=[]
 function advice(i){
  const row=rows[i]
  if(!row)return ''
  return '<section class="coach"><b>AI 코치</b><p role="status"></p></section>'
 }
 function bindAdvice(i){
  const box=document.querySelector('.growth .coach')
  if(!box||!rows[i])return
  const input={goal:state.goal,history:rows.slice(Math.max(0,i-2),i+1).map(({values,issues})=>({values,issues}))}
  const payload=JSON.stringify(input),key='tosty-coach-'+rows[i].run.runId
  const text=box.querySelector('p')
  let cached
  try{cached=JSON.parse(localStorage.getItem(key))}catch{}
  if(cached?.payload===payload&&typeof cached.advice==='string'){text.textContent=cached.advice;return}
  if(window.TostyPhone&&!TostyPhone.endpoint()){
   text.innerHTML='<a href="#settings">채점 서버 연결하기</a>';return
  }
  const button=document.createElement('button')
  button.textContent='맞춤 조언 받기'
  button.className='soft'
  box.append(button)
  text.textContent='최근 '+input.history.length+'회 점수·피드백 유형 분석 · 유료'
  button.onclick=async()=>{
   button.disabled=true;text.textContent='보완할 역량을 분석하고 있어요…'
   try{
    const result=await grading.request('coach',payload)
    if(!result.advice)throw Error('코칭 서버를 확인하세요.')
    try{localStorage.setItem(key,JSON.stringify({payload,advice:result.advice}))}catch{}
    text.textContent=result.advice
    button.remove()
   }catch(e){text.textContent=e.message;button.disabled=false}
  }
 }
 function content(i){
  const current=rows[i],previous=rows[i-1]
  if(!current)return '<h3>파트별 실력</h3><div class="growthGrid">'+radar()+'<div class="noScores"><a class="primary" href="#mock">모의고사 보기</a></div></div>'
  const values=current.values
  const high=Math.max(...values),low=Math.min(...values)
  const group=n=>names.filter((_,j)=>values[j]===n).join(' · ')
  const heading=high===low?'모든 파트의 득점률이 같아요':'강점 <b>'+group(high)+'</b><br>보완 <b>'+group(low)+'</b>'
  const picker='<select aria-label="비교할 모의고사" id="growthPick">'+rows.map(({run},n)=>'<option value="'+n+'" '+(n===i?'selected':'')+'>'+(n+1)+'차 · 모의 '+(run.index+1)+'회 · '+new Date(run.at).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})+'</option>').reverse().join('')+'</select>'
  const stats=values.map((v,j)=>'<button data-take="'+j+'" aria-label="Part '+(j+1)+' '+parts[j]+' '+v+'% '+(previous?change(v-previous.values[j]):'')+' 파트 시험 열기"><span>Part '+(j+1)+'　'+names[j]+'</span><b>'+v+'%</b>'+(previous?'<small>'+change(v-previous.values[j])+'</small>':'')+'<span aria-hidden="true">›</span></button>').join('')
  return '<div class="growthHead"><h3>파트별 강점과 약점</h3>'+picker+'</div><div class="growthGrid">'+'<div>'+radar(current,previous)+advice(i)+'</div><div><div class="finding">'+heading+'</div><div class="scoreRows">'+stats+'</div></div></div>'+
   '<div class="growthHead"><h3>전체 시험 성장 추이</h3><strong>'+current.total+'% '+(previous?'<small>직전 대비 '+change(current.total-previous.total)+'</small>':'')+'</strong></div>'+
   (rows.length>1?trend(rows,i):'<p>2회 채점부터 표시</p>')+
   '<details class="scoreInfo"><summary>분석 기준</summary>전체 시험 11문항 채점 기준 · Part 1은 발음과 억양 평균, 전체는 35점 만점이에요.</details>'
 }
 function view(runs){
  rows=runs.map(snapshot).filter(Boolean)
  return '<section class="growth">'+content(rows.length-1)+'</section>'
 }
 function animate(from){
  bindAdvice(Number(document.getElementById('growthPick')?.value))
  const svg=document.querySelector('.growth figure svg')
  if(!svg||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const polygon=svg.querySelector('.now'),dots=svg.querySelectorAll('circle')
  if(!polygon)return
  const target=Array.from(polygon.points,p=>[p.x,p.y])
  const start=performance.now(),duration=from?340:540
  function draw(time){
   if(!svg.isConnected)return
   const t=Math.min(1,Math.max(0,(time-start)/duration)),u=1-(1-t)**3
   const points=target.map(([x,y],i)=>{
    const [a,b]=from?.[i]||[170,146]
    const px=a+(x-a)*u,py=b+(y-b)*u
    dots[i].setAttribute('cx',px);dots[i].setAttribute('cy',py)
    return px+','+py
   })
   polygon.setAttribute('points',points.join(' '))
   if(t<1)requestAnimationFrame(draw)
  }
  draw(start)
 }
 function select(value){
  const i=Number(value)
  if(!rows[i])return
  const from=Array.from(document.querySelector('.growth .now').points,p=>[p.x,p.y])
  document.querySelector('.growth').innerHTML=content(i)
  animate(from)
  document.getElementById('growthPick').focus({preventScroll:true})
 }
 return {view,select,animate}
})()
