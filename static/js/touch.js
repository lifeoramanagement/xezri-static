import {ic} from './ui.js';

export function mobileHud(g){
 const hud=document.querySelector('#hud'),nav=document.createElement('nav');
 nav.id='quick92';nav.setAttribute('aria-label','Sürətli seçim');
 nav.innerHTML=[['phone','smartphone','Telefon'],['walk','route','Gəzinti'],['build','building-2','Tikinti'],['time','play','Vaxt'],['more','layers','Menyu']].map(([k,i,n])=>'<button data-quick="'+k+'" aria-pressed="false">'+ic(i)+'<span>'+n+'</span></button>').join('');
 hud.append(nav);
 function close(){
   hud.removeAttribute('data-pop');
   nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
 }
 nav.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const k=b.dataset.quick,old=hud.dataset.pop;close();
   if(old===k){if(k==='build'){g.setToolOff();g.ui.tray(null);}return;}
   g.setToolOff();g.ui.tray(null);g.panels.close();
   if(k==='phone'||k==='walk'){
     g.panels.show('journey',k==='walk'?'street8':null);return;
   }
   hud.dataset.pop=k;b.setAttribute('aria-pressed','true');
 };
 hud.addEventListener('click',e=>{if(e.target.closest('#rail button,#speeds button,.rosebtn'))close();},true);
 const canvas=g.world.canvas;
 canvas.addEventListener('pointerdown',()=>{if(hud.dataset.pop!=='build')close();},true);
 new MutationObserver(()=>{if(hud.hidden)close();}).observe(hud,{attributes:true,attributeFilter:['hidden']});
 const mq=matchMedia('(max-width:900px)');mq.addEventListener('change',close);
}
export function thumb(pad,car=false){
 const el=document.createElement('section');
 el.className='stick92';el.setAttribute('aria-label',car?'Sürət və sükan':'Hərəkət');
 el.innerHTML='<i></i>';
 pad.append(el);pad.classList.add('pad92');
 const axis={x:0,y:0,auto:false},knob=el.firstChild;
 const cruise=document.createElement('button');
 cruise.className='auto92';
 axis.setAuto=on=>{
   axis.auto=on;cruise.textContent=on?'Dayan':'Avto gediş';
   cruise.setAttribute('aria-pressed',String(on));
 };
 axis.setAuto(false);
 if(!car){
   pad.append(cruise);
   cruise.onclick=()=>axis.setAuto(!axis.auto);
 }
 let pointer=null;
 function reset(e){
   if(e?.pointerId!==undefined&&pointer!==e.pointerId)return;
   axis.setAuto(false);pointer=null;axis.x=axis.y=0;knob.style.transform='';el.classList.remove('active');
 }
 function move(e){
   if(pointer!==e.pointerId)return;
   const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   const d=Math.hypot(x,y)||1,dist=Math.min(r.width*.31,d),force=Math.max(0,(dist-6)/(r.width*.31-6));
   knob.style.transform='translate('+x/d*dist+'px,'+y/d*dist+'px)';
   const val=n=>Math.sign(n)*Math.max(0,(Math.abs(n)-.15)/.85)*force;
   axis.x=val(x/d);axis.y=val(-y/d);
   el.classList.add('active');
 }
 el.onpointerdown=e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;el.setPointerCapture(pointer);move(e);};
 el.onpointermove=move;el.onlostpointercapture=el.onpointerup=el.onpointercancel=reset;
 const controller=new AbortController();
 for(const [target,event] of [[window,'blur'],[window,'resize'],[document,'visibilitychange']])target.addEventListener(event,reset,{signal:controller.signal});
 axis.dispose=()=>{reset();controller.abort();};
 axis.held=(g,k)=>(g.keys.has(k)||(k==='w'&&axis.auto))?1:Math.max(0,({w:axis.y,s:-axis.y,a:-axis.x,d:axis.x})[k]);
 return axis;
}
