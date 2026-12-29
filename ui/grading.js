const grading=(()=>{
 const web=location.protocol==='https:'&&!window.TostyPhone
 if(web)window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 const local=web||!!window.TostyPhone||location.protocol==='http:'&&location.hostname==='127.0.0.1'
 if(web&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
 const offline=window.tostyIOS?'<p>iOS 미리보기에서는 AI 채점을 지원하지 않아요.</p>':'<p>AI 채점은 Tosty.cmd를 실행하고 <a href="http://127.0.0.1:4179/#settings" target="_blank" rel="noopener">로컬 앱</a>에서 녹음해 주세요.</p>'
 const notice='유료 채점 · 녹음과 문제를 Gemini로 전송'
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 let seq=0
 const pending=new Map()
 window.tostyReceive=(id,json)=>pending.get(id)?.(JSON.parse(json))
 async function request(path,body){
  if(window.TostyPhone){
   let data=''
   if(body){
    const bytes=new Uint8Array(await new Response(body).arrayBuffer())
    for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384))
   }
   return new Promise((resolve,reject)=>{
    const id=++seq
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('채점 서버 연결 시간 초과'))},165000)
    pending.set(id,r=>{pending.delete(id);clearTimeout(timer);r.error?reject(Error(r.error)):resolve(r)})
    TostyPhone.request(id,path,btoa(data))
   })
  }
  let res,data
  try{
   res=await fetch((web?'/web/':'/api/')+path,{method:body===undefined?'GET':'POST',body,headers:web?{'X-Tosty-Web':'1'}:{'X-Cheatos':'1'}})
   data=await res.json()
  }catch{throw Error('서버 연결을 확인하고 다시 시도해 주세요.')}
  if(!res.ok)throw Error(data.error)
  return data
 }
 function accountPanel(node,session){
  const box=document.createElement('section')
  box.className='accountPanel'
  node.closest('.preferences').prepend(box)
  const render=(message='')=>{
   const active=web?session.signedIn:TostyPhone.signedIn()
   box.innerHTML='<h2>내 계정</h2>'+(active
    ? '<div class="line"><strong>카카오 로그인됨</strong><button type="button">로그아웃</button></div>'
    : '<button type="button" class="kakaoLogin"><span aria-hidden="true"></span>카카오로 시작하기</button><small>처음 로그인하면 자동으로 가입돼요. 채점 한도 관리에 계정 식별자를 사용해요.</small>')+
    '<p role="status"></p>'
   const status=box.querySelector('p'),button=box.querySelector('button')
   status.textContent=message
   if(web&&!session.loginEnabled){button.disabled=true;status.textContent='카카오 연동 준비 중이에요.'}
   button.onclick=async()=>{
    if(web&&!active){location.assign('/auth/kakao');return}
    button.disabled=true
    status.textContent=active?'로그아웃 중…':'카카오 인증 중…'
    try{
     const result=web?await request('logout',''):await request(active?'logout':'login')
     if(web)session.signedIn=false
     render(active?'로그아웃했어요.':result.created?'가입이 완료됐어요.':'다시 오신 걸 환영해요.')
     await checkServer(node)
    }catch(e){status.textContent=e.message;button.disabled=false}
   }
  }
  const login=new URLSearchParams(location.search).get('login')
  if(web&&login)window.history.replaceState(null,'','/#settings')
  render(({joined:'가입이 완료됐어요.',ok:'로그인했어요.',cancel:'로그인을 취소했어요.',failed:'로그인에 실패했어요. 다시 시도해 주세요.'})[login]||'')
 }
 async function settings(node){
  if(window.tostyIOS){node.innerHTML=offline;return}
  if(web){
   try{const session=await request('session');if(!node.isConnected)return;accountPanel(node,session)}
   catch(e){node.textContent=e.message;return}
  }
  if(window.TostyPhone?.signedIn)accountPanel(node)
  await checkServer(node)
 }
 async function checkServer(node){
  node.innerHTML='<b>Gemini Helium</b><p role="status">연결 확인 중…</p><small>'+notice+'</small>'
  const status=node.querySelector('p')
  try{status.textContent=(await request('status')).configured?'채점 준비 완료':'채점 서버 설정 필요'}
  catch(e){status.textContent=e.message}
 }
 async function wav(url){
  // Normalize browser-specific WebM, Ogg and MP4 recordings to mono PCM.
  try{
   const bytes=await (await fetch(url)).arrayBuffer()
   const ctx=new OfflineAudioContext(1,1,16000)
   const audio=await ctx.decodeAudioData(bytes)
   const samples=audio.getChannelData(0),buffer=new ArrayBuffer(44+2*samples.length)
   const view=new DataView(buffer)
   const word=(i,s)=>[...s].forEach((c,j)=>view.setUint8(i+j,c.charCodeAt(0)))
   word(0,'RIFF');word(8,'WAVEfmt ');word(36,'data')
   for(const [i,v] of [[4,buffer.byteLength-8],[16,16],[24,16000],[28,32000],[40,buffer.byteLength-44]])view.setUint32(i,v,true)
   for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(i,v,true)
   for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,samples[i]))*32767,true)
   return new Blob([buffer],{type:'audio/wav'})
  }catch{throw Error('녹음을 읽을 수 없어요. 다시 녹음해 주세요.')}
 }
 const areas={pronunciation:'발음',stress:'강세',intonation:'억양',fluency:'유창성',grammar:'문법',tense:'시제',vocabulary:'어휘',cohesion:'연결성',content:'내용',accuracy:'정확성'}
 function label(r){
  return r.score===null?'재녹음 필요':r.holistic===null?'발음 '+r.pronunciation+'/3 · 억양·강세 '+r.intonationStress+'/3':r.holistic+' / '+(r.id.startsWith('P5-')||r.id.startsWith('M5-')||r.id==='legacy-11'?5:3)+'점'
 }
 function note(f){
  const title=f.rephrase?'표현 제안':f.kind==='review'?'확인할 부분':['grammar','tense','vocabulary'].includes(f.area)?'문법·표현 교정':'보완할 점'
  return '<section class="aiNote '+f.kind+'"><b>'+title+' · '+areas[f.area]+'</b>'+
   (f.quote?'<div class="aiQuote" lang="en">'+escape(f.quote)+'</div>':'')+
   (f.fix?'<div class="aiFix" lang="en">'+escape(f.fix)+'</div>':'')+
   '<div>'+escape(f.note)+'</div></section>'
 }
 const marked=s=>escape(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
 function study(lesson){
  if(!lesson)return ''
  const names={met:'활용',partial:'보완',missed:'미사용',optional:'선택',uncertain:'확인 필요'}
  const phrases=rows=>rows.map(p=>'<div class="aiPhrase"><small>'+escape(p.topic)+'</small><div lang="en">'+escape(p.text)+'</div></div>').join('')
  const steps=lesson.progress.map(s=>'<li><div><b>'+escape(s.label)+'</b><span class="'+s.state+'">'+names[s.state]+'</span></div><div lang="en">'+marked(s.hint)+'</div></li>').join('')
  const adapted=lesson.selected.filter(p=>p.frame)
  return '<div class="aiStudy">'+
   (adapted.length?'<b>'+(lesson.reading?'지문에서 다시 읽을 구간':'내 답변에 맞춘 암기 표현')+'</b>'+phrases(adapted):'')+
   '<details'+(adapted.length?'':' open')+'><summary>'+(lesson.reading?'낭독 단계별 점검':'문제별 템플릿 복습하기')+'</summary>'+
   '<small>'+(lesson.reading?'지문과 비교해 소리 내어 읽어 보세요.':'표현이 달라도 의미가 같으면 인정해요.')+'</small><ol>'+steps+'</ol></details>'+
   '<details><summary>다른 상황의 암기 예문</summary>'+
   phrases(lesson.library)+'</details></div>'
 }
 function card(r,textOnly=false){
  if(r.score===null)return '<div class="aiHead">다시 녹음해 주세요</div><p>'+escape(r.reason)+'</p>'
  const order={error:0,review:1,coach:2}
  const tips=[...r.feedback].sort((a,b)=>order[a.kind]-order[b.kind])
  const checks=r.checks.map(c=>{
   const status={met:'충족',partial:'부분 충족',missed:'누락',uncertain:'확인 필요'}[c.result]
   return '<div class="aiCheck"><div>'+escape(c.target)+'</div><b class="'+c.result+'">'+status+'</b>'+
    (c.evidence?'<div lang="en">'+escape(c.evidence)+'</div>':'')+'</div>'
  }).join('')
  return '<div class="aiHead">'+(textOnly?'내용 채점':'AI 채점')+' <span>학습용 환산 점수</span></div>'+
   '<div class="aiScale"><div class="aiScore"><b>'+r.score+'</b> / 10점</div>'+
   '<div>'+(r.holistic===null?'':'문항 원점수　')+label(r)+'</div></div>'+
   '<div class="aiBar" aria-hidden="true"><div style="width:'+r.score*10+'%"></div></div>'+
   (r.transcript?'<div class="aiText"><b>'+(textOnly?'입력한 답변':'내 답변 · 음성 인식')+'</b><div lang="en">'+escape(r.transcript)+'</div></div>':'')+
   (r.strength?'<div class="aiGood"><b>잘한 점</b> '+escape(r.strength)+'</div>':'')+
   tips.map(note).join('')+
   study(r.lesson)+
   (r.lesson?.reading?'<div class="aiSample"><b>모범 낭독 · 강세와 끊어 읽기</b><div lang="en">'+marked(r.lesson.reading)+'</div></div>':'')+
   (r.improved?'<div class="aiSample"><b>'+(r.alternative?'내 의견을 유지한 예시':'내 답변을 다듬은 예시')+'</b><div lang="en">'+escape(r.improved)+'</div></div>':'')+
   (r.alternative?'<div class="aiSample"><b>근거를 유지하고 입장을 바꾼 예시</b><div lang="en">'+escape(r.alternative)+'</div></div>':'')+
   (r.improved&&/^(?:[PM]5-|legacy-11)/.test(r.id)?'<small>일부 상황은 예시예요.</small>':'')+
   (r.lesson&&!textOnly?'<div class="aiRepeat"><button type="button" data-repeat="'+escape(r.id)+'">'+(r.lesson.reading?'모범 낭독으로':'개선 답변으로')+' 다시 녹음하기</button><div role="status"></div></div>':'')+
   (checks?'<details><summary>점수 판단 근거 · '+r.checks.length+'개 항목</summary><p>'+escape(r.reason)+'</p>'+checks+'</details>':'<p>'+escape(r.reason)+'</p>')+
   '<small>Gemini Helium · '+(textOnly?'발음과 억양은 평가하지 않았어요.':'공식 성적과 다를 수 있어요.')+'</small>'+
   (!textOnly&&Number.isFinite(r.elapsedMs)?'<small>응답 '+(r.elapsedMs/1000).toFixed(2)+'초 · '+(Number.isFinite(r.usd)?'추정 $'+r.usd.toFixed(6)+' (약 '+(r.usd*1400).toFixed(2)+'원)':'비용 미확인')+'</small>':'')
 }
 let activeRepeat
 document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-repeat]')
  if(!button)return
  const panel=button.parentElement,output=button.nextElementSibling
  if(activeRepeat){
   if(activeRepeat.button===button)activeRepeat.stop()
   else output.textContent='진행 중인 녹음을 먼저 종료하세요.'
   return
  }
  const id=button.dataset.repeat
  const type=id.startsWith('legacy-')?Number(id.slice(7)):
   typeof practiceBank==='undefined'?null:[...practiceBank,...mockBank].flat().find(q=>q.id===id)?.type
  const limit=[45,45,30,30,15,15,30,15,15,30,60][type-1]||Number(button.dataset.seconds)||60
  const initial=button.textContent
  let stream,rec,timer
  const stop=()=>{if(rec?.state==='recording')rec.stop();else if(!rec)cleanup()}
  const cleanup=()=>{
   clearInterval(timer)
   stream?.getTracks().forEach(t=>t.stop())
   window.removeEventListener('pagehide',stop)
   if(activeRepeat?.button===button)activeRepeat=null
   button.disabled=false;button.textContent=initial
  }
  activeRepeat={button,stop}
  button.disabled=true
  output.textContent='마이크를 준비하고 있어요.'
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(!panel.isConnected){cleanup();return}
   const chunks=[]
   rec=new MediaRecorder(stream)
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onerror=()=>{cleanup();output.textContent='녹음을 완료하지 못했어요.'}
   rec.onstop=()=>{
    cleanup()
    if(!chunks.length){output.textContent='녹음이 비어 있어요.';return}
    const url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}))
    const player=document.createElement('audio'),save=document.createElement('a')
    player.src=save.href=url;player.controls=true
    save.download=id+'-practice.'+(rec.mimeType.includes('mp4')?'m4a':rec.mimeType.includes('ogg')?'ogg':'webm')
    save.textContent='연습 녹음 저장'
    output.replaceChildren(player,save)
    const hint=document.createElement('small')
    hint.textContent='복습용 · 추가 과금 없음'
    output.append(hint)
    button.addEventListener('click',()=>URL.revokeObjectURL(url),{once:true})
   }
   rec.start();button.disabled=false
   const end=performance.now()+limit*1000
   function tick(){
    const left=Math.ceil((end-performance.now())/1000)
    if(left<=0||!panel.isConnected){stop();return}
    button.textContent='녹음 종료 · '+left+'초'
   }
   output.textContent='녹음 중 · 원래 점수는 유지돼요.'
   timer=setInterval(tick,200);tick()
   window.addEventListener('pagehide',stop)
  }catch{cleanup();output.textContent='마이크 권한을 확인하고 다시 시도하세요.'}
 })
 function mount(node,jobs,runId,keep=false){
  if(!local){node.innerHTML=offline;return}
  if(!jobs.length){node.textContent='채점할 녹음이 없어요.';return}
  const isExam=!!runId
  node.innerHTML='<p role="status"></p><button class="primary">AI 채점'+(isExam?' · '+jobs.length+'문항':' 받기')+'</button><small>'+notice+'</small>'
  const status=node.querySelector('p'),button=node.querySelector('button')
  button.onclick=async()=>{
   button.disabled=true
   let message=''
   try{
    if(!(await request('status')).configured){
     status.innerHTML='설정에서 채점 서버를 연결하세요.'
     return
    }
    const queue=jobs.filter(j=>!j.result)
    const progress=document.createElement('progress')
    progress.max=jobs.length
    progress.setAttribute('aria-label','완료한 채점')
    status.after(progress)
    function update(){
     const done=jobs.filter(j=>j.result).length
     progress.value=done
     status.textContent=isExam?'AI 채점 중 · '+done+' / '+jobs.length+' 완료':'녹음과 답변을 분석하고 있어요.'
    }
    update()
    async function worker(){
     while(node.isConnected&&!message&&queue.length){
      const job=queue.shift()
      if(job.badge)job.badge.textContent=' · 채점 중'
      try{
       const query='?id='+encodeURIComponent(job.id)+(keep?'&archive='+runId:'')
       if(keep&&!job.archived){
        const blob=await (await fetch(job.url)).blob()
        job.archived=(await request('original'+query,blob)).saved
        if(!job.archived)throw Error('원본을 저장하지 못했어요. 다시 시도하세요.')
       }
       const result=await request('grade'+query,await wav(job.url))
       job.result=result
       job.target.hidden=false
       job.target.innerHTML=card(result)
       if(isExam){
        job.badge.textContent=' · '+label(result)
        try{localStorage.setItem('cheatos-grade-'+runId,JSON.stringify(jobs.filter(j=>j.result).map(j=>[j.id,label(j.result),j.result.score===null?null:j.result.holistic??(j.result.pronunciation+j.result.intonationStress)/2,[...new Set(j.result.feedback.map(f=>f.area))]])))}catch{}
       }
       update()
      }catch(e){
       message=e.message
       if(job.badge)job.badge.textContent=' · 재시도 필요'
      }
     }
    }
    try{await Promise.all([worker(),worker()])}finally{progress.remove()}
   }catch(e){message=e.message}
   finally{button.disabled=false}
   const graded=jobs.filter(j=>j.result?.score!=null).length
   const left=jobs.filter(j=>!j.result).length
   button.hidden=!left
   button.textContent='다시 채점'+(isExam?' · 남은 '+left+'문항':'')
   node.querySelector('small').hidden=!left
   status.textContent=message||(isExam?'채점 완료 '+graded+' / '+jobs.length+' · 아래 문항을 펼쳐 피드백을 확인하세요.':'')
   if(!left&&!isExam)node.hidden=true
   if(isExam&&!left){
    const all=jobs.map(j=>j.result)
    const cost=all.every(r=>Number.isFinite(r.usd))?all.reduce((s,r)=>s+r.usd,0):null
    const info=document.createElement('small')
    info.textContent=(keep?'원본·Gemini 원응답·최종 결과 '+jobs.length+'건 저장 완료 · ':'')+(cost===null?'총비용 미확인':'표준 요금 추정 $'+cost.toFixed(5)+' · 약 '+(cost*1400).toFixed(1)+'원 (1달러당 1,400원)')
    node.append(info)
    const est=examEstimate(all)
    if(est){
     const box=document.createElement('div')
     box.className='aiEstimate'
     box.innerHTML='<b>예상 등급 · 실험용</b><div>'+est.band+'　'+est.points+' / 200점</div><details><summary>산출 근거 · '+est.raw+' / 35점</summary>Q1·2는 각 문항의 발음과 억양·강세 평균, Q3~10은 각 3점, Q11은 5점 만점입니다. 합계에 200/35를 곱해 10점 단위로 반올림하고 국내 등급 구간을 적용했어요. 공식 환산식과 다를 수 있으며 실제 시험 점수로 검증하기 전의 참고값입니다.</details>'
     node.append(box)
     try{localStorage.setItem('cheatos-estimate-'+runId,JSON.stringify(est))}catch{}
    }else if(jobs.length===11||keep){
     info.textContent+=' · 11문항 모두 유효한 결과가 있어야 등급을 계산해요.'
    }
    const first=jobs[0].target.closest('details')
    first.open=true
    if(graded===jobs.length){
     const totals=new Map()
     for(const {result:r,id} of jobs){
      const part=id.startsWith('legacy-')?[1,1,2,2,3,3,3,4,4,4,5][Number(id.slice(7))-1]:Number(id[1])
      const total=totals.get(part)||[0,0]
      total[0]+=r.holistic??(r.pronunciation+r.intonationStress)
      total[1]+=part===1?6:part===5?5:3
      totals.set(part,total)
     }
     const summary=document.createElement('div')
     summary.className='aiTotals'
     summary.innerHTML=[...totals].map(([p,[points,max]])=>'<div>Part '+p+'<b>'+points+' / '+max+'</b></div>').join('')
     status.textContent='채점 완료 · 파트별 원점수 합계'
     node.append(summary)
    }else status.textContent+=' 녹음 판정이 어려운 문항은 점수에서 제외했어요.'
   }
  }
 }
 function practice(node,id,url){
  node.innerHTML='<div class="aiBox"></div><div class="aiBox" hidden></div>'
  mount(node.firstElementChild,[{id,url,target:node.lastElementChild}])
 }
 function history(run){
  try{return new Map(JSON.parse(localStorage.getItem('cheatos-grade-'+run.runId)||'[]').map(([id,value])=>[id,escape(value)]))}
  catch{return new Map()}
 }
 return {settings,mount,practice,history,card,request}
})()

