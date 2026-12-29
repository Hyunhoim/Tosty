const $=id=>document.getElementById(id)
const screens=['practice','mock','analysis','settings']
const labels=['파트별 연습','모의고사','학습 분석','설정']
const parts=['지문 읽기','사진 묘사','질문에 답하기','표 보고 답하기','의견 제시하기']
const numbers=['1–2','3–4','5–7','8–10','11']
const times=['45초','30초','15~30초','15~30초','60초']
const icons=['file-text','camera','messages-square','calendar-days','lightbulb']
const icon=name=>'<i aria-hidden="true"><svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg></i>'

const nav=document.querySelector('nav'),sheet=$('sheet'),main=$('main')
const key='cheatos-ui-7'
function remapCard(id){return stageRemap[id]||id}
const state={part:1,practiced:[],saved:[],done:[],rate:1,record:true,goal:'IH',attempts:0,runs:[]}
try{
 const current=localStorage.getItem(key)
 if(current)Object.assign(state,JSON.parse(current))
 else if(localStorage.getItem('cheatos-ui-6')){
  Object.assign(state,JSON.parse(localStorage.getItem('cheatos-ui-6')))
  state.saved=state.saved.map(remapCard)
  state.done=state.done.map(remapCard)
  localStorage.setItem(key,JSON.stringify(state))
 }
 else if(localStorage.getItem('cheatos-ui-5')||localStorage.getItem('cheatos-ui-4')||localStorage.getItem('cheatos-ui-3')||localStorage.getItem('cheatos-ui-2')){
  const v5=localStorage.getItem('cheatos-ui-5')
  const existing=localStorage.getItem('cheatos-ui-4')
  const recent=localStorage.getItem('cheatos-ui-3')
  Object.assign(state,JSON.parse(v5||existing||recent||localStorage.getItem('cheatos-ui-2')))
  const update=id=>{
   const prior=recent?id:lessonChanges[id]||id
   const v4=existing?id:allChanges[prior]||prior
   const last=v5?id:part5Changes[v4]||v4
   return remapCard(courseChanges[last]||last)
  }
  state.saved=state.saved.map(update)
  state.done=state.done.map(update).filter(id=>!id.startsWith('old-'))
  localStorage.setItem(key,JSON.stringify(state))
 }
 else if(localStorage.getItem('cheatos-ui-1')){
  Object.assign(state,JSON.parse(localStorage.getItem('cheatos-ui-1')))
  const migrate=(id,keep)=>{
   const [i,j,k]=id.split('-').map(Number)
   const value=previousLessons[i]?.[j]?.[k]
   if(!value)return null
   const at=lessons[i][j].findIndex(x=>x[1]===value[1])
   return at>=0?i+'-'+j+'-'+at:keep?'old-'+id:null
  }
  state.saved=state.saved.map(x=>migrate(x,true)).filter(Boolean)
  state.done=state.done.map(x=>migrate(x,false)).filter(Boolean)
  localStorage.setItem(key,JSON.stringify(state))
 }
}catch{}
let selected=-1
let p=state.part,g=0,solving=true,blind=false,noteTimer,rec,clip,session=0
function notify(text){
 $('notice').textContent=text;clearTimeout(noteTimer)
 noteTimer=setTimeout(()=>$('notice').textContent='',2200)
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('이 브라우저에서는 기록이 창을 닫으면 사라집니다.')}
}
const pair=id=>id.startsWith('old-')?id.slice(4).split('-').reduce((v,k)=>v[k],previousLessons):id.split('-').reduce((v,k)=>v[k],lessons)
const format=text=>text.replaceAll('___','<span class="blank">___</span>').replace(/\*\*(.*?)\*\*/g,'<em>$1</em>')
const total=i=>lessons[i].flat().length
const count=i=>state.done.filter(x=>x.startsWith(i+'-')).length
function listenButton(id){
 // Saved cards from the previous course share the original Part 1 audio.
 if(id.startsWith('old-6-0-')){
  const index=previousLessons[0].flat().findIndex(row=>row[1]===pair(id)[1])
  if(index<0)return ''
  const first=previousLessons[0][0].length
  id='old-0-'+(index<first?'0-'+index:'1-'+(index-first))
 }
 return /^(old-)?0-/.test(id)?'<button class="tool" data-listen="'+id+'" aria-label="듣기">'+icon('volume-2')+'</button>':''
}
function row(id){
 const [ko,en]=pair(id)
 const body='<span>'+ko+(state.done.includes(id)?icon('circle-check'):'')+'</span><b lang="en">'+(blind&&!id.startsWith('old-')?'눌러서 확인하기':format(en))+'</b>'
 const entry=id.startsWith('old-')?'<div class="entry">'+body+'</div>':'<button class="entry" data-card="'+id+'">'+body+'</button>'
 return '<div class="row">'+entry+listenButton(id)+'</div>'
}
const stageTips={
 0:['안내문은 차분하게, 광고는 밝게 읽으세요. 이름과 숫자를 강조하고 -s와 -ed 끝소리도 챙겨요.','이름이나 시간 표현 중간은 끊지 않아요.','화살표는 연습용이에요. 문맥에 따라 자연스럽게 조절하세요.'],
 3:['시간과 장소처럼 두 가지를 물으면 둘 다 답해요.','맞으면 확인하고, 틀리면 실제 정보로 바로잡아요. 단순 요금 질문은 금액부터 말해요.','조건에 맞는 개수를 먼저 세고 항목마다 같은 순서로 말하세요. 두 건이면 Next에서 끝내고 세 건일 때 Finally를 더하세요.'],
 4:['찬반·선호·장단점·해결책에 맞는 문장 하나를 고르세요. Another advantage는 장점 두 가지를 물을 때만 써요.','입장을 뒷받침하는 이유 하나를 정해요.','실제 경험은 when, 가정은 if로 시작해요. 두 번째 장점의 사례는 For instance로 연결하세요.','그때의 문제나 내가 한 행동을 말해요.','앞에서 말한 행동이 가져온 변화를 설명해요.','질문의 핵심 명사를 다시 사용해 처음 선택한 입장을 정리하세요.'],
 1:['in + 실내 공간 · at + 시설 · on + 거리','사진 전체를 먼저 보고 주인공의 동작을 현재진행형으로 말하세요. 여러 명이면 공통 행동부터 묶어요.','with + 특징 · wearing + 옷 · 동사-ing + 행동. 한 명이면 옆 사물을 묘사해도 돼요.','눈에 보이는 사물에 위치나 상태를 하나 더 붙여요.','시간이 남고 장면이 분명할 때만 덧붙여요.'],
 2:['How often·Where는 I usually, When did you last는 I last로 시작해요. 질문의 동사와 시제를 살려 한 문장만 골라요.','시간·돈·집중·관계 중 하나만 골라요. 두 가지 사실을 물었다면 남은 사실에 답하고 끝내도 돼요.','언제, 어디서, 무엇을 했는지 한 장면만 떠올려요.','처음 말한 이유로 어떤 점이 좋아지는지 설명해요.']
}
function tableGuide(){
 return '<details class="tableGuide"><summary>표 읽기 기초 · 45초 활용법</summary>'+
  '<ol><li><b>0~10초</b> 제목과 날짜, 장소로 상황 파악하기</li><li><b>10~30초</b> 행마다 시간·활동·담당자 연결하기. 이력서는 최근 직장부터 확인하기</li><li><b>30~45초</b> 변경·취소·할인·마감 조건 확인하기</li></ol>'+
  '<table><thead><tr><th>표기</th><th>영어로 읽기</th></tr></thead><tbody>'+tableBasics.map(([x,y])=>'<tr lang="en"><td>'+x+'</td><td>'+y+'</td></tr>').join('')+'</tbody></table></details>'
}
function byStage(){
 const prefix=p+'-'+g+'-'
 const step=selected<0?0:selected
 const list=stages[p].map(({label,start,size},i)=>{
  if(g&&i!==step)return ''
  const cards=Array.from({length:size[g]},(_,k)=>row(prefix+(start[g]+k)))
  const rows=p===3&&!g&&i===0
   ?cards.slice(0,6).join('')+'<details class="moreFrames"><summary>자료별 추가 표현 '+(cards.length-6)+'개</summary>'+cards.slice(6).join('')+'</details>'
   :cards.join('')
  return '<section class="stage"><div class="stageTitle"><span>'+(i+1)+'</span><h3>'+label+'</h3>'+
    (g?'':'<button data-examples="'+i+'">표현 '+size[1]+'개'+icon('chevron-right')+'</button>')+'</div>'+(stageTips[p]?'<p class="stageTip">'+stageTips[p][i]+'</p>':'')+rows+'</section>'
 }).join('')
 const choose=g?'<div class="choose">'+stages[p].map(({label},i)=>'<button aria-pressed="'+(i===step)+'" data-examples="'+i+'">'+(i+1)+'. '+label+'</button>').join('')+'</div>':''
 return '<details class="guide"><summary>학습 팁</summary>'+guidance[p]+'</details>'+(p===3?tableGuide():'')+choose+'<div class="stageList">'+list+'</div>'
}
function title(text){return '<div class="pageTitle"><h1>'+text+'</h1>'+(text==='설정'?'':'<a class="targetLink" href="#settings">'+icon('target')+'목표 <b>'+state.goal+'</b>'+icon('chevron-right')+'</a>')+'</div>'}
function practice(){
 const left=parts.map((name,i)=>'<button data-part="'+i+'" aria-label="Part '+(i+1)+' '+name+'" aria-pressed="'+(p===i)+'"><span class="tile t'+i+'">'+icon(icons[i])+'</span><span><small>Part '+(i+1)+'</small><strong>'+name+'</strong></span>'+icon('chevron-right')+'</button>').join('')
 const art=p===1?'<img class="camera" src="ui/camera.svg" alt="">':'<div class="art t'+p+'">'+icon(icons[p])+'</div>'
 const hero='<div class="hero t'+p+'"><div class="eyebrow">PART '+(p+1)+'<span>Q'+numbers[p]+'</span></div><h2>'+parts[p]+'</h2><div class="meta">'+icon('clock-3')+'<span>'+['준비 45초','준비 45초','준비 3초','표 45초 · 준비 3초','준비 45초'][p]+'</span><u></u><span>답변 '+times[p]+'</span>'+'</div><button class="primary" data-card="'+p+'-'+g+'-'+(g?stages[p][Math.max(0,selected)].start[1]:0)+'">'+icon('mic')+'말하기 연습</button>'+art+'</div>'
 const tabs='<div class="modes"><button data-solve aria-pressed="'+solving+'">문제 풀기</button>'+[p?'만능 템플릿':'낭독 가이드','암기 표현'].map((name,i)=>'<button aria-pressed="'+(!solving&&i===g)+'" data-group="'+i+'">'+name+'</button>').join('')+'</div>'
 const study=hero+'<div class="tabs"><strong>'+(p===2&&!g?'만능 템플릿 1개 · 4단계':stages[p].length+(p===3?'유형 · ':'단계 · ')+'전체 '+lessons[p][g].length+'개')+'</strong><button data-hide>'+icon(blind?'eye':'eye-off')+(blind?'영어 보기':'영어 가리기')+'</button></div>'+byStage()
 return title(labels[0])+'<div class="workspace"><aside aria-label="파트 선택">'+left+'</aside><section>'+tabs+(solving?drill.view(p):study)+'</section></div>'
}
let mode=-1,index=0
function progress(){
 const seen=new Set(),recorded=new Set()
 for(const run of state.runs){
  const qs=examItems(run.mode,run.index)
  run.recorded.forEach((has,i)=>{seen.add(qs[i].id);if(has)recorded.add(qs[i].id)})
 }
 return {seen,recorded}
}
function mock(){
 const {seen}=progress(),items=examItems(mode,index)
 const tabs=['전체 시험',...parts].map((name,i)=>'<button data-mode="'+(i-1)+'" aria-pressed="'+(mode===i-1)+'">'+(i?'Part '+i:name)+'</button>').join('')
 const list=Array.from({length:examCount(mode)},(_,i)=>{
  const qs=examItems(mode,i),n=qs.filter(q=>seen.has(q.id)).length
  const tag=mode===-1?'Q1–11':qs.length===1?qs[0].tag:'Q'+qs[0].type+'–'+qs.at(-1).type
  return '<button data-set="'+i+'" aria-pressed="'+(i===index)+'"><b>'+String(i+1).padStart(2,'0')+'</b><small>'+tag+'</small><span>'+(n===qs.length?'완료':n?n+'/'+qs.length:'')+'</span></button>'
 }).join('')
 return title('실전 모의고사')+'<section class="panel"><div class="choose examModes">'+tabs+'</div><div class="hero t1"><div class="eyebrow">'+(mode===-1?'FULL TEST':parts[mode])+'</div><h2>'+examTitle(mode,index)+'</h2><div class="meta">'+icon('clock-3')+items.length+'문항 <u></u> '+(mode===-1?'전 파트 연속 진행':'준비·답변 자동 진행')+'</div><button class="primary" data-launch>'+icon('play')+'응시 준비</button><div class="art t1">'+icon('headphones')+'</div></div><h3>'+(mode===-1?'회차 선택 · 16회':'세트 선택 · 50문항')+'</h3><div class="sets">'+list+'</div><a class="goal" href="#analysis">학습 분석'+icon('chevron-right')+'</a></section>'
}
function estimateFor(run){
 try{
  const est=JSON.parse(localStorage.getItem('cheatos-estimate-'+run.runId))
  if(est&&/^(AH|AM|AL|IH|IM[123]|IL|NH|NM\/NL)$/.test(est.band)&&Number.isInteger(est.points)&&est.points>=0&&est.points<=200)return est
 }catch{}
}
function lastEstimate(){
 for(const run of state.runs.slice().reverse()){
  if(run.mode!==-1)continue
  const est=estimateFor(run)
  if(est)return '<div class="lastEstimate"><div><small>최근 전체 시험 · '+examTitle(-1,run.index)+'</small><b>예상 '+est.band+' <span>'+est.points+'점</span></b></div><small>학습용 추정치</small></div>'
 }
 return ''
}
function report(){
 const {seen,recorded}=progress()
 const bars=mockBank.map((qs,i)=>{
  const done=list=>list.filter(q=>seen.has(q.id)).length
  const details=[...new Set(qs.map(q=>q.tag))].map(tag=>{
   const group=qs.filter(q=>q.tag===tag)
   return '<div class="line">'+tag+'<small>'+done(group)+' / '+group.length+'</small></div>'
  }).join('')
  return '<details class="run"><summary class="stat"><span>Part '+(i+1)+'　'+parts[i]+'</span><small>'+done(qs)+' / 50　⌄</small><progress value="'+done(qs)+'" max="50"></progress></summary>'+details+'<button class="soft" data-take="'+i+'">파트 응시하기</button></details>'
 }).join('')
 return '<h3>모의고사 진도</h3><p>250문항 중 '+seen.size+'개 응시 · '+recorded.size+'개 녹음</p>'+bars
}
function analysis(){
 const done=state.done.length
 const summary=[['연습한 문제',new Set(state.practiced).size+'개'],['연습한 문장',done+'개'],['모의고사 완주',state.attempts+'회']]
 const bars=parts.map((part,i)=>'<button class="stat" data-jump="'+i+'"><span>Part '+(i+1)+'　'+part+'</span><small>'+count(i)+' / '+total(i)+'</small><progress value="'+count(i)+'" max="'+total(i)+'"></progress></button>').join('')
 return title('학습 분석')+'<section class="panel">'+lastEstimate()+'<div class="metrics">'+summary.map(([a,b])=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>').join('')+'</div>'+growth.view(state.runs)+'<div class="progressBlock">'+report()+'</div><h3>파트별 문장 연습률</h3>'+bars+'<button class="primary" data-jump="'+p+'">'+icon('mic')+(done?'연습 이어가기':'첫 문장 연습하기')+'</button></section>'
}
function settings(){
 const choice=(name,label,values)=>'<label class="line">'+label+'<select data-choice="'+name+'">'+values.map(x=>'<option '+(state[name]===x?'selected':'')+' value="'+x+'">'+x+(name==='rate'?'배속':'')+'</option>').join('')+'</select></label>'
 return title('설정')+'<section class="panel preferences"><h2>학습 환경</h2>'+choice('goal','목표 등급',['IM','IH','AL','AM','AH'])+choice('rate','Part 1 듣기 속도',[0.75,1,1.25])+'<label class="line">모의고사 녹음 기본 설정<input type="checkbox" id="record" '+(state.record?'checked':'')+'></label><h2>AI 채점</h2><div id="aiSetup" class="aiBox"></div><h2>기록과 개인정보</h2><p>학습 기록은 기기에 보관돼요. 미저장 녹음은 화면을 닫으면 삭제돼요.</p><footer>Tosty · 토스티</footer></section>'
}
let expression=null
window.addEventListener('pagehide',stopExpression)
document.addEventListener('play',e=>{
 if(e.target.matches('#answerDock audio,#clip audio')){stopExpression();drill.stopVoice()}
},true)
function render(){
 stopExpression()
 const tab=Math.max(0,screens.indexOf(location.hash.slice(1)))

 document.title=labels[tab]+' · Tosty'
 nav.innerHTML=screens.map((s,i)=>'<a href="#'+s+'" '+(i===tab?'aria-current="page"':'')+'>'+icon(['book-open','clipboard-list','chart-no-axes-column','settings'][i])+'<span>'+(i===0?'연습':labels[i])+'</span></a>').join('')
 main.innerHTML=[practice,mock,analysis,settings][tab]()
 if(tab===2)growth.animate()
 if(tab===3)grading.settings($('aiSetup'))
}
function cleanup(){
 session++;stopExpression()
 if(rec?.state==='recording')rec.stop()
 rec?.stream.getTracks().forEach(t=>t.stop());rec=null
 if(clip)URL.revokeObjectURL(clip);clip=null
}
function modal(name,body){
 cleanup()
 sheet.innerHTML='<div class="dialogHead"><h3>'+name+'</h3><button class="tool" aria-label="닫기" data-close>'+icon('x')+'</button></div>'+body
 if(!sheet.open)sheet.showModal()
}
sheet.onclose=()=>{cleanup();sheet.innerHTML=''}

function card(id){
 const [i,j,k]=id.split('-').map(Number),[ko,en]=pair(id),len=lessons[i][j].length
 modal('Part '+(i+1)+' · '+parts[i],'<div class="flash"><small>'+(k+1)+' / '+len+'</small><h3>'+ko+'</h3><b lang="en" id="sentence">'+format(en)+'</b>'+listenButton(id)+'<div class="recording"><button data-rec class="primary">'+icon('mic')+'녹음 시작</button><div id="clip" role="status"></div></div><div class="pair"><button data-card="'+i+'-'+j+'-'+(k-1)+'" '+(!k?'disabled':'')+'>이전</button><button class="primary" data-done="'+id+'">'+(k===len-1?'연습 완료':'완료하고 다음')+icon('arrow-right')+'</button></div></div>')
}
async function record(btn){
 if(rec?.state==='recording'){rec.stop();return}
 const token=session;btn.disabled=true
 try{
 stopExpression()
 const st=await navigator.mediaDevices.getUserMedia({audio:true})
 if(token!==session){st.getTracks().forEach(t=>t.stop());return}
 try{rec=new MediaRecorder(st)}catch(e){st.getTracks().forEach(t=>t.stop());throw e}
 const chunks=[]
 rec.ondataavailable=e=>chunks.push(e.data)
 const r=rec
 r.onstop=()=>{
  st.getTracks().forEach(t=>t.stop())
  if(token!==session)return
  clip=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}))
  $('clip').innerHTML='<audio controls src="'+clip+'"></audio>'
  btn.innerHTML=icon('mic')+'다시 녹음';btn.classList.remove('red')
 }
 if(clip)URL.revokeObjectURL(clip)
 $('clip').textContent='녹음 중 · 최대 60초';btn.innerHTML=icon('square')+'녹음 종료';btn.classList.add('red');r.start()
 setTimeout(()=>{if(r.state==='recording')r.stop()},60000)
 }catch{$('clip').textContent='마이크 권한을 확인한 뒤 다시 시도하세요.'}
 finally{btn.disabled=false}
}
function stopExpression(){
 if(!expression)return
 expression.audio.pause()
 expression.button.classList.remove('playing')
 expression.button.setAttribute('aria-pressed','false')
 if(expression.button.dataset.listen.startsWith('P1-'))expression.button.innerHTML=icon('volume-2')+'지문 듣기'
 expression=null
}
function listen(id,b){
 if(rec?.state==='recording'||drill.busy())return
 const same=expression?.button===b
 stopExpression()
 if(same)return
 drill.stopVoice()
 document.querySelectorAll('#answerDock audio,#clip audio').forEach(el=>el.pause())
 const reading=id.startsWith('P1-')
 const audio=new Audio('content/'+(reading?'reading/':'study-audio/')+id+'.mp3')
 if(reading)b.innerHTML=icon('square')+'듣기 중지'
 b.setAttribute('aria-pressed','true')
 expression={audio,button:b}
 audio.playbackRate=state.rate
 b.classList.add('playing')
 audio.onended=()=>{if(expression?.audio===audio)stopExpression()}
 audio.play().catch(()=>{
  if(expression?.audio!==audio)return
  stopExpression()
  const msg='Part 1 음성을 불러오지 못했어요. 앱의 음성 파일을 확인해 주세요.'
  if(!sheet.open)return notify(msg)
  let e=sheet.querySelector('.warning')
  if(!e){e=document.createElement('p');e.className='warning';e.role='alert';sheet.append(e)}
  e.textContent=msg
 })
}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.drill)return drill.act(d.drill)
 if(drill.busy()&&!sheet.open)return notify('녹음을 먼저 종료해 주세요.')

 if('close' in d)return sheet.close()
 if(d.card)return card(d.card)
 if(d.examples!==undefined){
  selected=Number(d.examples);g=1;blind=false;render()
  document.querySelector('.choose').scrollIntoView({block:'nearest'})
  document.querySelector('.stageTitle').scrollIntoView({block:'center'})
  return
 }
 if('rec' in d)return record(b)
 if(d.listen)return listen(d.listen,b)
 if(d.done){
  if(!state.done.includes(d.done))state.done.push(d.done)
  persist();render()
  const [i,j,k]=d.done.split('-').map(Number)
  if(k+1<lessons[i][j].length)return card(i+'-'+j+'-'+(k+1))
  sheet.close();notify('이번 연습을 마쳤어요');return
 }

 if(d.mode||d.take){
  mode=Number(d.mode||d.take);index=0
  if(d.take)location.hash='mock'
  else render()
  return
 }
 if(d.set){
  index=Number(d.set);render();document.querySelector('[data-launch]').focus();window.scrollTo(0,0);return
 }
 if('launch' in d){
  if(examWindow&&!examWindow.closed){examWindow.focus();return}
  if(window.TostyPhone||window.tostyIOS||location.protocol==='https:'){location.href='content/mock-01/index.html?app&mode='+mode+'&index='+index+'&record='+Number(state.record);return}
  examWindow=window.open('content/mock-01/index.html?app&mode='+mode+'&index='+index+'&record='+Number(state.record),'_blank')
  if(!examWindow)notify('시험을 열려면 팝업을 허용해 주세요.')
  return
 }
 if(('solve' in d||d.part||d.group)&&b.getAttribute('aria-pressed')==='true')return
 if('solve' in d||d.part||d.jump||d.group)drill.reset()
 if(d.part||d.jump){
  p=state.part=Number(d.part||d.jump);selected=-1;blind=false;if(d.jump){g=0;solving=false}persist()
  if(d.jump)location.hash='practice'
 }else if('solve' in d){solving=true}
 else if(d.group){g=Number(d.group);blind=false;solving=false}
 else if('hide' in d)blind=!blind
 else return
 render()
}
document.onchange=e=>{
 if(e.target.id==='growthPick')return growth.select(e.target.value)
 const el=e.target
 if(['kind','numberPick'].includes(el.id))return drill.select(el)
 if(el.id==='record')state.record=el.checked
 if(el.dataset.choice)state[el.dataset.choice]=el.dataset.choice==='rate'?Number(el.value):el.value
 persist()
}
let examWindow
window.onmessage=e=>{
 if(!examWindow||e.source!==examWindow||(location.protocol!=='file:'&&e.origin!==location.origin)||e.data?.kind!=='exam')return
 const {mode,index,completed,recorded}=e.data
 if(!Number.isInteger(mode)||mode< -1||mode>4||!Number.isInteger(index)||index<0||index>=examCount(mode))return
 const size=examItems(mode,index).length
 if(!Array.isArray(recorded)||!completed||recorded.length!==completed||completed>size||recorded.some(v=>typeof v!=='boolean'))return
 state.runs.push({mode,index,recorded,at:Date.now(),runId:e.data.runId})
 if(mode===-1&&completed===size)state.attempts++
 examWindow=null;persist()
 if(['#analysis','#mock'].includes(location.hash))render()
 notify('학습 분석에 응시 기록을 반영했어요.')
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{const latest=JSON.parse(e.newValue);state.runs=latest.runs||[];state.attempts=latest.attempts||0;state.practiced=latest.practiced||[]}catch{return}}
 if((e.key===key||e.key?.startsWith('cheatos-grade-')||e.key?.startsWith('cheatos-estimate-'))&&location.hash==='#analysis')render()})
window.onhashchange=()=>{drill.reset();$('notice').textContent='';sheet.close();cleanup();render();window.scrollTo(0,0)}
render()

