;(()=>{
 const native=window.TostyPhone
 if(!native&&location.protocol==='https:'){
  let lock=null,wanted=false
  const wake=async on=>{
   wanted=on
   if(!on){await lock?.release().catch(()=>{});lock=null;return}
   if(document.hidden||!navigator.wakeLock||lock&&!lock.released)return
   try{lock=await navigator.wakeLock.request('screen');if(!wanted)await lock.release()}catch{}
  }
  window.tostyWake=wake
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wanted)wake(true)})
  window.addEventListener('pagehide',()=>wake(false))
 }
 if(native)document.addEventListener('click',async e=>{
  const a=e.target.closest('a[download]')
  if(!a||!a.href.startsWith('blob:'))return
  e.preventDefault()
  const file=await (await fetch(a.href)).blob()
  const reader=new FileReader()
  reader.onload=()=>native.saveAudio(reader.result.split(',')[1],file.type.startsWith('audio/mp4'))
  reader.readAsDataURL(file)
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,nav a,summary')
  if(!b||b.disabled||!e.isTrusted)return
  if(b.matches('[data-drill=stop],#begin,[data-done]'))native?.tap(true)
  else if(b.matches('nav a:not([aria-current]),[data-part],[data-set],[data-group],[data-mode],[data-drill=next],[data-drill=prev],.hint summary'))native?.tap(false)
 },true)
 document.addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox]'))native?.tap(false)})
 window.addEventListener('pagehide',()=>native?.awake(false))
})()
