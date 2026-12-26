import {esc,ic} from './ui.js';
import {fresh} from './cas/spec.js';
const screens=['life10','work10','mates10','house10','album10','map10','card10'];
export const daysApps=screens.map((k,i)=>[k,['Həyat','Növbə','Mesajlar','Evim','Xatirələr','Şəhər turu','Kartım'][i],['heart','briefcase','message-circle','building-2','camera','route','coins'][i],['#9a4031','#255948','#445b93','#72479a','#b85d27','#146564','#354361'][i]]);
export function modeHud(g){
 const badge=document.createElement('button');badge.id='life10';document.querySelector('#hud').append(badge);
 badge.onclick=()=>{g.setToolOff();g.ui.tray(null);g.panels.close();g.panels.show('journey','life10');};
 const power=()=>{if(g.opt.saver){g.world.setQuality('low');g.world.renderer.setPixelRatio(.84);g.world.resize();}};
 g.eco10=power;power();
 let seen='';
 g.pulse10=first=>{
  const s=g.status;
  badge.hidden=!!g.guest;badge.classList.toggle('live',!!s.mode10);
  badge.innerHTML=ic('heart')+(s.mode10?'Günüm':'Həyat');
  const mark=JSON.stringify(s.mail10);
  if(!first&&s.mode10&&s.mail10&&seen!==mark&&!g.guest)g.ui.toast(s.mail10[1],'message-circle','#0c7360',badge.onclick);
  seen=mark;
  if(first&&s.mode10&&!s.pending&&!s.over&&!g.guest&&!g.panels.open)badge.click();
 };
}
export function page10(t,d,day,helpers){
 if(!screens.includes(t))return '';
 const {box,btn,go,actor}=helpers,D=d.days10,m=d.me,v=D?.v;
 const act=(op,k,text,off=false)=>btn('d_'+op,k,text,true,off);
 const start=()=>box('Yeni kirayəçi','Boş evə ayrıca personaj köçür. Hər 7 aktiv oyun gününə 24 ₼ kirayə hesablanır. Əvvəlki personajın pulu saxlanılır.',act('start','new','Aylin · 100 ₼')+act('start','artist','Dəniz · 65 ₼ və 8 ulduz')+btn('build','house','Ev tik'));
 if(!D?.active)return '<div class="poster10"><small>XƏZRİ　 /　 HƏYAT</small><h2>Bir açar, bir çamadan</h2><p>Öz şəhərində yeni bir səhərə oyan.</p></div>'+(m?actor+box(esc(m.name),'Evin, pulun və münasibətlərin saxlanır.',act('start','use','Həyatıma davam et')):'')+(!d.p.starter10?start():'')+box('Öz personajın','Görünüşünü özün seç və şəhərə köç.',btn('panel','sims','Personajlar'));
 const nav='<div class="nav10">'+daysApps.map(([id,n,i])=>btn('screen',id,ic(i)+n,id===t)).join('')+'</div>';
 const person='<div class="poster10"><small>'+esc(m.name)+'　 /　 '+(day+1)+'. GÜN</small><h2>'+Math.floor(m.money)+' ₼　<span>★ '+v.stars+'</span></h2><p>Enerji '+m.energy+'　·　Əhval '+m.fun+'　·　Ünsiyyət '+m.social+'</p></div>';
 const history=()=>v.history.slice(0,16).map(([n,s])=>'<div class="entry10"><small>'+(n+1)+'. gün</small>'+esc(s)+'</div>').join('');
 const once=k=>v.days[k]===day;
 const names=m.contacts;
 let h='';
 if(t==='life10'){
  const q=D.scene;
  h=person+(v.turn&&!v.ending?box('✉　Məktub 17',v.photo==='0'?'Şəkildəki evdən zərf gəldi. Kitab evində səni gözləyirlər.':'Fotoqraf neqativdə gizli bir nömrə gördü. Kitab evinə get.',btn('letter10',0,'İzi sür',true)):'')+(v.result?.[0]===day?box('Dünənki qərarın · +'+v.result[2]+' ₼',esc(v.result[1])):'')+(v.ready<=day?box(q[0],q[1],act('choice',0,q[2])+act('choice',1,q[4])):box('Sabah nə olacaq?',esc(v.history[0]?.[1]||''),go('work10','Növbəyə get')+go('mates10','Mesajlar')))+nav+
  (v.mail.length?box('Gələn xəbər',esc(v.mail[0][1]),go('mates10','Aç')):'')+
  box('Xəzərin yeddi sirri','Şəhərdə gizlənən izləri tap.',btn('panel','secret11','Xəzinə ovu',true))+
  box('Bu gün',once('work')?'İş bitdi. İndi şəhəri gəzə bilərsən.':'Qısa iş seç və şəxsi balansını artır.',go('work10','İşlə')+btn('outside','solo','Küçəyə çıx')+go('house10','Evdə vaxt keçir'))+
  box('Şəhər rejimi','Eyni şəhəri idarə etməyə qayıt. Şəxsi hekayən saxlanır.',act('city',0,'Şəhərə qayıt'))+(!d.p.starter10?start():'');
 }else if(t==='work10'){
  h=box('Bir günlük növbə',once('work')?'Bu gün artıq işlədin. Sabah yenə gəl.':'Gündə bir ödənişli növbə. Uyğun bina və təcrübə qazancı artırır.',go('job7','Daimi iş'))+
    '<div class="work10">'+D.jobs.map((name,i)=>btn('play10',i,'<strong>'+name+'</strong>'+['Sifarişi hazırla','Növbəni düz','Yolu tap','İzləri tutuşdur','Mənfəəti hesabla','Penalti vur'][i]+'<b>'+(25+Math.min(30,3*(v.job[i]+1))+(D.bonus[i]?12:0))+' ₼</b>',false,once('work')||m.age<18)).join('')+'</div>'+nav;
 }else if(t==='mates10'){
  h=box('Gələnlər','<input data-chat10 maxlength="96" placeholder="Mesaj yaz və altdan adam seç"><br>'+v.mail.map(([n,s])=>(n+1)+'. gün · '+esc(s)).join('<br>')||'İlk mesaj sabah gələcək.',(names[v.invite]?act('reply',v.invite,'Dəvəti qəbul et'):'')+go('contacts','Tanışlıq')+go('club','Dost klubu'))+
    box('Məhəllə lentim','<input data-text10 maxlength="96" placeholder="Nə baş verdi?">',act('post',0,'Paylaş',once('post'))+(v.posts?.length?act('comment',v.posts[0][0],'Son yazıya şərh',once('comment')):''))+
    (v.posts||[]).map(([n,a,text,comments])=>box(esc(a)+' · '+(n+1)+'. gün',esc(text)+'<br>'+comments.map(esc).join('<br>'))).join('')+nav+
    Object.entries(names).map(([k,a])=>box(esc(a.name)+' · '+a.score,esc(a.label)+' · '+D.where[k]+(v.bond[k]==='hurt'?' · İncikdir':v.bond[k]?' · Yaxınsınız':''),act('text',k,'Yaz',once('text'+k))+act('call',k,'Zəng')+act('visit',k,'Görüş')+act(v.bond[k]==='hurt'?'sorry':'argue',k,v.bond[k]==='hurt'?'Barış':'Mübahisə')+act('party',k,'Ad günü · 8 ₼',once('party'))+(a.kind==='partner'?act('split',k,'Ayrıl'):'')+(d.actors[k]?act('send',k,'10 ₼ göndər'):''))).join('');
 }else if(t==='house10'){
  h=person+box('Evdə','3D evdə otaqlarını və mebellərini düzəlt.',btn('home',m.id,'Evə gir',true)+btn('play10',6,'Yemək bişir',false,once('cook'))+act('tv',0,'Seriala bax',once('tv'))+act('rest',0,'Dincəl',once('rest')))+box('Ailə','Kimləri dəvət edəcəksən?',go('mates10','Dəvət')+go('contacts','Münasibətlər')+go('legacy','Nəsil'))+nav;
 }else if(t==='card10'){
  h=person+box('Şəxsi kart · '+v.bank+' ₼',v.rent?'Kirayə borcu '+v.arrears+' ₼ · növbəti ödəniş '+Math.max(0,v.rent-day)+' günə':'Nağd və kart arasında köçür.',act('put',0,'Yatır · 20 ₼')+act('take',0,'Çıxar · 20 ₼')+(v.arrears?act('rent',0,'Kirayəni ödə'):'')+go('mates10','Pul göndər'))+box('Günün bileti','Yalnız oyun pulu. Uduş 0–12 ₼.',act('ticket',0,'3 ₼',once('ticket'))+go('ad7','Elanlar'))+nav;
 }else if(t==='album10'){
  h=(v.ending?box('Məktub 17 · '+v.ending,'Fənərlər küçəsinin sirrini açdın.'):'')+box('Ailə ağacı',m.family.map(([n,a,r])=>esc(n)+' · '+a+' · '+esc(r)).join('<br>')||'Ailə əlaqələri burada görünəcək.',go('legacy','Varislər'))+nav+history();
 }else{
  h=box('Fənərlər küçəsi','Çay evindəki şəklin sirrini tap.',btn('outside','baku','Gəz',true)+go('atlas','Rayonlar')+go('garage','Taksi')+go('club','Dostla oyna'))+nav+
    box('Metro',D.stops.length>1?'Stansiya seç. Çıxışdan sonra piyada davam et.':'İki stansiya tələb olunur.',D.stops.length>1?D.stops.map(([id,name])=>btn('metro10',id,esc(name))).join(''):btn('build','metro','Stansiya tik'))+
    d.venues.map(([id,n])=>box(esc(n),'Şəhərdə açıqdır.',btn('inside',id,'İçəri gir')+btn('locate',id,'Xəritədə göstər'))).join('');
 }
 return h;
}
export async function act10(g,d,op,k){
 if(op==='d_start'&&k!=='use'&&!await g.ui.confirm('Yeni sakin','Boş mənzilə yeni sakin köçəcək. Bu başlanğıc hər şəhərdə bir dəfə seçilir.','Köçür','heart'))return;
 if(['d_send','d_split'].includes(op)&&!await g.ui.confirm(op==='d_send'?'Pul köçürməsi':'Ayrılıq',d.me.contacts[k].name+' · '+(op==='d_send'?'10 ₼ göndərilsin?':'Münasibət bitsin?'),'Təsdiq et','heart'))return;
 const ok=await g.act({action:'journey',op,key:String(k),msg:document.querySelector(op==='d_text'?'[data-chat10]':'[data-text10]')?.value,actor:d.me?.id,turn:d.days10?.v.turn,spec:op==='d_start'&&k!=='use'?fresh('f',23):undefined},'click');
 if(ok&&op==='d_city')g.panels.close();
 if(ok&&op==='d_start')g.castRefresh();
}
export function play10(g,d,i){
 const pause=g.speed,day=g.status.day;g.setSpeed(0);
 const scene=document.createElement('div');scene.id='challenge10';document.body.append(scene);
 const rng=n=>Math.floor(Math.random()*n);
 let round=0,closed=false,timer;
 const exit=()=>{if(closed)return;document.removeEventListener('keydown',escape,true);closed=true;cancelAnimationFrame(timer);scene.remove();g.setSpeed(pause);};
 const escape=e=>{e.stopPropagation();if(e.key==='Escape')exit();};
 document.addEventListener('keydown',escape,true);
 const answer=async()=>{
  if(closed)return;
  exit();
  await g.act({action:'journey',actor:d.me.id,op:i===6?'d_cook':'d_work',key:String(i),day},'cash');
 };
 const header=(text,desc)=>{scene.innerHTML='<section><button class="x10" aria-label="Bağla">×</button><small>'+esc(d.days10.jobs[i]||'Mətbəx')+'　 /　 '+(round+1)+' • 3</small><h2>'+text+'</h2><p>'+desc+'</p><div class="choices10"></div><output></output></section>';scene.querySelector('.x10').onclick=exit;};
 const add=(s,fn)=>{const b=document.createElement('button');b.textContent=s;b.onclick=fn;scene.querySelector('.choices10').append(b);return b;};
 const wrong=()=>{scene.querySelector('output').textContent='Bir də yoxla. Tələsmə, vaxt məhdudiyyəti yoxdur.';};
 const next=()=>{if(++round===3)return answer();show();};
 const mix=a=>{for(let n=a.length-1;n>0;n--){const j=rng(n+1);[a[j],a[n]]=[a[n],a[j]];}return a;};
 const show=()=>{
  cancelAnimationFrame(timer);
  if(i===0||i===6){
    const recipe=[['Dönər','Lavaş','Ət','Sumax'],['Çay süfrəsi','Çay','Limon','Mürəbbə'],['Qutab','Xəmir','Göyərti','Yağ']][round];
    header(recipe[0],recipe.slice(1).join(' → '));let step=1;
    mix(recipe.slice(1)).forEach(s=>{const b=add(s,()=>{if(s!==recipe[step])return wrong();b.disabled=true;if(++step===4)next();});});
  }else if(i===1){
    const list=mix([1,2,3,4].map(n=>n+round*5));header('Qəbulu təşkil et','Talonları kiçikdən böyüyə çağır.');let n=1+round*5;
    list.forEach(s=>{const b=add('№ '+s,()=>{if(n!==s)return wrong();b.disabled=true;if(++n===5+round*5)next();});});
  }else if(i===2){
    const target=2+rng(7),costs=mix([target,target+1+rng(5),target+6+rng(6)]);header(['Vağzal','İçərişəhər','Bulvar'][round],'Ümumi vaxtı ən qısa olan marşrutu seç.');
    costs.forEach(x=>{const a=1+rng(x-1);add(a+' + '+(x-a)+' dəq',()=>x===target?next():wrong());});
  }else if(i===3){
    const a=10+rng(70),b=100+rng(700);header('Şahidi dinlə','Nömrə '+a+' ilə başlayır, sonu '+b+'.');
    mix([[a,b],[a+1,b],[a,b+1],[a-1,b]]).forEach(([x,y])=>add(x+'–XZ–'+y,()=>x===a&&y===b?next():wrong()));
  }else if(i===4){
    const a=10+rng(25),b=6+rng(12);header('Xalis qazanc','Alış '+a+' ₼, satış '+(a+b)+' ₼, çatdırılma 2 ₼. Nə qədər qalır?');
    mix([b,b+2,b-2]).forEach(x=>add(x+' ₼',()=>x===b-2?next():wrong()));
  }else{
    header('Küncə vur','Top yaşıl sahəyə çatanda vur.');const track=document.createElement('div');track.className='goal10';track.innerHTML='<i>⚽</i>';scene.querySelector('p').after(track);
    const start=performance.now();let x=0;
    const frame=t=>{x=50+46*Math.sin((t-start)*(.002+round*.0006));track.firstChild.style.left=x+'%';timer=requestAnimationFrame(frame);};frame(start);
    add('Vur',()=>x>=65&&x<=92?next():wrong());
  }
 };show();
}
