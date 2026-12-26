'use strict';
(()=>{
const q=(s,p=document)=>p.querySelector(s);
const menu=q('.menu'), nav=q('#nav');
const toggle=open=>{nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'CLOSE':'MENU'};
menu.addEventListener('click',()=>{const open=!nav.classList.contains('open');toggle(open);if(open) q('a',nav).focus({preventScroll:true})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus({preventScroll:true})}});
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&nav.classList.contains('open'))toggle(false)});
document.addEventListener('focusin',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)});
window.matchMedia('(max-width: 760px)').addEventListener('change',()=>toggle(false));
document.querySelectorAll('.motif-toggle').forEach(button=>{const note=button.nextElementSibling;button.addEventListener('click',()=>{const expanded=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!expanded));note.hidden=expanded;button.querySelector('span').textContent=expanded?'+':'−';});});
// Keep the reader's place in the contents, including when following a deep link.
const parts=[...document.querySelectorAll('.contents li a')];
if(parts.length){
 const headings=parts.map(a=>document.getElementById(a.hash.slice(1)));
 let previous=-1,queued=false;
 function update(){
  queued=false;
  if(!parts[0].getClientRects().length)return;
  const threshold=document.querySelector('.header').offsetHeight+32;
  let current=-1;
  headings.forEach((el,i)=>{if(el.getBoundingClientRect().top<=threshold)current=i});
  if(current===previous)return;
  if(previous>=0)parts[previous].removeAttribute('aria-current');
  if(current>=0)parts[current].setAttribute('aria-current','location');
  previous=current;
 }
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 window.addEventListener('pageshow',schedule);
}
const anchor=()=>{
 if(location.pathname!=='/') return;
 if(location.hash==='#diary')location.replace('/journal/'+location.search);
 if(location.hash==='#faq')location.replace('/services/'+location.search+'#faq');
};
anchor();window.addEventListener('hashchange',anchor);
const canvas=q('#canvas'),pixel=q('#pixel'),inspect=q('#inspect');
if(canvas){
 inspect.addEventListener('click',()=>{const state=canvas.classList.toggle('inspecting');inspect.setAttribute('aria-pressed',state);q('span',inspect).textContent=state?'PIXELS INSPECTED':'INSPECT THE PIXELS'});
 function clampSticker(){
  if(!pixel.style.left)return;
  pixel.style.left=Math.max(10,Math.min(canvas.clientWidth-pixel.offsetWidth-12,pixel.offsetLeft))+'px';
 }
 let drag=null,moved=false;pixel.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=pixel.getBoundingClientRect(),c=canvas.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,l:pixel.offsetLeft,t:pixel.offsetTop};moved=false;pixel.setPointerCapture(e.pointerId)});pixel.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;if(moved){canvas.classList.add('played');pixel.style.left=Math.max(10,Math.min(canvas.clientWidth-pixel.offsetWidth-12,drag.l+dx))+'px';pixel.style.top=Math.max(12,Math.min(canvas.clientHeight-pixel.offsetHeight-12,drag.t+dy))+'px';pixel.style.right='auto';pixel.style.bottom='auto'}});pixel.addEventListener('pointerup',()=>drag=null);pixel.addEventListener('pointercancel',()=>drag=null);let sticker=0;pixel.addEventListener('click',()=>{if(moved){moved=false;return}canvas.classList.add("played");pixel.textContent=['not even pixels.','yes, we noticed.','made with love ♡'][++sticker%3];pixel.setAttribute('aria-label',pixel.textContent+' Press to change or drag the sticker.');clampSticker()});window.addEventListener('resize',()=>{pixel.removeAttribute('style')});
 pixel.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  canvas.classList.add('played');
  pixel.style.left=(pixel.offsetLeft+({ArrowLeft:-12,ArrowRight:12}[e.key]||0))+'px';
  pixel.style.top=Math.max(12,Math.min(canvas.clientHeight-pixel.offsetHeight-12,pixel.offsetTop+({ArrowUp:-12,ArrowDown:12}[e.key]||0)))+'px';
  pixel.style.bottom=pixel.style.right='auto';clampSticker()
 });
}
if(q('#next-stage')){ const stages=[['01 / MAKE','Make the idea real.','Tell us what your customers ask for. We’ll turn one idea into a first sketch or a working page.'],['02 / UNMAKE','Question the first version.','Try the page on your phone. Where did you hesitate? That’s where we start revising.'],['03 / REMAKE','Make it better.','Check the changes together, test the important paths and hand over the files once you approve.']];let stage=0;function selectStage(i){stage=i;document.querySelectorAll('.process-word').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));['stage-num','stage-title','stage-copy'].forEach((id,j)=>document.getElementById(id).textContent=stages[i][j])}document.querySelectorAll('.process-word').forEach(b=>b.addEventListener('click',()=>selectStage(+b.dataset.stage)));document.getElementById('next-stage').addEventListener('click',()=>selectStage((stage+1)%3)); }
const gallery=q('#gallery');
if(gallery){
 const controls=[...document.querySelectorAll('.swap button')];
 controls.forEach((b,i)=>b.onclick=()=>controls.forEach((control,j)=>{
  control.setAttribute('aria-pressed',String(i===j));gallery.children[j].hidden=i!==j;
 }));
}
const look=q('#look');
if(look)window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===look.contentWindow&&Number.isFinite(e.data?.demoHeight)){
  look.style.height=Math.max(380,Math.min(e.data.demoHeight+2,3000))+'px';
 }
});
 const range=q('#compare');if(range)range.oninput=()=>q('.compare').style.setProperty('--x',range.value+'%');
 const f=q('.brief');if(!f)return;
 const param=new URLSearchParams(location.search||location.hash.split('?')[1]);
 const selected=param.get('service');const choice=f.elements.service;
 const map={'Not sure yet':'A project idea','Shopify store setup':'New Shopify store','Shopify redesigns':'Store improvements','Shopify theme customization':'Theme customisation','web':'Website design & development','identity':'Brand identity','commerce':'Shopify & e-commerce'};
 const val=param.get('package')||map[selected]||selected;
 if([...choice.options].some(x=>x.value===val))choice.value=val;
 const ref=param.get('project'); if(ref&&['Haaye Jhumka','Jai Jagdamba','The Shree Edit','Chandni Pearl Jhumka','Armaan Linen Shirt','Shoppable Lookbook','KANC Studio'].includes(ref)){f.elements.project.value=ref; f.querySelector('details').open=true;}
 const submit = q('button[type="submit"]', f);
 const status = q('output',f);
 const note = () => Array.from(new FormData(f)).filter(([k,v])=>!k.startsWith('_') && v.trim())
    .map(([k,v])=>k[0].toUpperCase()+k.slice(1)+' — '+v).join('\n');
 const message = f.elements.message;
 message.addEventListener('input',()=>message.setCustomValidity(''));
 function valid() {
   message.setCustomValidity(message.value.trim() ? '' : 'Please add your note.');
   return f.reportValidity();
 }
 f.addEventListener('submit',async event=>{
   event.preventDefault();
   if (submit.disabled || !valid()) return;
   submit.disabled=true;
   status.textContent='Sending your note…';
   const timer = new AbortController();
   const cancel=setTimeout(()=>timer.abort(),18000);
   const snapshot=note();
   try {
     const response=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'},signal:timer.signal});
     const data=await response.json();
     if (!response.ok || !data || typeof data!=='object' || data.ok===false || data.error || data.errors?.length) throw Error();
     if (note()===snapshot) {f.reset(); choice.value=val&&[...choice.options].some(o=>o.value===val)?val:choice.options[0].value;}
     q('#fallback').hidden=true;
     q('#fallback').value='';
     status.textContent='Thanks for writing. Your note was submitted.';
   } catch {
     status.textContent='I couldn’t confirm delivery. Your note is still here. Open an email draft or copy it below.';
   } finally {
     clearTimeout(cancel);
     submit.disabled=false;
   }
 });
 q('#email',f).onclick=()=>{
   if(!valid())return;
   status.textContent='Please send the draft in your email app. If it doesn’t open, copy your note.';
   location.href='mailto:hello.kancstudio@gmail.com?subject='+encodeURIComponent('KANC Studio / '+choice.value)+'&body='+encodeURIComponent(note());
 };
 q('#copy',f).onclick=async()=>{
   if(!valid())return;
   try {await navigator.clipboard.writeText(note()); status.textContent='Copied. Paste into an email to hello.kancstudio@gmail.com.'}
   catch {const copy=q('#fallback');copy.hidden=false;copy.value=note();copy.select();status.textContent='Copy the selected text and email hello.kancstudio@gmail.com.'}
 };
 f.addEventListener('input',()=>{q('#fallback').hidden=true;if(!submit.disabled)status.textContent=''});
})();
