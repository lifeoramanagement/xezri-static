import {thumb} from './touch.js';
import {outside,highlights} from './citylife.js';
import { drive,sprint } from './drive.js';
import { $, esc, ic, man, num, bar } from './ui.js';

import {daysApps,page10,act10,play10} from './days10.js';
const apps = [['metrocity','Şəhərim','building-2','#12505a'],['project11','Layihələr','building-2','#126460'],['secret11','Xəzinə ovu','map','#a5601f'],...daysApps,
 ['street8','Küçədə','route','#096857'],['plot8','Taleyim','book-open','#ae5533'],['football8','Futbol','trophy','#167053'],
 ['estate8','Əmlak','building-2','#2e5894'],['auto8','Avto klub','route','#94374d'],['vote8','Seçkilər','star','#654887'],
 ['media8','Studiya','camera','#9b4273'],['invest8','Birja','briefcase','#435877'],
 ['atlas','Səfərlər','map','#13675a'],['garage','Qaraj','route','#be5427'],['firms','Müəssisə','building-2','#255884'],
 ['legacy','Nəsil','heart','#9e4466'],['club','Dost klubu','message-circle','#394794'],['medals','Uğurlar','star','#b9852a'],
 ['bank7','XəzriBank','building-2','#184376'],['job7','İşTap','briefcase','#176751'],['ad7','Elanlar','book-open','#9d4620'],
 ['story','Hekayə','book-open','#bb502c'],['path','Hədəflər','trophy','#967022'],['market','Biznes','briefcase','#136859'],
 ['places','Məkanlar','store','#296e9e'],['person','Həyatım','heart','#a64064'],['contacts','Əlaqələr','message-circle','#327b60'],
 ['jobs','İş və ev','building-2','#565594'],['friends','Dostlar','users','#27617b'],['tour','Gəzinti','map','#b55636'],
 ['gram','XəzriGram','camera','#9e4477'],['paper','Xəbərlər','book-open','#495765'],['diary','Gündəlik','star','#886534']
];
const btn=(op,k,s,accent=false,off=false)=>`<button class="btn sm ${accent?'go':'soft'}" data-j="${op}" data-key="${esc(k)}" ${off?'disabled':''}>${s}</button>`;
const go=(k,s)=>btn('screen',k,s);
const box=(title,desc,foot='')=>`<section class="box jc"><h3>${title}</h3><p>${desc}</p>${foot?'<div class="ja">'+foot+'</div>':''}</section>`;
const hero=(tag,title,body)=>`<section class="jh"><small>${tag}</small><h3>${title}</h3><p>${body}</p></section>`;
const rows=(o,f)=>Object.entries(o).map(([k,v])=>f(k,v)).join('');
const options=(o,sel)=>rows(o,(k,n)=>`<option value="${esc(k)}" ${String(sel)===k?'selected':''}>${esc(n)}</option>`);
export async function journey(){
  const g=this.g;
  if(g.guest){this.shell('Telefon',box('Qonaq rejimi','Telefon öz şəhərində açılır.'));return;}
  const t=this.tab.journey||='main',id=g.state.id,stamp=this.jstamp=(this.jstamp||0)+1;
  const [d,net,fairs]=await Promise.all([g.info('journey'),['friends','club'].includes(t)?g.req('/api/social'):null,t==='friends'?g.req('/api/games/'+id+'/fair'):null]);
  if(this.open!=='journey'||id!==g.state?.id||stamp!==this.jstamp||this.tab.journey!==t)return;
  const {p,me:m,story,places,paths}=d, day=g.status.day, wait=Math.max(0,p.ready-day);
  const F=d.life8,V=p.v8;
  const A=d.atlas,R=p.routes,here=A.towns[R.city];
  const title=apps.find(a=>a[0]===t)?.[1]||'Telefon';
  const back=btn('screen','main',ic('smartphone')+' Telefon');
  const header=`<div class="jtop">${back}<strong>${title}</strong><span>${day+1}. gün</span></div>`;
  const log=p.log.map(([n,s])=>box((n+1)+'. gün',esc(s))).join('')||box('İlk səhifə','Verdiyin qərarlar və qazandıqların burada qalacaq.');
  const action=(k,n)=>btn('screen',k,n,true);
  const actor=m?`<div class="jwho"><select aria-label="Personaj" data-actor>${options(d.actors,m.id)}</select><b>${man(m.money)}</b></div>`:'';
  const need=box('Kiminlə oynayaq?','Əvvəlcə bir personaj yarat və onu şəhərdəki boş evə köçür. Ev yoxdursa, tikintidən başla.',btn('panel','sims','Personajlar',true)+btn('build','house','Ev tik'));
  let h=page10(t,d,day,{box,btn,go,actor});
  if(h){}else if(t==='main'){
    h=hero('XƏZRİ &nbsp; / &nbsp; '+(day+1)+'. GÜN',esc(g.state.name),esc(paths[p.path][0])+' &nbsp; · &nbsp; '+(m?esc(m.name):'Şəhər həyatı'));
    h+=`<div class="japps">${apps.map(([k,n,i,c])=>`<button data-j="screen" data-key="${k}"><span style="background:${c}">${ic(i)}</span>${n}</button>`).join('')}</div>`;
    h+=wait?box('Növbəti hekayəyə '+wait+' gün',esc(p.log[0]?.[1]||''),go('diary','Gündəliyə bax')):box(esc(story[0]),esc(story[1]),action('story','Seçimini et'));
    if(p.stock)h+=box(esc(p.stock.name),`Satışa ${p.stock.day-day} gün qalır.`,go('market','Sifarişim'));
  }else if(t==='street8'){
    h=hero('KÜÇƏ HƏYATI',m?esc(m.name):'Qonaq gəzintisi','Telefonda dairəni sürüşdür və ya avtomatik gedişi aç. Ekranı sürüşdürərək dön. Klaviaturada WASD istifadə et.')+
      box('Bakı · Fənərlər küçəsi','Bir foto, iki sonluq. Dükanların lövhələrini izlə. Hesab tələb olunmur.',btn('outside','baku','Küçəyə çıx',true))+
      box('Evdən çıx','Yaxın binalara daxil ol, maşına min və ya işə get. '+(m?'':'Şəxsi xidmətlər üçün əvvəlcə sakin yarat.'),btn('outside','solo','Şəhərdə gəz',true)+go('garage','Qaraj'))+
      box('Ortaq Bakı meydanı','Digər oyunçuları gör, salamlaş və birlikdə gəz. Hesab tələb olunur.',btn('outside','online','Meydana qoşul',true)+go('club','Dostlar'))+
      (m?actor+box('Bu gün',m.work?'İş yerinə yaxınlaş və növbəni tamamla.':'İşTap vasitəsilə iş seç.',go('job7','İşTap')+btn('home',m.id,'Evə gir')):need);
  }else if(t==='plot8'){
    const q=F.event;
    h=hero('HƏYAT HEKAYƏLƏRİ','Fəsil '+(V.turn+1),R.rep+' nüfuz · '+man(p.wallet))+
      (V.next>day?box('Növbəti hadisə · '+(V.next-day)+' gün',esc(p.log[0]?.[1]),go('street8','Küçəyə çıx')+go('diary','Gündəlik')):
      box(q[1],q[2],btn('v_story',0,q[3],true)+btn('v_story',1,q[4])))+
      box('Övladların maraqları',rows(V.dreams,(k,n)=>d.actors[k]?esc(d.actors[k])+' · '+n+' · '+(V.lessons?.[k]||0)+'/3 '+btn('v_mentor',k,'Dərs · 12 ₼',false,V.lessons?.[k]===3||V.days['mentor'+k]===day)+'<br>':'')||'Ailədə böyüyən övladların maraqları burada görünür.',go('legacy','Nəsil'));
  }else if(t==='estate8'){
    h=hero('ƏMLAK BAZARI',man(p.wallet),F.owned.length+' mənzil · qiymətlər hər 7 gündə dəyişir')+
      box('Mərtəbə seç','Yaxın parklar və torpaq dəyəri qiymətə təsir edir. Bina sökülsə, mənzil itirilir.',btn('build','apartment','Bina tik')+go('bank7','Bank'))+
      F.owned.map(q=>box(esc(q.name)+' №'+q.bid+' · '+q.floor+'-ci mərtəbə','Təmir '+q.reno+'/2 · '+(q.due?'Növbəti kirayə '+(q.due-day)+' gün sonra':'Aylıq '+man(q.rent+q.reno*3)),
        btn('v_fix',q.id,'Təmir 29 ₼',false,q.reno>=2)+btn('v_lease',q.id,'Kirayə ver',true,!!q.due)+btn('v_sell',q.id,'Sat '+man(q.sale),false,q.bought===day))).join('')+
      F.offers.map(q=>box(esc(q.name)+' №'+q.bid+' · '+q.floor+'-ci mərtəbə',(q.price>q.ask?'Endirim · ':'')+q.view+' yaxın park · aylıq '+man(q.rent),
        btn('v_buy',q.id,'Al '+man(q.ask),true)+btn('locate',q.bid,'Xəritə'))).join('');
  }else if(t==='auto8'){
    h=hero('AVTO KLUB',V.plate?esc(V.plate):'Şəxsi qaraj',man(p.wallet)+' · '+V.collection.length+'/3 kolleksiya')+
      box('Sürüş və yükdaşıma','Sığorta aktiv olanda yol kənarına çırpılma cəriməsi tutulmur.',btn('drive','free','Sür',true)+go('garage','Servis')+(V.license?btn('drive','cargo','Yük daşı'):''))+
      (V.license?box('Sürücülük vəsiqəsi','Yük sifarişləri açıqdır.'):box('Vəsiqə sınağı','Qırmızı işıqda nə edərsən?',btn('v_exam',0,'Keç')+btn('v_exam',1,'Dayan')+btn('v_exam',2,'Sürətlən')))+
      box('Görünüş','<input data-name maxlength="9" placeholder="10-AB-123">',btn('v_plate',0,'Nömrə · 9 ₼')+btn('v_rims',1-V.rims,'Disklər · 8 ₼')+btn('v_wash',0,'Yuma · 3 ₼',false,V.clean>day))+
      box('Boya','Rəngi seç · 8 ₼',['Narıncı','Mavi','Yaşıl','Qırmızı','Ağ'].map((n,i)=>btn('v_paint',i,n,i===V.paint,i===V.paint)).join(''))+
      box('Sığorta',V.insurance>day?(V.insurance-day)+' gün qalıb':'30 günlük zədə təminatı',btn('v_policy',0,'Sığortala · 12 ₼',true,V.insurance>day))+
      box('Kolleksiya','Aldığın avtomobili sərbəst sür.',F.cars.map((n,i)=>V.collection.includes(i)?btn('collectionDrive',i,n+' · Sür',true):btn('v_collect',i,n+' '+man(65+i*45))).join(''));
  }else if(t==='media8'){
    h=hero('YARADICI STUDİYA',V.fans.reduce((a,b)=>a+b,0)+' izləyici',man(p.wallet)+' · hər kanala gündə bir paylaşım')+
      box('Yeni buraxılış','<input data-name placeholder="Paylaşımın adı" maxlength="24">',F.channels.map((n,i)=>btn('v_publish',i,n+' · '+V.fans[i],true,V.days['post'+i]===day)).join(''))+
      box('Reklam müqaviləsi','75 izləyici tələb olunur.',btn('v_ad',0,'Reklam · +32 ₼',false,V.days.ad===day)+go('gram','Lent'))+
      box('Buraxılışlar',V.posts.map(esc).join('<br>')||'İlk paylaşımını et.');
  }else if(t==='invest8'){
    h=hero('XƏZRİINVEST',man(p.wallet),'Oyun birjası · hər 3 gündə yeni qiymətlər')+F.stocks.map((n,i)=>box(n,'Səhm '+man(F.prices[i])+' · Portfel '+V.shares[i]+' ədəd',btn('v_stock',i,'Al',true)+btn('v_cash',i,'Sat',false,!V.shares[i]))).join('');
  }else if(t==='vote8'){
    h=hero('SEÇKİ QƏRARGAHI',V.term?'Mandat · '+(V.term-day)+' gün':V.plan<0?'Namizəd ol':'Kampaniya',esc(V.result||'Bir vəd seç. Şəhər idarəetmən qorunur.'))+
      (V.plan<0?box('Seçki vədi','Qalib gəlsən, 30 günə uyğun göstəricini artır. Mükafat 250 ₼.',F.plans.map((n,i)=>btn('v_plan',i,n,true)).join('')):
      box(F.plans[V.plan],['Mənzil','Park','İş yeri'][V.plan]+' · '+V.base+' → '+F.stats[V.plan],btn('build',['house','park','shop'][V.plan],'Tikinti'))+
      (V.term?box('Nazir təyinatı','Mandat müddətində bir proqram seç.', ['Tikinti −5%','Turizm +12%','Təhsil +10%'].map((n,i)=>btn('v_minister',i,n,V.minister===i,V.minister>=0)).join('')):
      box('Rəqib · '+F.rival+' xal','Kampaniya +'+V.poll+' · xoşbəxtlik və nüfuz səsə təsir edir.',btn('v_campaign',0,'Çıxış · 10 ₼',false,V.poll>=24||V.days.speech===day)+btn('v_elect',0,V.vote>day?'Səsverməyə '+(V.vote-day)+' gün':'Səsvermə',true,V.vote>day))));
  }else if(t==='football8'){
    const colors=['#159472','#2359aa','#bf3e27','#733c97'];
    h=hero('KLUB   /   '+man(p.wallet),esc(V.club),'Güc +'+F.power+' · '+V.cups+' kubok · '+(V.streak||0)+'/3 qələbə')+
      box('Kubok oyunu',V.last?esc(V.club)+' '+V.last[0]+' – '+V.last[1]+' '+esc(V.last[2]):'Üç ardıcıl qələbə ilə kuboku qazan.',
        ['Hücum','Balans','Müdafiə'].map((n,i)=>btn('v_match',i,n,true,V.days.cup===day)).join('')+(V.last?btn('highlights','','3D icmal'):''))+
      box('Akademiya · '+V.school+'/4','Stadion tikiləndə mövcud liqada da çıxış edirsən.',btn('v_school',0,'Məşq 40 ₼',false,V.school>=4)+btn('build','stadium','Stadion'))+
      box('Sponsor',V.sponsor>day?'Hər həftə +18 ₼':'Güc +4 tələb olunur.',btn('v_sponsor',0,'28 günlük müqavilə',true,F.power<4||V.sponsor>day))+
      box('Klubun adı və forması','<input data-name maxlength="24" placeholder="Klubun adı" value="'+esc(V.club)+'">',colors.map((c,i)=>btn('v_name',i,'<span style="color:'+c+'">⬤</span> '+['Yaşıl','Mavi','Qırmızı','Bənövşəyi'][i])).join(''))+
      box('Transferlər',V.team.map(a=>a[0]+' +'+a[1]).join(' · ')||'Altı oyunçun ola bilər.',F.names.map((n,i)=>btn('v_talent',i,n+' '+man(22+i*5),false,V.team.some(t=>t[0]===n)||V.team.length>=6)).join(''));
  }else if(t==='atlas'){
    const sel=this.dest7??(R.city+1)%7,city=A.towns[sel],b=A.contracts;
    h=hero('SƏFƏR DƏFTƏRİ   /   '+R.visited.length+' · 7',here[0]+' · '+here[1],here[2]+'   •   '+man(p.wallet))+
    '<div class="map7"><svg viewBox="0 0 320 200" preserveAspectRatio="none"><path d="M-10 0H320V77Q267 79 260 113T216 203H0Z" fill="#c1dbc3"/><path d="M-5 42L56 84L102 48L154 58L211 32L272 96L208 174L93 130L56 84M154 58L93 130M272 96L154 58" fill="none" stroke="#fff9df" stroke-width="3"/><path d="M8 27L54 9L103 27L158 12M52 148L109 166L165 188" fill="none" stroke="#80bc9a" stroke-width="13" opacity=".48"/></svg>'+
    A.towns.map(([n,,,,x,y],i)=>'<button class="'+(i===R.city?'here':i===sel?'there':'')+'" style="left:'+x+'%;top:'+y+'%" data-j="pin" data-key="'+i+'">'+(R.visited.includes(i)?'✓ ':'')+n+'</button>').join('')+'</div>'+
    box(city[0]+' · '+city[1],city[2]+' · Sxematik xəritə',sel===R.city?btn('explore','','3D küçələri gəz',true):A.modes.map(([n,c],j)=>btn('r_travel',sel+'|'+j,n+' '+c+' ₼',j===1)).join(''))+
    (sel===R.city?'':box('Hazırda '+here[0], 'Səfər dərhal baş tutur. Nəqliyyat növü sifarişin çatdırılma vaxtına təsir edir.',btn('explore','','3D gəzinti',true)))+
    (R.trip?box(R.trip.name,man(R.trip.pay)+' · '+(R.trip.end-day)+' gün qalıb',go('firms','Müəssisələr')):
    box(b.name,here[0]+' → '+A.towns[b.to][0]+' · '+b.item+'<br>'+man(b.pay)+' · '+(b.days+A.modes[R.mode][2])+' gün. Ortaqla iş bir gün uzanır, gəlir 24 ₼ artır.',btn('r_express',b.id,'Qəbul et',true)+btn('r_partner',b.id,'Ortaqla · 12 ₼')+btn('r_skip',b.id,'Başqa sifariş')));
  }else if(t==='garage'){
    const car={sedan:'Sedan',suv:'SUV',rental:'İcarə'}[R.car];
    h=hero('QARAJ   /   '+man(p.wallet),car+' · '+R.rides+' səfər','Yanacaq '+R.fuel+'%   •   Aşınma '+R.wear+'%   •   Tuning '+R.tune+'/3')+
    box('Sükan arxasına keç','Telefonda dairə ilə sür və ya qaz və əyləc düymələrini saxla. Klaviaturada WASD istifadə et. Sarı dairələri keç. Esc ilə çıx.'+(A.path.length?'':' Əvvəlcə daha uzun yol çək.'),btn('drive','free','Sərbəst',true)+btn('drive','taxi','Taksi')+btn('drive','race','Yarış'))+
    box('Növbəti marşrut',Math.max(0,A.path.length-1)*10+' m · Taksi 31 ₼ · Sürət həddi 50 km/saat · Radar 12 ₼<br>Yarış hədəfi '+((A.path.length+3)*.95).toFixed(1)+' s · '+R.wins+' qələbə<br>Sifarişə 5% yanacaq və 4% aşınma. İcarə 5 ₼. Sərbəst sürüş pulsuzdur.')+
    box('Servis',esc(p.log[0]?.[1]||'Tuning sürəti artırır.'),btn('r_garage','fuel','Yanacaq 9 ₼',false,R.fuel>=100)+btn('r_garage','fix','Təmir 14 ₼',false,!R.wear)+btn('r_garage','tune','Tuning 55 ₼',false,R.tune>=3))+
    (m?.car?box('Şəxsi maşının',esc(m.name)+' · '+esc(m.car.model),btn('personalCar','','Öz maşınımla sür',true)):'')+
    box('Avtomobil bazarı','Qarajdakı maşını pulsuz dəyişə bilərsən.', ['sedan','suv'].map((v,i)=>btn('r_garage',v,(i?'SUV':'Sedan')+(R.garage.includes(v)?' seç':i?' 340 ₼':' 150 ₼'),false,v===R.car)).join('')+(R.car!=='rental'?btn('r_garage','sell','Sat · '+(R.car==='suv'?210:90)+' ₼'):''));
  }else if(t==='firms'){
    h=hero('MÜƏSSİSƏLƏR   /   '+here[0],man(p.wallet),Object.keys(R.firms).length+' müəssisə · '+R.rep+' nüfuz')+
      box('Yerli satış və ixrac','Qiymət hər 4 gündən bir dəyişir. Tərəfdaş bölgəyə səfər ixracı açır. Bir məhsul 16 ₼-ə başa gəlir.',go('atlas','Bölgələr')+go('market','Biznes'))+
      A.firms.map(([n,item,city,price],i)=>{
        const f=R.firms[i],make=f?16*(1+f.level):0;
        return box(n+(f?' · '+f.level+'★':''),item+' · '+man(price)+' · '+A.towns[city][0]+(f?'<br>Anbar '+f.stock+' · Satış '+f.sales+(f.ready?' · '+(f.ready-day)+' gün qalıb':''):''),
          !f?btn('r_open',i,'Aç · '+man(45+7*i),true):
          btn('r_make',i,'Hazırla '+man(make),true,!!f.ready||f.stock>=20)+btn('r_sell',i,'Sat '+man(f.stock*price),false,!f.stock)+btn('r_export',i,'İxrac '+man(f.stock*Math.max(44,price)),false,!f.stock||!R.visited.includes(city))+btn('r_grow',i,'Böyüt '+man(f.level*85),false,f.level>=5));
      }).join('');
  }else if(t==='legacy'){
    h=hero('NƏSİL   /   '+R.heirs+' ötürmə',m?esc(m.name):'Ailə və dostlar',R.rep+' nüfuz · '+R.stars.length+' nişan')+
    (m?actor+box('Ailə mirası','Borcu çıxandan sonra pul və uyğun mülk yetkin övlada keçir. Hər personaj bunu bir dəfə edə bilər.',rows(d.heirs,(k,n)=>btn('r_heir',k,esc(n),true,!!m.passed))||go('person','Ailəm')):need)+
    (m?rows(m.contacts,(k,v)=>{
      const mem=R.memory[m.id+':'+k];
      return box(esc(v.name)+' · '+A.traits[mem?.trait??((+k+d.atlas.seed)%4)],'Etibar '+(mem?.trust||0)+'/10 · '+esc(mem?.reply||v.label),
        btn('r_talk',k,'Söhbət')+btn('r_help',k,'Kömək')+btn('r_invite',k,'Qonaqlıq 12 ₼')+btn('r_invest',k,'Ortaq ol 40 ₼',true,!mem?.trust||!!mem?.due));
    }):'');
  }else if(t==='bank7'){
    h=!m?need:actor+hero('XƏZRİBANK   /   ŞƏXSİ KART',man(m.money),esc(m.name)+' · Biznes hesabı '+man(p.wallet))+
      box('Hesablarım','Şəxsi və biznes balansı arasında köçür.',btn('r_cashin','0','Biznesə 50 ₼')+btn('r_cashout','0','Karta 50 ₼'))+
      box('Şəhərdaxili köçürmə','Digər personajına 25 ₼ göndər.',rows(d.actors,(k,n)=>+k===m.id?'':btn('r_transfer',k,esc(n)))||go('person','Ailə'))+
      box('Bank filialı','Əmanət, kredit və mənzil imkanları.',go('jobs','İş və ev')+go('ad7','Elanlar'));
  }else if(t==='job7'){
    h=!m?need:actor+hero('İŞTAP   /   SINAQ',Object.keys(m.jobs).length+' vakansiya',esc(m.answer||'Hər gün bir sınaq. Düzgün cavab 25 ₼ qazandırır.'))+
      rows(m.jobs,(k,[n,l])=>{
        const q=(+k+day)%3;
        const question=['Qonaq narazıdır. İlk addımın nədir?','Anbar sayında fərq var. Nə edirsən?','İş gecikir. Komanda ilə necə davranırsan?'][q];
        const opts=[['Problemi dinlə','Zəngi bitir','Mübahisə et'],['Sayımı sil','Qalıqları yoxla','Gözlə'],['Xəbər vermə','İşi dayandır','Planı bölüş']][q];
        return box(esc(n),question,opts.map((s,i)=>btn('r_interview',k+'|'+i,s,false,m.interview===day)).join('')+btn('job',k,'İşə başla',true));
      })+box('Vakansiya axtar','Yeni şəhər obyektləri daha çox iş yeri açır.',go('jobs','İş və ev'));
  }else if(t==='ad7'){
    h=hero('YERLİ ELANLAR','Ev və avtomobil','Mənzil payları, kirayə gəliri və qaraj')+
      (m?actor+(m.property?box('Mənzil payı · №'+m.property,'Borc '+man(m.mortgage||0)+(m.lease?' · Ödənişə '+Math.max(0,m.lease-day)+' gün':' · Aylıq gəlir 66 ₼-dən başlayır.'),
      btn(m.lease?'r_reclaim':'r_lease',m.property,m.lease?'Kirayəni dayandır':'Kirayəyə ver',true)+btn('r_sellhome',m.property,'Payı sat')):box('Mənzil axtar',Object.keys(d.homes).length+' uyğun bina · İlkin ödəniş 300 ₼',go('jobs','Mənzillər'))):need)+
      box('Avtomobillər','Sedan və SUV al və ya öz maşınını sat.',go('garage','Qaraj'));
  }else if(t==='medals'){
    h=hero('UĞURLAR   /   '+R.stars.length+' · 6','Sənin yolun','Hər nişan biznes hesabına 150 ₼ gətirir.')+
    ['Yeddi bölgə','Sükan ustası','15 məhsul sat','Nüfuz qazan','Dörd müəssisə','Yeni nəsil'].map((n,i)=>{
      const max=[7,5,15,30,4,1][i],v=A.goals[i];
      return box(n,v+' / '+max+bar(Math.min(100,100*v/max),'#168774'),R.stars.includes(i)?'✓ Alındı':v>=max?btn('r_medal',i,'150 ₼ al',true):go(['atlas','garage','firms','atlas','firms','legacy'][i],'Davam et'));
    }).join('');
  }else if(t==='club'){
    const friends=net.friends||[];
    h=hero('DOST KLUBU','Birgə emalatxana','Dostunla növbə ilə hazırla və sat. Hər 2 növbə bir sifarişi tamamlayır.')+
       box('Söhbətlər','Mesajları yalnız seçdiyin dost görür.',friends.map(f=>btn('room',f.name,esc(f.name),this.room7===f.name)).join('')||go('friends','Dost əlavə et'));
    if(friends.some(f=>f.name===this.room7))h+='<section class="box" id="club7"><h3></h3><div class="messages7"></div><form class="search"><input maxlength="200" placeholder="Mesaj yaz" required><button class="btn go">Göndər</button></form><button class="btn soft" data-shift></button><button class="btn go" data-j="sprint">Bakı · 200 m yarış</button><div class="ja"><button class="btn sm go" data-j="ride10" data-key="drive">Dostumu apar</button><button class="btn sm soft" data-j="ride10" data-key="join">Maşına min</button></div><div class="cards10"></div></section>';
  }else if(t==='story'){
    h=wait?hero('NƏTİCƏ','Növbəti hadisəyə '+wait+' gün','Bu vaxt şəhəri gəzə və ya öz biznesini idarə edə bilərsən.')+log.split('</section>').slice(0,3).join('</section>')+'</section>':
      hero('ŞƏHƏR HEKAYƏLƏRİ &nbsp; / &nbsp; '+String(p.turn+1).padStart(2,'0'),esc(story[0]),esc(story[1]))+
      story.slice(2).map(([name,desc,,,cost],j)=>box(esc(name),esc(desc)+' · 30 gün',btn('story',j,cost?man(cost)+' ödə':'Pulsuz seç',true))).join('')+
      box('Qərar sənindir','Seçimi sonraya saxlaya bilərsən. Gözləməyə görə cərimə yoxdur.',go('main','Sonra qərar verəcəyəm'));
  }else if(t==='path'){
    h=hero('OYUN TƏRZİ',paths[p.path][0],'İstənilən vaxt dəyiş. Şəhər və irəliləyiş qalır.');
    h+=box('Hadisələrin tezliyi','Sakit rejimdə əlavə hekayə 14 gündən, normalda 7, sürətlidə 3 gündən bir açılır. Şəhər hadisələrinin tezliyi də dəyişir.',rows({calm:'Sakit',normal:'Normal',active:'Sürətli'},(k,n)=>btn('tempo',k,n,k===(p.tempo||'normal'))));
    if(d.goals.length)h+=box('Şəhər qrantı · 5 000 ₼',d.goals.map(([a,n,v])=>`<span class="jg">${a} · ${num(n)} / ${num(v)}</span>${bar(Math.min(100,n/v*100),'#24977a')}`).join(''),p.claimed.includes(p.path)?'Qrant alındı':btn('claim',p.path,'Qrantı al',true,!d.goals.every(([,n,v])=>n>=v)));
    h+=rows(paths,(k,[n,a])=>box(n,a,k===p.path?'✓ Aktivdir':btn('path',k,'Seç')));
  }else if(t==='market'){
    h=hero(esc(p.brand||'MƏHƏLLƏ BİZNESİ'),man(p.wallet),`${p.team} işçi · ${p.branches} filial · ${p.sales} satış`);
    if(p.stock)h+=box(esc(p.stock.name)+' · '+man(p.stock.cost),'Partiya satışdadır. Nəticəyə '+(p.stock.day-day)+' oyun günü qalıb.',go('diary','Əvvəlki satışlar'));
    else{
      h+=box('Qiymət strategiyası','Bazar hər 5 gündən bir dəyişir. Hesabın təxminən 55%-i ilə bir partiya alırsan. Rəqibin güclü olduğu məhsula baha qiymət qoysan, zərər edə bilərsən.',rows({low:'Ucuz · 2 gün',normal:'Orta · 4 gün',high:'Baha · 6 gün'},(k,n)=>btn('price',k,n,p.price===k)));
      h+=rows(d.market,(k,v)=>box(v.name,(v.hot?'Yüksək tələb':k===d.rival?'Güclü rəqib':'Sabit tələb')+(v.local?' · Yerli istehsal +16%':''),btn('order',k,'Al və sat · '+man(Math.min(p.wallet,Math.max(v.cost,Math.floor(p.wallet*.55)))),true,p.wallet<v.cost)+(v.local?'':btn('build',v.building,'İstehsal qur'))));
      h+=box('Komanda və reklam','İşçi satışa 6% əlavə edir və partiyaya 7 ₼ alır. Filial +13%, birdəfəlik reklam +19%. Hər filial üçün açıq ticarət binası lazımdır.',btn('hire','','İşçi · '+man(90+p.team*50),false,p.team>=5)+btn('branch','','Filial · '+man(400*(p.branches+1)),false,p.branches>=5)+btn('ad','',p.ad?'Reklam aktivdir':'Reklam · 24 ₼',false,p.ad));
      h+=box('Brendin',`<input data-name maxlength="22" value="${esc(p.brand)}" placeholder="Biznesin adı">`,btn('brand','','Saxla')+btn('gig','','Çatdırılma et · +35 ₼',false,p.days.gig===day));
    }
    h+=box('Şəxsi mağaza','Personajına mağaza almaq üçün xəritədə ticarət binasına toxun. Brendin hesabı şəhərdən və personajdan ayrıdır.');
  }else if(t==='places'){
    h=actor+hero('ŞƏHƏR BƏLƏDÇİSİ',p.visits.length+' / '+Object.keys(places).length+' məkan','Açıq məkana daxil ol və ya personajınla xidmət seç. Eyni xidmətdən gündə bir dəfə istifadə edə bilərsən.');
    if(m)h+=box('Evə çatdırılma','Ərzaq sifarişi enerjini 20 artırır.',btn('delivery','','Sifariş et · 18 ₼'));
    for(const open of [true,false])h+=rows(places,(k,v)=>{
      if(Boolean(v.id)!==open)return '';
      const enter=['park','boulevard'].includes(k)?'':btn('inside',v.id,'İçəri gir');
      return box((p.visits.includes(k)?'✓ ':'')+esc(v.name),esc(v.action)+(v.price?' · '+man(v.price):' · Pulsuz'),v.id?btn('locate',v.id,ic('crosshair')+' Bax')+enter+(m?btn('taxi',v.id,'Taksi · 6 ₼'):'')+(m?btn('visit',k,v.used?'Sabah':v.action,true,v.used):go('person','Personaj seç')):btn('build',k,'Tik · '+man(v.cost)));
    });
  }else if(t==='person'){
    h=m?actor+hero('ŞƏXSİ HƏYAT',esc(m.name),m.age+' yaş · '+man(m.money))+box('Bu gün',rows({energy:'Enerji',fun:'Əyləncə',social:'Ünsiyyət',health:'Sağlamlıq'},(k,n)=>`<span class="jg">${n} · ${m[k]}%</span>${bar(m[k],'#1b9079')}`),btn('citizen',m.id,'Profil',true)+btn('home',m.id,'Evə gir')+go('places','Şəhərə çıx'))+
      box('Ailəm',m.family.map(([n,age,r])=>esc(n)+' · '+age+' yaş · '+esc(r)).join('<br>')||'Ailə bağların burada görünəcək.',go('contacts','Əlaqələr')+btn('panel','sims','Personajlar'))+
      box('Xatirələr',m.log.map(v=>esc(v.t)).join('<br>')):need;
  }else if(t==='contacts'){
    h=m?actor+box('Dostlar və tanışlıq','Yazışma +7, zəng +10, görüş +16 yaxınlıq verir. Hər sakinlə gündə bir dəfə ünsiyyət qura bilərsən.')+rows(m.contacts,(k,v)=>{
      const love=['partner','spouse'].includes(v.kind);
      return box(esc(v.name),esc(v.label)+' · '+v.score,btn('chat',k,'Yaz')+btn('call',k,'Zəng')+btn('meet',k,'Görüş · 8 ₼')+(v.date?btn('date',k,'Tanış ol · 25+',true,v.score<25):'')+(v.kind==='partner'?(m.engaged===+k?btn('wed',k,'Toy · 180 ₼',true):btn('engage',k,'Nişan · 70+',true,v.score<70)):'')+(love?btn('split',k,'Ayrıl'):''));
    }):need;
  }else if(t==='jobs'){
    h=m?actor+box('Vakansiyalar','İşə başlamaq indiki işini və ya təhsilini dayandırır.')+(rows(m.jobs,(k,[n,l])=>box(esc(n),'İxtisas pilləsi '+(l+1),btn('job',k,'İşə başla',true)))||box('Boş yer yoxdur','Yeni obyektlər tik və ya məktəbə get.',go('places','Məkanlar')))+
      box('Şəxsi bank',m.saving?'Əmanətə '+(m.saving-day)+' gün qalıb.':'100 ₼ yerləşdir, 30 gün sonra 110 ₼ al.',places.bankhall.id?btn('visit','bankhall','Əmanət aç',true,!!m.saving):btn('build','bankhall','Bank tik'))+
      (m.property?box('Mənzil payı','Qalan borc '+man(m.mortgage),btn('locate',m.property,'Xəritədə')):box('Mənzil elanları','İlkin ödəniş 300 ₼, borc 1 800 ₼, ayda 75 ₼. Mənzil payı yaşayış ünvanını dəyişmir. Bank filialı tələb olunur.')+rows(d.homes,(k,[n,x,z])=>box(esc(n),x+', '+z,btn('locate',k,'Bax')+btn('mortgage',k,'Pay al')))):need;
  }else if(t==='tour'){
    h=hero('KÜÇƏ SƏVİYYƏSİ','Şəhəri kəşf et','Oxlarla və ya WASD ilə gəz, sağa və sola dön. Kameranı istədiyin vaxt yuxarı qaldır.')+
      box('İz axtarışı · '+(p.album||[]).length+' tapıntı',d.clue?esc(d.clue):'Bu şəhərdə bütün ipuclarını tapdın. Yeni binalar tikərək siyahını genişləndir.',d.clue?btn('hunt','','Xəritədə tap · +350 ₼',true):'')+
      box('Küçə gəzintisi','Mərkəzdəki yol nöqtəsindən başla və ya məkan seç.',btn('walk','','Gəzintiyə başla',true)+btn('photo','','Foto çək'))+
      box('Küçəyə ad ver',`<select data-road>${d.roads.map(n=>`<option value="${n}">${esc(p.streets?.[n]||'Yol')} · ${n%64}, ${Math.floor(n/64)}</option>`).join('')}</select><input data-name maxlength="28" placeholder="Küçənin adı">`,btn('road','','Xəritədə bax')+btn('street','','Saxla'))+
      d.venues.map(([i,n])=>box(esc(n),'',btn('locate',i,'Fasad')+btn('inside',i,'İçəri gir'))).join('');
  }else if(t==='friends'){
    const goods={tea:'Çay',bread:'Çörək',silk:'İpək',wedding:'Toy'};
    const deal=(op,i,wed=false)=>rows(goods,(key,n)=>wed===(key==='wedding')?btn(op,i+'|'+key,n):'');
    h=hero('ŞƏHƏRLƏRARASI','Dostların şəhərləri','Qonaq get, hədiyyə apar, yarmarka təşkil et və ya şəhərləri müqayisə et.')+
      box('Birgə yarmarka','Hər şəhər bir məhsul seçir. Fərqli məhsullar hər şəhərə 2 400 ₼, eyni məhsullar 1 200 ₼ gətirir. Təklif 7 real gün açıq qalır.')+
      fairs.items.map(q=>box(esc(q.a===id?q.guest:q.host)+' · '+goods[q.goods],({pending:'Cavab gözlənilir',declined:'İmtina edildi',mix:'Birgə satış · +2 400 ₼',same:'Birgə satış · +1 200 ₼',party:'Toy məclisi · +500 ₼'})[q.state],q.b===id&&q.state==='pending'?deal('answer',q.id,q.goods==='wedding')+btn('answer',q.id+'|no','İmtina'):'' )).join('')+
      (net.friends||[]).map(f=>f.cities.map(v=>box(esc(v.name),esc(f.name)+' · '+v.population+' sakin · '+v.likes+' bəyənmə',btn('guest',v.id,'Səfər et',true)+deal('fair',v.id)+(p.festival>day?deal('fair',v.id,true):'')+btn('match',f.name,'Futbol'))).join('')).join('')+
      box('Dostlar menyusu','Hesab, dost əlavə etmək, ticarət, ortaq körpü və dəvətlər üçün əsas menyuya keç.',btn('friends','','Dostlar menyusu'))+
      (net.board||[]).slice(0,8).map((v,i)=>box((i+1)+'. '+esc(v.name),v.likes+' bəyənmə · '+v.population+' sakin')).join('');
  }else h=log;
  this.shell(t==='main'?'Şəhər telefonu':'XƏZRİ',`<div class="journey">${t!=='main'?header:''}${h}</div>`);
  const room=$('#club7',this.el);
  if(room){
    const name=this.room7,feed=$('.messages7',room),shift=$('[data-shift]',room),form=$('form',room),input=$('input',form);
    let round=0,seq=0;
    const refresh=async body=>{
      const token=++seq;
      try{
        const q=await g.req('/api/club?name='+encodeURIComponent(name),body?{body:{name,...body}}:{});
        if(!room.isConnected||token!==seq)return;
        round=q.round;
        const cards=$('.cards10',room),a=q.cards,z=q.market;
        const item=z.offer==='car'?'Avtomobil · 40 xal':'Mənzil · 65 xal';
        const meal=q.table10;
        const trades=box('Birgə süfrə',meal?(meal[0]?'Dostunu gözləyirsən · ':'Dostun sifariş verdi · ')+meal[1]:'İkiniz də yemək seçin. Sifariş 5 dəqiqə açıq qalır.',meal?.[0]?'':['Qutab','Plov','Çay'].map(n=>'<button class="btn sm soft" data-dish="'+n+'">'+n+'</button>').join(''))+box('Klub kolleksiyası · '+a.cash+' xal','Avtomobil kartı '+a.car+' · Mənzil kartı '+a.flat+'. Elanın bütün dostlarına görünür. Kartlar ayrıca kolleksiyadır.',
          '<button class="btn sm soft" data-offer="car">Avtomobil sat</button><button class="btn sm soft" data-offer="flat">Mənzil sat</button>'+
          (a.offer?'<button class="btn sm soft" data-offer="">Elanı sil</button>':'')+(z.offer?'<button class="btn sm go" data-buy>'+item+' · Al</button>':''));
        if(cards.innerHTML!==trades)cards.innerHTML=trades;
        cards.onclick=e=>{
          const el=e.target.closest('button');if(!el)return;
          if(el.dataset.dish)return refresh({op:'meal10',dish:el.dataset.dish});
          refresh(el.hasAttribute('data-buy')?{op:'buy10',item:z.offer,revision:z.revision}:{op:'offer10',item:el.dataset.offer});
        };
        $('h3',room).textContent=name+' · '+Math.floor(round/2)+' sifariş';
        const text=q.messages.map(([mine,s])=>'<p class="'+(mine?'mine':'')+'">'+esc(s)+'</p>').join('');
        if(feed.innerHTML!==text){feed.innerHTML=text;feed.scrollTop=feed.scrollHeight;}
        shift.disabled=!q.mine;shift.textContent=q.mine?(round%2?'Sifarişi sat':'Məhsul hazırla'):'Dostunun növbəsidir';
        if(body?.op==='write')input.value='';
      }catch(e){if(room.isConnected)g.ui.error(e);}
    };
    form.onsubmit=e=>{e.preventDefault();refresh({op:'write',msg:input.value});};
    shift.onclick=()=>refresh({op:'shift',round});
    const poll=async()=>{if(!room.isConnected||this.open!=='journey'||this.tab.journey!=='club')return;await refresh();if(room.isConnected)setTimeout(poll,3000);};
    poll();
  }
  const jump=k=>{this.tab.journey=k;$('.body',this.el).scrollTop=0;this.render();};
  this.on('[data-actor]','change',b=>g.act({action:'journey',op:'actor',key:b.value}));
  this.on('[data-j]','click',async b=>{
    const op=b.dataset.j,k=b.dataset.key;
    try{
      if(op==='letter10')return outside(g,{...d,letter10:true},false,true);
      if(op==='metro10')return outside(g,{...d,stop10:+k},false);
      if(op==='play10')return play10(g,d,+k);
      if(op.startsWith('d_')){b.disabled=true;try{return await act10(g,d,op,k);}finally{b.disabled=false;}}
      if(op==='outside'){b.disabled=true;try{return await outside(g,d,k==='online',k==='baku');}finally{b.disabled=false;}}
      if(op==='highlights')return highlights(g,V);
      if(op.startsWith('v_')){
        const quote=op==='v_buy'?F.offers.find(q=>q.id===k)?.ask:op==='v_sell'?F.owned.find(q=>q.id===k)?.sale:F.prices[+k];
        const name=$('[data-name]',this.el)?.value;
        if(op==='v_sell'&&!await this.ui.confirm('Mənzili sat?',man(quote)+' biznes hesabına keçəcək.','Sat'))return;
        b.disabled=true;
        if(!await g.act({action:'journey',op,key:k,actor:m?.id,step:V.turn,scene:F.event[0],quote,name},'click'))b.disabled=false;
        return;
      }
      if(op==='sprint')return await sprint(g,this.room7);
      if(op==='drive')return drive(g,d,k);
      if(op==='collectionDrive'&&V.collection.includes(+k))return drive(g,d,'free',{model:['classic','coupe','suv'][k]});
      if(op==='personalCar')return drive(g,d,'free',m.car);
      if(op==='room'){this.room7=k;return jump('club');}
      if(op==='pin'){this.dest7=+k;return jump('atlas');}
      if(op==='ride10'&&!await g.ui.confirm('Birgə Bakı səfəri',this.room7+' ilə eyni avtomobilin mövqeyi paylaşılacaq. Dostun da klubda səfərə qoşulmalıdır.','Başla','route'))return;
      if(op==='explore'||op==='ride10'){
        const region=await g.req('/api/region/'+(op==='ride10'?0:R.city));
        if(g.state?.id!==id||this.open!=='journey')return;
        this.close();const w=g.world,old=g.state,oldHour=w.sky.hour,goal={...w.goal};
        const restore=()=>{w.noMarkers=false;w.load(old,g.catalog);w.sky.hour=oldHour;Object.assign(w.goal,goal);g.castRefresh();};
        const path=Array.from({length:21},(_,i)=>30*64+i+4);
        w.noMarkers=true;
        try{
          w.load(region,g.catalog);w.sky.hour=14;
          drive(g,{...d,ride10:op==='ride10'?{op:k,name:this.room7}:null,atlas:{...A,path}},'free');
          const exit=g.endWalk;
          g.endWalk=()=>{exit();restore();};
          $('#walkpad [data-exit]').onclick=g.endWalk;
          $('#drive7 b').dataset.region=op==='ride10'?'Bakı':here[0];
        }catch(e){restore();throw e;}
        return;
      }
      if(op.startsWith('r_')){
        if(['r_sellhome','r_transfer'].includes(op)&&!await this.ui.confirm('Təsdiq edirsən?',op==='r_sellhome'?'Borc satışdan tutulur. Satış qiyməti 1 750 ₼ + hər səviyyəyə 100 ₼.':'25 ₼ göndəriləcək.','Təsdiq et'))return;
        if(['r_heir','r_invest'].includes(op)&&!await this.ui.confirm('Təsdiq edirsən?',op==='r_heir'?'Pul və uyğun mülk övlada keçir. Bu qərarı geri qaytarmaq olmur.':'Etibar aşağı olsa pul tam qayıtmaya bilər.','Təsdiq et'))return;
        const [key,mode]=k.split('|');
        b.disabled=true;
        if(op==='r_travel')this.dest7=+key;
        const ok=await g.act({action:'journey',op,key,actor:m?.id,mode:+mode},'click');
        if(!ok)b.disabled=false;
        return;
      }
      if(op==='screen')return ['gram','paper','metrocity','project11','secret11'].includes(k)?this.show(k):jump(k);
      if(op==='panel')return this.show(k);
      if(op==='build'){this.close();return g.pickItem(k);}
      if(op==='citizen')return this.show('citizen',+k);
      if(op==='inside')return g.home.openVenue(+k);
      if(op==='home')return g.home.open(+k);
      if(op==='photo'){this.close();return g.photoMode();}
      if(op==='hunt'){
        this.close();g.setToolOff();g.ui.tray(null);g.endHunt?.();
        const card=document.createElement('div');card.id='hunt';card.innerHTML='<strong>İz axtarışı · +350 ₼</strong><br>'+esc(d.clue)+'<br>Binaya toxun. <button>Bağla</button>';
        document.body.append(card);
        g.endHunt=()=>{card.remove();g.endHunt=null;g.solve=null;};
        card.querySelector('button').onclick=g.endHunt;
        g.solve=async bid=>{
          if(g.solving)return;
          g.solving=true;
          try{
            if(await g.act({action:'journey',op:'find',key:String(bid)},'win')){
              g.endHunt?.();this.ui.toast('Tapdın! Xəzinəyə 350 ₼ əlavə olundu.','trophy');
            }
          }finally{g.solving=false;}
        };
        return;
      }
      if(op==='walk'){this.close();return stroll(g,d);}
      if(op==='locate'){
        const q=g.world.byId.get(+k);if(!q)return;
        this.close();g.unfollow();g.world.focus(q.cx,q.cz,21);Object.assign(g.world.goal,{pitch:.43,yaw:q.rot*Math.PI/2+.18});return;
      }
      if(op==='road'){const n=+$('[data-road]',this.el).value;g.world.focus(n%64*10+5,Math.floor(n/64)*10+5,59);this.close();return;}
      if(op==='friends'){await g.quit();return g.friendsMenu();}
      if(op==='guest'){this.close();g.setSpeed(0);return g.visit(+k);}
      if(op==='match'){const r=await g.req('/api/match',{body:{name:k}});return this.ui.toast(r.a+' '+r.ga+' : '+r.gb+' '+r.b,'trophy');}
      if(op==='fair'||op==='answer'){
        const [target,product]=k.split('|');
        if(!await this.ui.confirm(b.innerText+' · '+(op==='fair'?'Dəvət göndərilsin?':'Cavab göndərilsin?'),'Dost şəhər bu seçimi görəcək.','Göndər'))return;
        await g.req('/api/games/'+id+'/fair',{body:{target:+target,product,answer:op==='answer'}});
        const current=await g.req('/api/games/'+id);
        if(g.state?.id===id)g.apply(current,current.agents);
        return;
      }
      const payload={action:'journey',op,key:k,actor:m?.id,turn:p.turn,name:$('[data-name]',this.el)?.value};
      if(op==='street')payload.key=$('[data-road]',this.el).value;
      if(['job','mortgage','split','wed','fair'].includes(op)&&!await this.ui.confirm(b.innerText+'?','Bu qərar personajın həyatına təsir edəcək.','Təsdiq et'))return;
      b.disabled=true;
      const r=await g.act(payload,'click');
      if(!r){b.disabled=false;return;}
      if(op==='visit'||op==='taxi'){g.castRefresh();const q=g.world.byId.get(op==='taxi'?+k:places[k].id);if(q)g.world.focus(q.cx+8,q.cz,54);}
      if(!['path','price','story','order'].includes(op))this.ui.toast('Tamamlandı · '+b.innerText,'check','#207965');
    }catch(e){this.ui.error(e);}
  });
}

// Səki səviyyəsində idarə olunan kamera. Bina və su hüceyrələrindən keçmir.
function stroll(g,d){
  const w=g.world, n=d.roads[Math.floor(d.roads.length/2)];
  if(n===undefined)return g.ui.toast('Əvvəl yol çək.','route');
  g.setToolOff();g.ui.tray(null);g.panels.close();g.keys.clear();
  const s={x:n%64*10+5,z:Math.floor(n/64)*10+7.3,yaw:w.roads.has(n+1)?-1.29:0};
  const pad=document.createElement('div');pad.id='walkpad';
  pad.innerHTML='<strong></strong><div><button data-step="a">↶</button><button data-step="w">↑</button><button data-step="s">↓</button><button data-step="d">↷</button><button data-exit>Xəritə</button></div>';
  document.body.append(pad);document.body.classList.add('strolling');
  for(const b of pad.querySelectorAll('[data-step]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);g.keys.add(b.dataset.step);};
    b.onlostpointercapture=()=>g.keys.delete(b.dataset.step);
  }
  const stick=thumb(pad);
  g.endWalk=()=>{stick.dispose();g.keys.clear();w.street=null;w.camera.fov=w.w<w.h?48:36;w.camera.near=2;w.camera.updateProjectionMatrix();pad.remove();document.body.classList.remove('strolling');Object.assign(w.goal,{x:s.x,z:s.z,pitch:.62,dist:96});g.endWalk=null;};
  pad.querySelector('[data-exit]').onclick=g.endWalk;
  w.street=dt=>{
    const on=k=>stick.held(g,k);
    s.yaw+=dt*(on('a')-on('d'))*1.8;
    const speed=(on('w')-on('s'))*dt*6;
    const x=s.x-speed*Math.sin(s.yaw),z=s.z-speed*Math.cos(s.yaw),cell=Math.floor(z/10)*64+Math.floor(x/10);
    if(x>0&&z>0&&x<640&&z<640&&!w.occ.has(cell)&&(w.roads.has(cell)||g.state.water[cell]!=='1')){s.x=x;s.z=z;}else if(stick.auto)stick.setAuto(false);
    const label=d.p.streets?.[Math.floor(s.z/10)*64+Math.floor(s.x/10)]||g.state.name;
    if(pad.firstChild.textContent!==label)pad.firstChild.textContent=label;
    if(w.camera.near!==.18||w.camera.fov!==65){w.camera.fov=65;w.camera.near=.18;w.camera.updateProjectionMatrix();}
    w.cam.target.set(s.x,0,s.z);w.cam.dist=6;w.cam.yaw=s.yaw;w.camera.position.set(s.x,2.12,s.z);
    w.camera.lookAt(s.x-Math.sin(s.yaw),2.17,s.z-Math.cos(s.yaw));
  };
}
