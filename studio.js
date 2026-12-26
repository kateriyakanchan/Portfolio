const q=(s,p=document)=>p.querySelector(s);
const menu=q('.menu'), nav=q('nav');
function toggle(on){nav.classList.toggle('show',on); menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggle(!nav.classList.contains('show'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}});
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
function init(){
 const oldAnchors={'#diary':'/journal/','#about':'/about/','#contact':'/contact/','#services':'/services/','#process':'/process/'};
 function followOldLink(){
   if(location.pathname==='/'&&Object.hasOwn(oldAnchors,location.hash))location.replace(oldAnchors[location.hash]+location.search);
 }
 followOldLink();
 window.addEventListener('hashchange',followOldLink);
 let panes=[...document.querySelectorAll('.slide')], cur=0;
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{cur=(cur+Number(b.dataset.step)+panes.length)%panes.length;panes.forEach((p,i)=>p.hidden=i!==cur);q('#slideLink').href=q('a',panes[cur]).href;q('#slideLink').textContent=panes[cur].dataset.name+' ↗';q('#slideNote').textContent=panes[cur].dataset.kind; q('#slideNo').textContent='0'+(cur+1)+' / 03'});
 const range=q('#compare');if(range)range.oninput=()=>q('.compare').style.setProperty('--x',range.value+'%');
 const f=q('.brief');if(!f)return;
 const param=new URLSearchParams(location.search||location.hash.split('?')[1]);
 const selected=param.get('service');const choice=f.elements.service;
 const map={'Not sure yet':'A project idea','Shopify store setup':'New Shopify store','Shopify redesigns':'Store improvements','Shopify theme customization':'Theme customisation','web':'Website design & development','identity':'Brand identity','commerce':'Shopify & e-commerce'};
 const val=param.get('package')||map[selected]||selected;
 if([...choice.options].some(x=>x.value===val))choice.value=val;
 const ref=param.get('project'); if(ref&&['Haaye Jhumka','Jai Jagdamba','The Shree Edit','Chandni Pearl Jhumka','Armaan Linen Shirt','Shoppable Lookbook'].includes(ref)){f.elements.project.value=ref; f.querySelector('details').open=true;}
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
     if (!response.ok || data.ok===false || data.error || data.errors?.length) throw Error();
     if (note()===snapshot) f.reset();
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
}
init();
