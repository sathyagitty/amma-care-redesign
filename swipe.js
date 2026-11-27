/* Swipe-to-confirm. Usage: <div class="swipe" data-swipe data-label="I took it" data-done="Taken"></div>
   then initSwipe(el, onDone). Keyboard: Enter / Space confirms. A tap (no drag) nudges the knob and explains. */
function initSwipe(el, onDone){
  const label=el.dataset.label||'I took it', doneText=el.dataset.done||'Taken';
  el.setAttribute('role','button'); el.tabIndex=0;
  el.setAttribute('aria-label',label+'. Swipe right, or press Enter, to confirm');
  el.classList.add('idle');
  el.innerHTML='<div class="swipe-fill"></div><span class="swipe-label"><span class="txt">'+label+'</span><span class="chev" aria-hidden="true"><i>›</i><i>›</i><i>›</i></span></span>'+
    '<span class="swipe-knob" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
  const knob=el.querySelector('.swipe-knob'), fill=el.querySelector('.swipe-fill'), text=el.querySelector('.swipe-label');
  const hint=el.nextElementSibling&&el.nextElementSibling.classList.contains('swipe-hint')?el.nextElementSibling:null;
  let startX=0,x=0,dragging=false,finished=false;
  const pad=()=>knob.offsetWidth+16, max=()=>el.clientWidth-pad();
  const set=v=>{x=Math.max(0,Math.min(max(),v));knob.style.transform=`translateX(${x}px)`;fill.style.width=(x+pad())+'px';fill.style.opacity=Math.min(1,x/16);text.style.opacity=1-x/max()*1.2};
  function complete(){
    if(finished)return; finished=true; el.classList.remove('idle'); set(max()); el.classList.add('done');
    text.style.opacity=1; text.innerHTML='✓ '+doneText; text.style.paddingLeft='0'; text.style.paddingRight='64px';
    knob.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
    el.setAttribute('aria-label',doneText); navigator.vibrate&&navigator.vibrate([40,40,80]);
    if(hint)hint.textContent='';
    onDone&&onDone();
  }
  function tapHelp(){
    el.classList.remove('idle','nudge'); void el.offsetWidth; el.classList.add('nudge');
    if(hint)hint.textContent='Slide the white circle to the right →';
    if('speechSynthesis' in window){speechSynthesis.cancel();speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance('Slide the white circle to the right'),{rate:.9}))}
  }
  knob.addEventListener('pointerdown',e=>{if(finished)return;el.classList.remove('idle');dragging=true;startX=e.clientX-x;el.classList.add('dragging');knob.setPointerCapture(e.pointerId)});
  knob.addEventListener('pointermove',e=>{if(dragging)set(e.clientX-startX)});
  const end=()=>{if(!dragging)return;dragging=false;el.classList.remove('dragging');
    if(x>max()*0.8)complete(); else {const moved=x; set(0); if(moved<8)tapHelp(); setTimeout(()=>{if(!finished&&!dragging)el.classList.add('idle')},4000);}};
  knob.addEventListener('pointerup',end); knob.addEventListener('pointercancel',end);
  el.addEventListener('click',e=>{if(e.target===el||e.target===text)tapHelp()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();complete()}});
  return {complete};
}
