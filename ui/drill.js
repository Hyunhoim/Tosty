const drill=(()=>{
 const groups=practiceBank
 const positions=groups.map((group,i)=>{
  try{const n=Number(localStorage.getItem('tosty-position-'+i));return Number.isInteger(n)&&group[n]?n:0}catch{return 0}
 }),filters=groups.map(()=>'')
 function matches(item,value){return !value||item.tag===value||item.category===value||item.difficulty===value}
 function visible(){return groups[part].map((q,i)=>i).filter(i=>matches(groups[part][i],filters[part]))}
 function select(el){
  if(busy())return
  if(el.id==='kind'){filters[part]=el.value;positions[part]=visible()[0]}
  else positions[part]=Number(el.value)
  reset();render();$(el.id).focus({preventScroll:true})
 }
 let item,prep,duration
 let guided=false
 function reading(){
  return '<button class="readToggle" data-drill="reading" aria-pressed="'+guided+'">낭독 표시 '+(guided?'끄기':'켜기')+'</button>'+
   (guided?'<p class="stageTip">굵게 강조　/ 짧은 쉼　// 문장 끝　↗ 올림　↘ 내림</p>':'')+
   '<div class="prompt" lang="en">'+(guided?format(item.reading):item.text)+'</div>'
 }
 let part=1,q=3,r,voice,url,interval,epoch=0,phase='ready',remaining=0,seconds=0
 function stopVoice(){
  if(voice){voice.onended=null;voice.pause();voice=null}
 }
 function reset(){
  window.TostyPhone?.awake(false);window.tostyWake?.(false)
  epoch++;clearInterval(interval);stopVoice()
  if(r?.state==='recording')r.stop()
  r?.stream.getTracks().forEach(t=>t.stop())
  if(url)URL.revokeObjectURL(url)
  url=null;r=null;phase='ready'
 }
 function question(){
  if(!part)return '<div id="passage">'+reading()+'</div>' 
  if(part===1)return '<img class="scene" src="content/practice/photos/'+item.photo+'.jpg" alt="사진 묘사 문제 '+(positions[1]+1)+'">'
  let data=''
  if(part===3)data='<div class="program"><strong>'+item.title+'</strong><p>'+item.sub+'</p><table>'+item.rows.map((row,i)=>'<tr>'+row.map(x=>i?'<td>'+x+'</td>':'<th>'+x+'</th>').join('')+'</tr>').join('')+'</table>'+item.note+'</div>'
  const prompt='<div class="prompt" lang="en">'+item.text+(item.options?'<ul>'+item.options.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+'</div>'
  return part===3?data+'<details class="questionText"><summary>질문 원문 보기</summary>'+prompt+'</details>':(item.context?'<p class="scenario" lang="en">'+item.context+'</p>':'')+prompt
 }
 function view(i){
  part=i
  try{localStorage.setItem('tosty-position-'+i,String(positions[i]))}catch{}
  item=groups[i][positions[i]];q=item.type
  prep=q<5||q===11?45:3
  duration=[45,45,30,30,15,15,30,15,15,30,60][q-1]
  const seq=visible(),pos=seq.indexOf(positions[i])
  const types=['',...new Set(groups[i].map(q=>q.tag)),...new Set(groups[i].map(q=>q.category||q.difficulty).filter(Boolean))]
  const step='<div class="step"><button data-drill="prev" aria-label="이전 문제" '+(!pos?'disabled':'')+'>'+icon('chevron-left')+'이전<span>문제</span></button><select id="numberPick" aria-label="문제 번호">'+seq.map((n,j)=>'<option value="'+n+'" '+(pos===j?'selected':'')+'>'+(j+1)+' / '+seq.length+'</option>').join('')+'</select><button data-drill="next" aria-label="다음 문제" '+(pos===seq.length-1?'disabled':'')+'>다음<span>문제</span>'+icon('chevron-right')+'</button></div>'
  const picker='<div class="pick"><select id="kind" aria-label="문제 유형">'+types.map(t=>'<option value="'+t+'" '+(t===filters[i]?'selected':'')+'>'+(t||'전체 유형')+' · '+groups[i].filter(x=>matches(x,t)).length+'</option>').join('')+'</select><small>'+(filters[i]?'전체 '+(positions[i]+1)+'번':item.category||[item.tag,item.difficulty].filter(Boolean).join(" · "))+'</small></div>'
  const labels=item.labels||(q===8?[item.clue,'추가 정보']:q===9?[item.clue,'세부 조건']:[item.clue,'첫 번째','두 번째','세 번째'])
  const advice=!i?'<div><small>말투</small>'+item.delivery+'</div>'+(item.ending?'<div><small>끝소리</small>'+item.ending+'</div>':''):i===1?'<p class="stageTip">'+item.focus+'</p>':''
  const cue=advice+item.hint.split("|").map((s,k)=>'<div>'+(labels[k]?'<small>'+labels[k]+'</small>':'')+format(s)+'</div>').join('')
  return '<div class="drill"><div class="qhead"><span class="qid">Q'+q+'</span><h2>'+parts[i]+'</h2></div>'+picker+step+'<div class="qmeta">'+icon('clock-3')+(part===3?' 자료 확인 45초 ·':'')+' 준비 '+prep+'초　답변 '+duration+'초'+(!i?'<button data-listen="'+item.id+'" aria-pressed="false">'+icon('volume-2')+'지문 듣기</button>':q>=5?'<button data-drill="hear">'+icon('volume-2')+(q===10?'질문 듣기 ×2':'질문 듣기')+'</button>':'')+'</div>'+(i===3?tableGuide():'')+question()+
   '<details class="hint"><summary>'+icon('lightbulb')+(i?'템플릿 힌트':'낭독 힌트')+icon('chevron-down')+'</summary>'+(part===3?'<p class="unlockHint">질문 재생 또는 원문 확인 후 공개</p>':'')+'<div class="frames">'+cue+'</div></details>'+
   (location.protocol==='file:'&&!window.tostyIOS?'<p>AI 채점은 <a href="http://127.0.0.1:4179/#settings">토스티 로컬 앱</a>에서 녹음할 때 사용할 수 있어요.</p>':'')+
   '<div id="answerDock">'+controls()+'</div><div id="feedback" aria-live="polite"></div></div>'
 }
 const busy=()=>['asking','recording','finishing'].includes(phase)
 const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 function feedback(){
  const sample=item.answer?'<details class="questionText"><summary>'+(!part?'모범 낭독 표시':part===3?'표 기준 정답 확인':'모범답안 확인')+'</summary><div class="prompt" lang="en">'+(!part?format(item.reading):item.answer)+'</div></details>':''
  return '<div id="practiceGrade"></div>'+sample
 }
 function controls(){
  if(phase==='asking'||phase==='finishing')return '<div role="status">'+(phase==='asking'?'마이크 연결 중…':'녹음 확인 중…')+'</div>'
  if(phase==='recording')return '<div class="drillActions"><strong class="live"><span></span>녹음 중　<b id="remaining">'+time(remaining)+'</b></strong><button class="primary red" data-drill="stop">'+icon('square')+'녹음 종료</button></div>'
  if(url)return '<div class="playback"><div><strong>내 답변</strong>　<small>'+seconds+'초</small></div><audio controls src="'+url+'"></audio></div><div class="drillActions"><button data-drill="record">'+icon('rotate-ccw')+'다시 녹음</button>'+(positions[part]===visible().at(-1)?'':'<button class="primary" data-drill="next">다음 문제'+icon('chevron-right')+'</button>')+'</div>'
  return '<div class="drillActions"><button data-drill="prep">'+icon('clock-3')+(phase==='prep'?'준비 취소 <b id="remaining">'+time(remaining)+'</b>':(part===3?'표 읽기 45초':'준비 타이머'))+'</button><button class="primary" data-drill="record">'+icon('mic')+'녹음 시작</button></div>'
 }
 function dock(){
  $('answerDock').innerHTML=controls()
  document.querySelectorAll('.step button,.drill select,.drill [data-listen],[data-drill="hear"]').forEach(b=>b.disabled=busy()||b.dataset.drill==='prev'&&positions[part]===visible()[0]||b.dataset.drill==='next'&&positions[part]===visible().at(-1))
 }
 function timer(n,finish){
  clearInterval(interval);remaining=n;dock()
  const end=performance.now()+n*1000
  interval=setInterval(()=>{
   remaining=Math.max(0,Math.ceil((end-performance.now())/1000))
   $('remaining').textContent=time(remaining)
   if(!remaining){clearInterval(interval);finish()}
  },100)
 }
 function stop(){
  clearInterval(interval);phase='finishing';dock()
  if(r?.state==='recording')r.stop()
 }
 async function start(){
  const token=epoch
  clearInterval(interval);stopVoice();stopExpression()
  phase='asking';$('feedback').innerHTML='';dock()
  let stream
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(token!==epoch){stream.getTracks().forEach(t=>t.stop());return}
   const chunks=[],recorder=r=new MediaRecorder(stream)
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>{
    window.TostyPhone?.awake(false);window.tostyWake?.(false)
    stream.getTracks().forEach(t=>t.stop())
    if(token!==epoch)return
    clearInterval(interval)
    seconds=Math.min(duration,Math.max(1,Math.round((performance.now()-started)/1000)))
    if(chunks.length)url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}))
    else notify('녹음이 비어 있어요. 다시 시도하세요.')
    phase='ready';dock()
    if(url){
     if(!state.practiced.includes(item.id)){state.practiced.push(item.id);persist()}
     $('feedback').innerHTML=feedback();grading.practice($('practiceGrade'),item.id,url)
    }
    $('feedback').scrollIntoView({block:'nearest'})
   }
   recorder.start()
   const started=performance.now()
   if(url)URL.revokeObjectURL(url)
   url=null;phase='recording';timer(duration,stop);window.TostyPhone?.awake(true);window.tostyWake?.(true)
  }catch(e){
   stream?.getTracks().forEach(t=>t.stop())
   if(token===epoch){
    phase='ready';dock()
    const message=e.name==='NotAllowedError'?'설정에서 마이크 권한을 허용해 주세요.':e.name==='NotFoundError'?'마이크를 찾을 수 없어요.':'마이크를 사용할 수 없어요. 다른 녹음 앱을 종료한 뒤 다시 시도하세요.'
    $('feedback').innerHTML='<p role="alert">'+message+'</p>'
    $('feedback').scrollIntoView({block:'nearest'})
   }
  }
 }
 function act(name){
  if(name==='reading'&&!part){
   guided=!guided
   $('passage').innerHTML=reading()
   $('passage').querySelector('button').focus({preventScroll:true})
   return
  }
  if(name==='stop'&&phase==='recording')return stop()
  if(busy())return
  if(name==='record')return start()
  if(name==='hear'){
   document.querySelector('#answerDock audio')?.pause()
   stopVoice()
   if(part===3&&phase==='prep'){clearInterval(interval);phase='ready';dock()}
   voice=new Audio('content/practice/audio/'+(part+1)+'-'+(positions[part]+1)+'.mp3')
   let repeat=q===10
   const playing=voice
   playing.onended=()=>{
    if(playing!==voice||busy())return
    if(part===3){
     document.querySelector('.unlockHint')?.remove()
     const hint=document.querySelector('.hint')
     if(hint.open&&hint.getBoundingClientRect().bottom>$('answerDock').getBoundingClientRect().top)hint.scrollIntoView({block:'end'})
    }
    if(repeat){repeat=false;playing.play().catch(()=>notify('다시 재생할 수 없어요.'));return}
    if(part===3){
     phase='prep';timer(3,()=>{phase='ready';dock();notify('녹음 시작을 눌러 주세요.')})
    }
   }
   voice.play().catch(()=>notify('질문 음성을 재생할 수 없어요.'));return
  }
  if(name==='prep'){
   if(phase==='prep'){clearInterval(interval);phase='ready';dock();return}
   phase='prep';timer(part===3?45:prep,()=>{phase='ready';dock();notify(part===3?'표 확인 완료! 질문 듣기를 눌러 주세요.':'준비 완료! 녹음 시작을 눌러 주세요.')});return
  }
  const seq=visible(),target=seq[seq.indexOf(positions[part])+(name==='next'?1:-1)]
  if(target===undefined)return
  positions[part]=target
  reset();render();window.scrollTo(0,0)
 }
 document.addEventListener('click',e=>{
  const hint=e.target.closest('.hint summary')?.parentElement
  if(!hint||hint.open)return
  requestAnimationFrame(()=>{
   if(hint.open&&hint.isConnected&&hint.getBoundingClientRect().bottom>$('answerDock').getBoundingClientRect().top)
    hint.scrollIntoView({block:'nearest'})
  })
 })
 window.addEventListener('pagehide',reset)
 window.addEventListener('pageshow',e=>{if(e.persisted)render()})
 return {view,act,reset,busy,select,stopVoice}
})()

