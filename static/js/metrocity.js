import * as THREE from 'three';
import {carGeo} from './cars.js';
import {esc,man} from './ui.js';
import {paints} from './metroworld.js';
const tabs=['Şəhər','Şirkət','Layihələr','Torpaqlar','Hadisələr'];
const act=(g,op,k=0,more={})=>g.act({action:'metrocity',op,k,...more},'click');
const btn=(op,k,name,off=false)=>`<button class="btn soft" style="margin:4px 2px;min-height:43px" data-mc="${op}" data-n="${k}" ${off?'disabled':''}>${name}</button>`;
const box=(title,text='',body='')=>`<div class="box"><h3>${title}</h3>${text?'<p>'+text+'</p>':''}${body}</div>`;
const name11=['Tikinti','Yükdaşıma','Turist avtobusu','Dövlət tenderi'];
const place=['Gəncə','Şəki','Quba','Lənkəran'];
const dir=['←','↑','→'];
function contract(P,p,k){
 const g=P.g,seq=p.routes[k],steps=[];
 const m=g.ui.modal(`<div class="ct" style="background:#143945;color:white;text-align:center;border-radius:18px"><small>XƏZRİ　/　${place[k]}</small><h2 style="color:#ffd07e">${name11[k]}</h2><p style="color:white">Marşrutdakı dönüşləri sıra ilə seç.</p><div style="display:flex;justify-content:center;gap:3px">${seq.map(n=>'<b style="background:#235a68;border-radius:7px;padding:7px;font-size:20px">'+dir[n]+'</b>').join('')}</div><div style="margin:18px 0">${dir.map((a,i)=>btn('route',i,a)).join('')}</div><div data-msg>Yola çıx</div><button class="btn soft wide" data-end style="margin-top:14px">Bağla</button></div>`);
 m.querySelector('[data-end]').onclick=()=>g.ui.close();
 m.querySelectorAll('[data-mc]').forEach(el=>el.onclick=async()=>{
   const n=+el.dataset.n,t=m.querySelector('[data-msg]');
   if(steps.length===seq.length)return;
   if(seq[steps.length]!==n){t.textContent='Yol bağlandı. Başqa istiqamət seç.';return}
   m.querySelectorAll('b')[steps.length].style.background='#11936a';steps.push(n);t.textContent=steps.length+' / '+seq.length;
   if(steps.length===seq.length){const r=await act(g,'contract',k,{path:steps,serial:p.jobs||0});t.textContent=r?.note11||'Sifarişi yenilə';if(P.open==='metrocity')P.render()}
 })
}
function region(p,k){
 const plots=p.plots?.[k]||[],labels=['Dağ evi','Kənd evi','Bağ evi','Çimərlik kafesi','Yolüstü dayanacaq'];
 const top=['#7998aa','#6b9c56','#459355','#1687a4','#596b67'][k];
 const base=['#c0cdb9','#aaca7c','#81bd79','#f2d597','#8daa6b'][k];
 return `<div style="background:${base};border-radius:16px;overflow:hidden"><svg viewBox="0 0 320 94" style="display:block"><rect width="320" height="94" fill="#c5e6e7"/><circle cx="247" cy="27" r="18" fill="#fff1b4"/><path fill="${top}" d="M0 68L62 5 110 45 167 3 290 65 320 38V94H0Z"/><path fill="#fff" d="M35 32L62 5 89 29 65 21 53 30 53 21ZM133 28L167 3 204 22 165 16 152 22Z"/><path fill="${base}" d="M0 58Q90 103 211 68T320 77V94H0Z"/></svg><div style="padding:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${Array.from({length:6},(_,j)=>`<button data-mc="develop" data-n="${j}" ${plots.includes(j)?'disabled':''} style="height:76px;background:#ffffffe0;border:1px dashed #497364;color:#153e40;border-radius:11px">${plots.includes(j)?'<img style="width:80px;max-height:58px" src="'+p.thumbs[['oldhouse','house','villa','cafe','bus'][k]]+'" alt="">':'＋ 750 ₼'}</button>`).join('')}</div><div style="height:16px;background:#4b555c;border-block:2px dashed white"></div></div>${box(labels[k],plots.length+' / 6 sahə · Hər tikilidən bonus vaxtı 80 ₼. Tikəndə 150 ₼ dəstək.',btn('viewland',k,'3D görünüş')+btn('back',0,'Torpaqlara qayıt'))}`;
}
export async function cityPanel(P){
 const g=P.g;if(g.guest)return P.shell('Şəhərim','Bu bölməni öz şəhərində aç.');
 const p=await g.info('metrocity');if(P.open!=='metrocity')return;
 const t=P.tab.metrocity||='0',rank=p.rank;
 const header=`<div style="padding:17px;background:linear-gradient(115deg,#0b3641,#197460);color:white;border-radius:16px"><small style="color:#ffd395;font-weight:800;letter-spacing:2px">XƏZRİ　/　${rank+1} · 6</small><div style="font-size:24px;font-weight:800;margin:6px 0">${p.ranks[rank]}</div>${p.built} tikili · ${rank===5?'Son mərhələ':'Növbəti hədd '+p.limits[rank+1]}<div style="margin-top:10px;height:6px;background:#ffffff40;border-radius:8px"><div style="height:100%;border-radius:8px;background:#ffc26e;width:${rank===5?100:100*p.built/p.limits[rank+1]}%"></div></div></div>`;
 let h=header;
 const wait=x=>Math.max(0,(x||0)-p.now);
 if(t==='0'){
  h+=box('İnkişaf bonusu','5 real dəqiqədən bir şəhər payı, kirayə və biznes gəliri.',btn('bonus',0,wait(p.nextBonus)?wait(p.nextBonus)+' san.':'Gəliri götür',wait(p.nextBonus)>0)+btn('refresh',0,'Yenilə'));
  h+=box('Sifarişlər','Şəhərlərarası marşrutu düzgün tamamla.',name11.map((v,i)=>{const w=wait(p['cool'+i]);return btn('contract',i,v+' · '+(w?w+' san.':place[i]+' · '+['2–5 min','800–2 500','1–3 min','5–25 min'][i]+' ₼'),w>0)}).join(''));
  h+=box('İnkişaf pillələri','Yeni mərhələlər şirkətin texnika və biznes siyahısını genişləndirir.',p.ranks.map((s,i)=>`<div style="margin:8px 0"><b>${s} · ${p.limits[i]}</b><p>${p.vehicles[i]} · ${p.business[i]} · ${esc(g.catalog.buildings['stage'+i].name)}</p>${btn('rank',i,p.earned?.includes(i)?'Alınıb':man(1000*(i+1)),i>rank||p.earned?.includes(i))}</div>`).join(''));
 }else if(t==='1'){
  h+=box(esc(p.name||'Tikinti şirkətim'),'Şirkətin hesablaşmaları şəhər büdcəsindən aparılır.',`<input data-company maxlength="24" style="width:100%;padding:12px" placeholder="Şirkətin adı">${btn('company',0,'Adı saxla')}`);
  h+=box('Komanda','Fəhlə müddəti 3 saniyə azaldır. Memar satış və sifariş gəlirini artırır. Texnika sifarişlərə əlavə qazanc verir.', ['Fəhlə','Memar','Texnika'].map((v,i)=>{const n=p[['crew','arch','gear'][i]]||0;return btn('hire',i,v+' '+n+'/3 · '+man([800,1500,2200][i]),n>=3)}).join(''));
  h+=box('Park və müəssisələr','Hər müəssisə +150 ₼, hər maşın sifariş haqqını artırır.',p.business.slice(0,rank+1).map((v,i)=>btn('fleet',i,p.vehicles[i]+' · '+man((i+1)*700),p.vehicles?.includes(i))+btn('firm',i,v+' · '+man((i+1)*1200),p.firms?.includes(i))).join('<br>'));
  h+=box('Mənzillər','Yaşayış binasına toxun. Şirkətin həmin binadakı payını sat və ya 5 dəqiqəlik bonusda 350 ₼ kirayə al. Kirayədə '+(p.rent||0)+' mənzil var.');
 }else if(t==='2'){
  h+=box('Şəhər infrastrukturu','Körpü su üzərindən yolu uzadır. Tramvay və tunel mövcud yolun buraxılışını artırır. Ada 3×3 yeni quru sahəsidir.', ['bridge','tunnel','tram','island'].map((v,i)=>btn(v,0,['Asma körpü','Tunel','Tramvay','Süni ada'][i]+' · '+(p[v]?'Göstər':man([18000,13500,9000,22000][i])))).join('')+btn('build',0,'Parkinq')+btn('build',1,'Bulvar')+btn('plans',0,'Kran və məhəllələr'));
  if(p.tram||p.tunnel)h+=box('Sürətli keçid','Dayanacaqda keçid düyməsini bas. Qarşı tərəfdə piyada davam et.',(p.tram?btn('link',0,'Tramvay dayanacağı'):'')+(p.tunnel?btn('link',1,'Tunel girişi'):''));
  const sites=g.world.list.filter(b=>p.sites?.[b.id]?.[1]>p.now);
  h+=box('Tikinti meydançaları','Mərhələlər 15–60 saniyə çəkir. Material gətirmək üçün binanı aç.',sites.map(b=>btn('show',b.id,esc(g.catalog.buildings[b.type].name)+' · '+(p.sites[b.id][1]-p.now)+' san.')).join('')||'Aktiv tikinti yoxdur.');
  h+=box('Məhəllə yeniləməsi','Binanın panelində fasadı rənglə və ətrafındakı 8×8 sahəni abadlaşdır.');
 }else if(t==='3'){
  p.thumbs=g.thumbs;
  if(P.land11!=null&&p.plots?.[P.land11])h=box(p.lands[P.land11])+region(p,P.land11);
  else h+=box('Şəhərətrafı sahələr','Hər ayrıca ərazidə 6 torpaq sahəsi var. Sahib olduğun hər ərazi +100 ₼ gətirir.',p.lands.map((v,i)=>btn('land',i,v+' · '+(p.plots?.[i]?'Aç':man(3000+500*i)))).join(''));
 }else{
  const i=(p.event||0)%6,w=wait(p.eventDue);
  h+=box(w?'Hadisə həll edildi':p.incidents[i],w?'Yeni hadisəyə '+w+' saniyə.':'Hadisə yerinə uyğun xidməti göndər.',w?btn('refresh',0,'Yenilə'):btn('locate',0,'Hadisə yerini göstər')+p.answers.map((s,j)=>btn('respond',j,s)).join(''));
  h+=box('Hadisə jurnalı',(p.event||0)+' çağırış tamamlandı. Cavab üçün vaxt cəzası yoxdur.');
 }
 P.shell('Şəhərim',h,tabs.map((s,i)=>[String(i),s]));
 const focus=t=>{P.close();g.world.focus(t%64*10+5,Math.floor(t/64)*10+5,95)};
 P.on('[data-mc]','click',async el=>{
  const op=el.dataset.mc,k=+el.dataset.n;
  if(op==='refresh')return P.render();
  if(op==='contract')return contract(P,p,k);
  if(op==='link'){
    const path=p[k?'tunnel':'tram'],{outside}=await import('./citylife.js');
    const d=await g.info('journey');
    await P.show('journey');d.link11=[path[0],path.at(-1)];return outside(g,d,false)
  }
  if(op==='locate')return focus(g.world.roads.has(1928)?1928:g.world.roads.keys().next().value||1928);
  if(op==='plans')return P.show('project11');
  if(op==='show')return g.goBuilding(k);
  if(op==='build'){P.close();return g.suggest(['parkdeck','boulevard'][k])}
  if(op==='viewland'){P.close();g.world.focus(80+115*k,-29,178);g.world.goal.pitch=.68;g.world.goal.yaw=.16;return}
  if(op==='back'){P.land11=null;return P.render()}
  if(op==='land'&&p.plots?.[k]){P.land11=k;return P.render()}
  if(['bridge','tram','tunnel','island'].includes(op)&&p[op])return focus(p[op][Math.floor(p[op].length/2)]);
  if(['bridge','tram','tunnel','island'].includes(op)&&!await g.ui.confirm('İri layihə',op==='bridge'?'Sistem yolu sahilə qədər uzadıb suyun üzərindən keçirəcək. Marşrutdakı ağaclar götürüləcək.':'Sistem layihə üçün uyğun yeri avtomatik seçəcək.',el.textContent,'building-2'))return;
  const more=op==='company'?{name:P.el.querySelector('[data-company]').value}:op==='develop'?{slot:k}:{};
  el.disabled=true;const r=await act(g,op,op==='develop'?P.land11:k,more);el.disabled=false;
  if(!r)return;
  g.ui.toast(r.note11,'star','#17665b');
  if(r.focus11!=null)return focus(r.focus11);
  if(op==='land')P.land11=k;
  if(P.open==='metrocity')P.render()
 });
}
const services={restaurant:['Yemək sifariş et',8],skytable:['Şam yeməyi',12],hotel:['Otaq tut',18],pearl:['Lüks otaq tut',22],shop:['Ərzaq al',5],market:['Ərzaq al',5],office:['İşlə',-35],pulse:['Rəqs et',10],dealer:['Maşınlara bax',0],mall:['Alış-veriş',6],atrium:['Alış-veriş',6]};
export function buildingTools(P,b,w){
 const g=P.g,s=g.status.metro11;
 if(!s||g.guest)return;
 const zone=Math.floor(w.x/8)+8*Math.floor(w.z/8),level=s.zones?.[zone]||0,site=s.sites?.[b.id];
 const el=document.createElement('div');el.className='box';
 const left=Math.max(0,Math.ceil((site?.[1]||0)+g.world.clock11-Date.now()/1000));
 const unit=s.units?.[b.id];
 const busy=left?'<h3>Tikinti · '+left+' san.</h3><p>12 saniyə qazanmaq üçün '+['şüşə','beton','polad'][w.size%3]+' gətir.</p>'+['Beton','Polad','Şüşə'].map((x,i)=>btn('supply',(i+1)%3,x)).join(''):'';
 el.innerHTML=busy+(services[b.type]?btn('inside',0,'İçəri gir'):'')+`<h3 style="margin:2px 0 6px">Divarların rəngi</h3><div>${paints.slice(0,(g.status.v28?.rank?.[0]||0)>=3?14:12).map((v,i)=>`<button data-mc="paint" data-n="${i}" aria-label="Rəng ${i+1}" style="border:${(s.colors?.[b.id]===i)?'3px solid #f0604d':'1px solid #304153'};width:38px;height:38px;border-radius:19px;background:#${v.toString(16).padStart(6,'0')};margin:2px"></button>`).join('')}</div><details style="margin:8px 0"><summary style="font-weight:bold;cursor:pointer">Məhəllə · ${['Sadə','Orta','Lüks'][level]}　▾</summary><p>Torpaq dəyəri ${Math.round(w.land||b.env.land||0)} / 100</p>${level<2?btn('restore',0,'Abadlaşdır · '+man(2500*(1+level))):''}${b.homes?(unit?(unit==='rent'?'Kirayədədir':'Satılıb'):btn('rent',0,'Kirayə ver')+btn('sell',0,'Payı sat')):''}</details>`;
 const pic=P.el.querySelector('.pic');if(!pic)return;
 if(left||services[b.type])pic.after(el);else P.el.querySelector('.body').append(el);
 el.querySelectorAll('[data-mc]').forEach(q=>q.onclick=async()=>{
  const op=q.dataset.mc,k=+q.dataset.n;
  if(op==='inside'){P.close();return g.home.openVenue(b.id)}
  if(['sell','rent'].includes(op)&&!await g.ui.confirm('Mənzil payı','Bu seçim birdəfəlikdir. Sakinlər evdə qalır.','Təsdiq et','house'))return;
  const r=await act(g,['sell','rent'].includes(op)?'unit':op,b.id,{mode:op,color:k,material:k});
  if(r){g.ui.toast(r.note11,'star','#115d5b');if(P.open==='building')P.render()}
 });
}
export function indoor(h){
 const d=h.d,v=services[d.venueType];if(!v)return;
 if(d.venueType==='dealer'){
   for(const [kind,x,color] of [['sedan',-1.7,0xff795a],['suv',1.7,0x9ccaff]]){
     const car=new THREE.Mesh(carGeo(kind),new THREE.MeshStandardMaterial({vertexColors:true,color,roughness:.33,metalness:.24}));
     car.position.set(x,.06,.6);car.scale.setScalar(.78);car.rotation.y=.24;h.scene.add(car)
   }
 }
 const panel=document.createElement('div');panel.style.cssText='position:absolute;z-index:7;top:74px;left:10px;max-width:78%;background:#122f3aed;border-radius:14px;padding:7px;color:white';
 panel.innerHTML=btn('buy',0,esc(v[0])+(v[1]?' · '+(v[1]<0?'+':'')+man(Math.abs(v[1])):''))+(['mall','atrium'].includes(d.venueType)?'<br>'+['Mağaza','Kafe','Zal'].map((s,i)=>btn('level',i,(i+1)+' · '+s,d.story===i)).join(''):'')+'<div data-result></div>';
 h.el.append(panel);
 panel.onclick=async e=>{
  e.stopPropagation();const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mc==='level'){await h.leave();return h.openVenue(d.bid,+b.dataset.n)}
  if(d.venueType==='dealer'){const q=panel.lastChild;q.innerHTML=['Sedan','SUV'].map((s,i)=>'<div style="padding:7px">'+s+' · '+man([8200,14000,18500][i])+'</div>').join('');return}
  b.disabled=true;const r=await act(h.g,'visit',d.bid);b.disabled=false;
  if(r&&h.who){
    const action=({restaurant:'dine',skytable:'dine',hotel:'sleep',pearl:'sleep',office:'computer',pulse:'dance'})[d.venueType];
    const item=action&&h.items.find(o=>o.def.u===action);
    if(item)h.order(h.who,action,{item});
  }
  if(r)panel.lastChild.textContent=({hotel:'Otaq 204 ayrıldı',pearl:'Otaq 501 ayrıldı',office:'Növbə bitdi',pulse:'Rəqs tamamlandı',restaurant:'Sifariş verildi',skytable:'Sifariş verildi'}[d.venueType]||'Alış tamamlandı')+' · '+r.note11
 }
}
