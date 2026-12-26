import { isOld29 } from './city29.js';
import { journey } from './journey.js';
// Sağ paneldəki bölmələr. Hər göstərici serverdəki simulyasiyadan gəlir.
import { T } from './i18n.js';
import { $, esc, ic, num, man, short, sign, bar, heat, avatar, FLAG, mon } from './ui.js';

const LAYERS = [['traffic', 'car', 'Tıxac', ['#2f9a5d', '#f2d24b', '#f08a2c', '#c81e1e'], 'Boş', 'Tıxac', 'Yollardakı real axının tutuma nisbəti.'], ['pollution', 'factory', 'Çirklənmə', ['#b9d7a0', '#d9b65a', '#9a5a3a', '#4b2a3d'], 'Təmiz', 'Çirkli', 'Zavod, stansiya və avtomobillərdən yaranır.'], ['happiness', 'smile', 'Məmnunluq', ['#c81e1e', '#f2b233', '#2f9a5d'], 'Narazı', 'Məmnun', 'Hər evdə yaşayanların orta məmnunluğu.'], ['land', 'badge-dollar-sign', 'Torpaq dəyəri', ['#e9e1f4', '#9b86cf', '#4b2f97'], 'Ucuz', 'Bahalı', 'Parklar və su artırır, çirklənmə azaldır.'], ['crime', 'siren', 'Cinayət', ['#2f9a5d', '#f2b233', '#c81e1e'], 'Sakit', 'Təhlükəli', 'İşsizlik və polis əhatəsindən asılıdır.'], ['education', 'graduation-cap', 'Məktəb əhatəsi', ['#d9ecf5', '#2385bd', '#0c3f66'], 'Zəif', 'Yaxşı', 'Məktəblərin təsir zonası.'], ['health', 'heart-pulse', 'Səhiyyə əhatəsi', ['#fbe0e2', '#e0637a', '#96213f'], 'Zəif', 'Yaxşı', 'Poliklinika və xəstəxanaların zonası.'], ['police', 'shield', 'Polis əhatəsi', ['#dfe5f3', '#5a76b8', '#223765'], 'Zəif', 'Yaxşı', 'Polis bölmələrinin zonası.'], ['fire', 'flame', 'Yanğın təhlükəsizliyi', ['#fde6d6', '#f4824a', '#a8340f'], 'Zəif', 'Yaxşı', 'Yanğınsöndürmə məntəqələrinin zonası.'], ['transit', 'bus', 'Nəqliyyat əhatəsi', ['#dff1ee', '#3fae9f', '#0e5d55'], 'Zəif', 'Yaxşı', 'Avtobus və metronun zonası.'], ['leisure', 'trees', 'İstirahət', ['#f0efd8', '#8cb84a', '#2c6e2f'], 'Zəif', 'Yaxşı', 'Park, kafe və əyləncənin təsiri.'], ['power', 'zap', 'Elektrik', ['#c81e1e', '#f2b233'], 'Kəsinti', 'Var', 'Qırmızı binalar elektriksizdir.'], ['water', 'droplet', 'Su təchizatı', ['#c81e1e', '#2b8fd0'], 'Kəsinti', 'Var', 'Qırmızı binalar susuzdur.']];
const SERVICE_OV = { school: 'education', uni: 'education', health: 'health', police: 'police', fire: 'fire', transit: 'transit' };

import {cityPanel,buildingTools} from './metrocity.js';
export class Panels {
  async p_metrocity(){return cityPanel(this)}
  async p_project11(){
    const g=this.g,id=g.state.id;
    if(g.guest)return this.shell('Layihələr','Layihələri öz şəhərində aç.');
    const p=await g.info('project11');
    if(this.open!=='project11'||g.state?.id!==id)return;
    const title='<div style="background:#123f49;color:#fff;border-radius:17px;padding:16px"><small style="color:#ffcb75;font-weight:800;letter-spacing:2px">ŞƏHƏR TİKİNTİSİ</small><div style="font-weight:800;font-size:23px;margin:6px 0">Kran sifarişi</div><div>4 mərtəbə · 1 200 – 2 400 ₼</div><div style="font-size:13px;margin:6px 0 12px" data-quota></div><button class="btn wide" data-lift style="background:#ffc261;color:#192f33">Kranı idarə et</button></div>';
    this.shell('Layihələr','<button class="btn soft wide" style="margin-bottom:10px" data-urban>Şəhərim · Şirkət və böyük layihələr</button>'+title+'<div class="box"><h3>Hazır məhəllələr · −20%</h3><p>Yola baxan üç binanı birlikdə tik.</p>'+p.plans.map((a,i)=>`<button data-plan="${i}" style="background:#f1f5ef;border:1px solid #d2dfd8;border-radius:14px;color:#193c44;display:flex;align-items:center;width:100%;text-align:left;margin:8px 0;padding:12px 8px;gap:6px"><div style="flex:1"><b style="font-size:15px">${esc(a.name)}</b><div style="margin:5px 0;font-size:12px">${a.homes?a.homes+' sakin ':''}${a.jobs?' · '+a.jobs+' iş yeri':''}</div><b style="color:#106450">${man(a.price)}</b>　<s>${man(a.total)}</s></div><div style="width:40%;display:flex;align-items:end">${a.kinds.map(k=>'<img style="width:39%;margin-left:-5%" alt="" src="'+g.thumbs[k]+'">').join('')}</div></button>`).join('')+'</div><p>Hər 90 real saniyədə bir sifariş yaranır. Eyni anda 3 sifariş saxlamaq olur. Ödəniş şəhər büdcəsinə gedir.</p>');
    this.on('[data-urban]','click',()=>this.show('metrocity'));
    const lift=$('[data-lift]',this.el),quota=$('[data-quota]',this.el);
    const wait=Date.now()+p.wait*1000;
    function clock(){
      if(!quota.isConnected)return;
      const left=Math.ceil((wait-Date.now())/1000);
      if(p.wait&&left<=0){if(!g.ui||g.panels.open!=='project11')return;g.panels.render();return}
      quota.textContent=p.left+' / 3 sifariş hazırdır'+(p.wait?' · Növbəti '+left+' san.':'');
      if(p.wait)setTimeout(clock,1000)
    }
    clock();lift.disabled=!p.left;lift.onclick=()=>this.crane11(p);
    this.on('[data-plan]','click',el=>{
      const i=+el.dataset.plan,a=p.plans[i];
      if(!p.sites.length)return g.ui.error('Magistrala bağlı düz yol çək. Yolun bir tərəfində yanaşı üç boş sahə saxla.');
      let j=0;
      const show=()=>{
        const s=p.sites[j],[x,z]=s.cells[1],roads=new Set(g.state.layout.roads.map(t=>t[0])),built=new Set(g.world.occ.keys());
        const tiles=Array.from({length:55},(_,i)=>{
          const u=x+i%11-5,v=z+Math.floor(i/11)-2,t=v*64+u,choice=s.cells.findIndex(([a,b])=>a===u&&b===v);
          const color=u<0||v<0||u>63||v>63?'#ddd':choice>=0?'#ffb441':roads.has(t)?'#344657':built.has(t)?'#a98e7e':g.state.water[t]==='1'?'#66bce1':'#b9d6b7';
          return '<div style="aspect-ratio:1;border-radius:3px;display:grid;place-items:center;font-weight:800;color:#162d39;background:'+color+'">'+(choice<0?'':choice+1)+'</div>'
        }).join('');
        this.shell(esc(a.name),`<div class="box"><h3>Yer ${j+1} / ${p.sites.length} · X ${x}　Z ${z}</h3><div style="display:grid;grid-template-columns:repeat(11,1fr);gap:2px;margin:12px 0">${tiles}</div><p>Sarı sahələr tikiləcək. Tünd xətt yoldur.${s.trees?' Kəsiləcək ağac sayı '+s.trees+'.':''}</p><div class="two"><button class="btn soft" data-prev>← Əvvəlki</button><button class="btn soft" data-nextsite>Başqa yer →</button></div></div>
        <div class="box"><div style="display:flex">${a.kinds.map((k,t)=>`<div style="flex:1;text-align:center;font-size:12px"><img style="width:100%" src="${g.thumbs[k]}" alt=""><b>${t+1} · ${esc(g.catalog.buildings[k].name)}</b></div>`).join('')}</div><p>Qənaət ${man(a.total-a.price)} · Tikintidən sonra ${man(g.status.money-a.price)}</p><button data-construct class="btn wide go" ${g.status.money<a.price?'disabled':''}>Üçünü tik · ${man(a.price)}</button></div><button class="btn soft wide" data-plans>Layihələrə qayıt</button>`);
        this.on('[data-plans]','click',()=>this.render());
        this.on('[data-prev]','click',()=>{j=(j+p.sites.length-1)%p.sites.length;show()});
        this.on('[data-nextsite]','click',()=>{j=(j+1)%p.sites.length;show()});
        this.on('[data-construct]','click',async b=>{
          b.disabled=true;
          const r=await g.act({action:'project11',op:'block',plan:i,price:a.price,site:s},'build');
          if(!r){b.disabled=false;return}
          this.close();g.world.focus((x+.5)*10,(z+.5)*10,83);g.ui.toast('3 bina hazırdır · '+man(r.saved)+' qənaət','building-2','#126456')
        });
      };
      show()
    })
  }
  crane11(p){
    const g=this.g;
    const slab=x=>`<svg viewBox="0 0 100 25" width="100%" style="display:block"><rect width="100" height="25" fill="${x%2?'#f8be77':'#f4d5a0'}"/><path stroke="#184450" stroke-width="13" stroke-dasharray="13 6" d="M6 13H96"/><path stroke="#f8cf73" stroke-width="3" stroke-dasharray="12 26" d="M7 14H96"/><path stroke="#be7556" stroke-width="3" d="M0 24H100"/></svg>`;
    const m=g.ui.modal(`<div style="background:#103845;color:#fff;padding:18px;border-radius:18px;text-align:center"><div style="font-weight:bold;color:#facc78;letter-spacing:2px">XƏZRİ　/　İNŞAAT</div><h2 style="color:white;margin:10px" data-score>0 / 4 · 0 ₼</h2>
      <div data-yard style="position:relative;overflow:hidden;border-radius:14px;aspect-ratio:1.16;background:linear-gradient(#2c7187,#ffcb8c)">
        <svg viewBox="0 0 320 276" width="100%" style="display:block"><circle cx="250" cy="93" r="35" fill="#ffe5a0"/><path d="M0 214H20V142H40V181H59V101H88V176H105V157H146V197H222V124H254V162H300V112H320V276H0" fill="#456e79"/><path fill="#234859" d="M0 222H35V184H80V239H235V197H266V146H295V166H320V276H0"/>
        <path d="M24 256V28L39 10V256M28 27L251 26 40 6 1 26Z" fill="none" stroke="#ffb542" stroke-width="6"/>
        <path d="M24 250L39 230 24 210 39 190 24 170 39 150 24 130 39 110 24 90 39 70 24 50 39 30H316" fill="none" stroke="#ffb542" stroke-width="4"/>
        <path d="M0 263H320" stroke="#09293a" stroke-width="29"/><path d="M99 247H221" stroke="#d2e4d9" stroke-width="8"/>
        <path d="M160 43V243" stroke="white" stroke-dasharray="6 5" opacity=".7"/></svg>
        <div data-load style="position:absolute;width:32%;left:34%;top:11%;"><div style="height:38px;width:3px;background:#162f3c;margin:auto"></div>${slab(0)}</div></div>
        <p style="color:#d6e7eb;line-height:1.5" data-help>Yük ortadakı xəttə çatanda burax.<br>Hər dəqiq eniş üçün əlavə 300 ₼.</p>
        <button class="btn wide" style="background:#ffc25d;color:#16323e;height:54px;font-size:17px" data-drop>Mərtəbəni endir</button><button class="btn wide" data-stop style="color:white;background:transparent">Bağla</button></div>`,false);
    const yard=$('[data-yard]',m),load=$('[data-load]',m),btn=$('[data-drop]',m),help=$('[data-help]',m),score=$('[data-score]',m),a=[];
    const swing=load.animate([{left:'3%'},{left:'65%'}],{duration:1850,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    $('[data-stop]',m).onclick=()=>{g.ui.close();if(this.open==='project11')this.render()};
    btn.onclick=async()=>{
      const r=yard.getBoundingClientRect(),f=load.getBoundingClientRect();
      if(!r.width)return;
      const off=Math.round(((f.left+f.width/2-r.left)/r.width-.5)*200);
      if(Math.abs(off)>30){help.textContent='Bir az da mərkəzə yaxınlaş. Yenidən sına.';return}
      a.push(off);g.sound.play('build');
      const block=document.createElement('div');block.style.cssText='position:absolute;width:32%;left:'+(34+off*.17)+'%;bottom:'+(11.8+(a.length-1)*9.28)+'%';
      block.innerHTML=slab(a.length);yard.append(block);block.animate([{transform:'translateY(-65px)'},{transform:'translateY(0)'}],230);
      score.textContent=a.length+' / 4 · '+man(300*a.length+300*a.filter(x=>Math.abs(x)<=8).length);
      help.textContent=Math.abs(off)<=8?'Dəqiq eniş! +300 ₼':'Mərtəbə yerləşdi.';
      if(a.length<4){swing.playbackRate=1+.09*a.length;return}
      btn.disabled=true;swing.cancel();load.hidden=true;
      const result=await g.act({action:'project11',op:'crane',offsets:a,serial:p.serial},'cash');
      btn.hidden=true;help.textContent=result?'Şəhər büdcəsinə '+man(result.reward)+' köçürüldü.':'Layihələri yenidən aç.';
    }
  }
  async p_secret11(){
    const g=this.g,id=g.state.id,p=await g.info('secret11');
    if(this.open!=='secret11'||g.state?.id!==id)return;
    const signs=['☀','☾','★'],done=p.n===7;
    const art=`<svg viewBox="0 0 340 116" style="width:100%;display:block" aria-hidden="true">
    <circle cx="256" cy="51" r="39" fill="#f6b75b"/><path fill="#22616b" d="M0 48L52 26 93 57 162 38 255 77 340 35V116H0Z"/>
    <path fill="#072f3c" d="M0 76L75 56 103 68 170 58 228 79 340 55V116H0Z"/>
    <path fill="#fce1a3" d="M46 69L53 20H62L69 69ZM50 18L58 9 66 18Z"/><path fill="#e65736" d="M49 46H66L67 55H48ZM51 28H64L65 36H50Z"/>
    <path d="M58 21L208 1V43Z" fill="#ffeba6" opacity=".14"/>
    <path fill="#19747a" d="M0 79Q68 71 148 81T340 73V116H0Z"/>
    <path fill="#ffd397" d="M182 77L213 28V77ZM218 39L241 77H218Z"/><path fill="#062639" d="M173 80H249L236 90H187Z"/>
    <path stroke="#95d8cb" stroke-width="2" stroke-linecap="round" d="M9 93h52m17-7h29m48 11h68m23-8h42m-12 13h52M32 105h86"/>
    </svg>`;
    const hero=`<div style="background:linear-gradient(125deg,#073449,#1d6268);border-radius:18px;color:#ffebbf;overflow:hidden;margin-bottom:12px"><div style="padding:16px 18px 0"><b style="font-size:11px;letter-spacing:2px;color:#ffd077">XƏZƏR ARXİVİ　·　${p.n} / 7</b><div style="font-size:22px;font-weight:800;margin:5px 0">${done?'Yeddi sirr açıldı':esc(p.title)}</div><div style="font-size:14px;line-height:1.45;color:white">${done?'Səmanın son səfərini bərpa etdin. Yeddi yadigar şəhərin kolleksiyasındadır.':esc(p.text)}</div></div>${art}</div>`;
    let h=hero;
    if(!done&&!p.active)h+=`<button class="btn go wide" data-start11>${p.n?'Növbəti sirr':'Axtarışa başla'} · +${man(p.reward)}</button><p style="margin:10px 4px">Üç binada iz tap və sandığı aç. Vaxt məhdudiyyəti yoxdur.</p>`;
    if(p.active){
      h+='<div style="display:flex;gap:8px;margin:10px 0">'+signs.map((s,i)=>`<div style="flex:1;padding:11px 0;border-radius:12px;background:#123b48;color:#ffcf79;font-size:22px;text-align:center">${s}　<b style="color:white">${p.digits[i]??'?'}</b></div>`).join('')+'</div>';
      if(p.step===3){
        h+=`<div class="box"><h3>Sandığın kilidi · +${man(p.reward)}</h3><p>${esc(p.rule)}</p><div style="display:flex;gap:8px">${p.order.map((i,j)=>`<label style="flex:1;text-align:center;font-size:26px;color:#99501c">${signs[i]}<select data-lock="${j}" aria-label="${j+1}. rəqəm" style="display:block;width:100%;height:52px;font-size:22px;text-align:center;border:2px solid #c58c39;border-radius:10px;background:#fff5db;color:#133841"><option value="">–</option>${(p.n<2?[...p.digits].sort():[0,1,2,3,4,5,6,7,8,9]).map(x=>'<option>'+x+'</option>').join('')}</select></label>`).join('')}</div><button data-unlock11 class="btn go wide" style="margin-top:14px">Sandığı aç</button></div>`;
      }else if(p.choices){
        h+=`<div class="box"><h3>İpucu ${p.step+1} / 3</h3><p>${esc(p.clue)}</p><div style="display:flex;gap:6px">${p.choices.map(([k,bid])=>`<button data-place11="${bid}" style="flex:1;min-width:0;background:#e1efeb;border-radius:12px;padding:6px 1px 10px;border:0;color:#123f44;font-weight:700;overflow-wrap:anywhere"><img alt="" style="display:block;width:100%" src="${g.thumbs[k]||''}">${esc(g.catalog.buildings[k].name)}</button>`).join('')}</div><p>Binaya toxun, sonra “İzi axtar” seç.</p></div>`;
      }else h+='<div class="box">Başqa növdən bir bina tik və ya işə sal. Topladığın izlər saxlanılıb.</div>';
    }
    if(p.n&&!g.status.buildings.some(x=>x[1]==='windrose'))h+='<button class="btn soft wide" data-rose11>Külək kompası · Tikinti yerini seç</button>';
    if(p.n)h+='<div class="box"><h3>Yadigarlar · '+p.n+' / 7</h3>'+[...p.stories].reverse().map((s,i)=>`<details style="padding:12px 0;border-bottom:1px solid #ddd" ${i===0&&!p.active?'open':''}><summary style="font-weight:700;color:#17625a">◆　${esc(s[2])}</summary><p>${esc(s[3])}</p></details>`).join('')+'</div>';
    this.shell('Xəzərin yeddi sirri',h+'<button class="btn soft wide" data-phone11>Telefona qayıt</button>');
    const act=async(op,code)=>{const r=await g.act({action:'secret11',op,code,n:p.n,step:p.step},'click');if(r&&this.open==='secret11'){await this.render();if(r.found)g.ui.toast(r.found+' · +'+man(r.reward),'star','#147363')}};
    this.on('[data-start11]','click',()=>act('start'));
    this.on('[data-unlock11]','click',()=>act('unlock',[...this.el.querySelectorAll('[data-lock]')].map(x=>x.value).join('')));
    this.on('[data-place11]','click',b=>g.goBuilding(+b.dataset.place11));
    this.on('[data-phone11]','click',()=>this.show('journey'));
    this.on('[data-rose11]','click',()=>{this.close();g.pickItem('windrose');g.suggest('windrose')});
  }
  async p_journey() {return journey.call(this);}
  async p_civic() {
    const t = this.tab.civic ||= 'gov', p = await this.g.info('civic');
    if (this.open !== 'civic' || t !== this.tab.civic) return;
    const button = (op,key,label) => `<button class="btn sm soft" data-civic="${op}" data-key="${key}">${label}</button>`;
    const card = (name,description,foot,action) => `<div class="box civic-card"><h3>${name}</h3><p>${description}</p><div class="kv"><b>${foot}</b>${action}</div></div>`;
    const banner = (title,description) => `<div class="civic-head"><strong>${title}</strong><div>${description}</div></div>`;
    let h = '';
    if (t === 'gov') {
      h = banner('Tikinti inflyasiyası · '+num(p.inflation,2)+'%', 'Qiymətlər hər ay iqtisadi vəziyyətə görə dəyişir. Proqramlar 90 gün qüvvədə qalır.');
      for (const [k,[ministry,name,desc,fee,left]] of Object.entries(p.programs))
        h += card(ministry, name+' · '+desc, left ? left+' gün qalıb' : man(fee), left ? 'Aktivdir' : button('program',k,'Başlat'));
    } else if (t === 'bank') {
      const d=p.deposit;
      h = banner('Şəhər bankı', 'Eyni vaxtda bir əmanət aça bilərsən. Müddət bitəndə pul faizlə birlikdə xəzinəyə qayıdır.');
      if (d) h += card('Aktiv əmanət · '+man(d.amount), 'Vaxtından əvvəl götürsən, faiz ödənilmir. Müddətin sonunda '+man(d.amount+d.profit)+' alacaqsan.', (d.due-this.g.status.day)+' gün qalıb',button('withdraw','','Faizsiz geri al'));
      else for(const [k,[amount,days,profit]] of Object.entries(p.terms))
        h += card(days+' günlük əmanət', 'Faiz gəliri '+man(profit)+' · Cəmi '+man(amount+profit), man(amount),button('deposit',k,'Yerləşdir'));
      h += card('Kredit və sərmayə','Mikrokredit və digər kreditlərin şərtlərinə bax, borcunu idarə et.', '12 000 ₼-dən','<button class="btn sm go" data-credit>Kreditlər</button>');
    } else if (t === 'tasks') {
      h = banner('Dövlət tapşırıqları','Tikililəri açıq saxla və hər tapşırığın mükafatını bir dəfə al.');
      for(const [k,[name,desc,reward,n,total,done]] of Object.entries(p.tasks))
        h += card(name,desc,man(reward),done?'Alınıb':n===total?button('claim',k,'Mükafatı al'):n+' / '+total);
    } else if (t === 'build') {
      for(const k of p.services){
        const b=this.g.catalog.buildings[k];
        h += card(b.name,b.desc,man(this.ui.cost(b.cost)),`<button class="btn sm go" data-place="${k}">Tik</button>`);
      }
    } else {
      h = banner('Binalara baxım','Hər ay açıq binaların saxlanma xərci baza məbləğinin 2%-i qədər artır. 6%-dən başlayaraq təmir mümkündür. Artım həddi 50%-dir.');
      if(p.roads&&(p.roads.worn||p.roads.fixing))h+=card('Yollar',(p.roads.worn?p.roads.worn+' yolda çuxur var':'Çuxurlu yol yoxdur')+(p.roads.fixing?' · '+p.roads.fixing+' yol təmirdədir':''),p.roads.worn?man(p.roads.cost):'',p.roads.worn?button('roads','all','Yolları təmir et'):'');
      if(p.repairs.length){const sum=p.repairs.reduce((a,b)=>a+b.cost,0);h+=card('Ümumi təmir',p.repairs.length+' bina',man(sum),button('repairAll',sum,'Hamısını təmir et'));}
      h += p.repairs.map(b=>card(esc(b.name)+' · '+b.x+', '+b.z,'Saxlanma xərcinə əlavə '+b.wear+'%',`<button class="btn sm soft" data-locate="${b.id}">Xəritədə</button>`,button('repair',b.id,'Təmir · '+man(b.cost)))).join('') || '<div class="empty">Təmirə ehtiyacı olan bina yoxdur.</div>';
    }
    this.shell('Dövlət xidmətləri',h,[['gov','Nazirliklər'],['bank','Bank'],['build','Tikinti'],['tasks','Tapşırıq'],['repair','Təmir']]);
    this.on('[data-civic]','click',async b=>{
      b.disabled=true;
      const r=await this.g.act(b.dataset.civic==='repairAll'?{action:'journey',op:'repairAll',amount:+b.dataset.key}:{action:'civic',op:b.dataset.civic,key:b.dataset.key},'cash');
      if(!r) b.disabled=false;
    });
    this.on('[data-place]','click',b=>{this.close();this.g.pickItem(b.dataset.place);});
    this.on('[data-locate]','click',b=>this.g.goBuilding(+b.dataset.locate));
    this.on('[data-credit]','click',()=>{this.tab.economy='credit';this.show('economy');});
  }

  constructor(g) { this.g = g; this.ui = g.ui; this.open = null; this.tab = {}; this.charts = []; }
  get el() { return $('#drawer'); }

  shell(title, body, tabs = null) {
    const keep = this.el.querySelector('.body')?.scrollTop || 0; this.charts.forEach((c) => c.destroy()); this.charts = []; const fresh = this.el.hidden || this.last !== title;
    this.el.innerHTML = `<header><h2>${title}</h2><button class="ib" data-close aria-label="Bağla">${ic('x')}</button></header>${tabs ? `<div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${this.tab[this.open] === k}">${n}</button>`).join('')}</div>` : ''}<div class="body">${body}</div>`;
    this.el.hidden = false; document.body.classList.add('drawer'); this.last = title; if (!fresh) this.el.querySelector('.body').scrollTop = keep; this.el.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { this.tab[this.open] = b.dataset.tab; this.el.querySelector('.body').scrollTop = 0; this.g.sound.play('click'); this.render(); }; }); $('[data-close]', this.el).onclick = () => this.close();
  }
  on(sel, ev, fn) { this.el.querySelectorAll(sel).forEach((e) => e.addEventListener(ev, (x) => fn(e, x))); }
  close() { if (this.el.hidden) return; this.el.hidden = true; document.body.classList.remove('drawer'); if (this.open === 'building') this.g.world.select(null); if (this.open === 'districts') this.g.showDistricts(false); this.open = null; this.arg = null; this.last = null; this.mark(); }
  mark() { document.querySelectorAll('#rail [data-panel]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.panel === this.open)); }
  async show(kind, arg = null, toggle = false) { this.g.endHunt?.(); if (toggle && this.open === kind && !arg) return this.close(); if (this.open === 'building' && kind !== 'building') this.g.world.select(null); if (this.open === 'districts' && kind !== 'districts') this.g.showDistricts(false); if(kind==='journey' && this.open!==kind)this.tab.journey=['street8','life10'].includes(arg)?arg:'main'; this.open = kind; this.arg = arg; this.mark(); await this.render(); }
  busy() { const a = document.activeElement; return a && this.el.contains(a) && ['INPUT', 'SELECT'].includes(a.tagName); }
  async refresh() { if (!this.open || this.busy() || ['metrocity','layers', 'help', 'project11','secret11'].includes(this.open)) return; if (['stats', 'district'].includes(this.open) && this.g.status.day % 30 > 4) return; await this.render(); }
  async render() { const k = this.open; try { await this['p_' + k](); } catch (e) { if (this.open === k) { if (k === 'building' || k === 'citizen') this.close(); else this.ui.error(e); } } }

  // ---------------------------------------------------------------- müşavir
  async p_advisor() {
    const { items } = await this.g.info('advisor'); if (this.open !== 'advisor') return; const top = items[0], s = this.g.status.stats;
    this.shell('Müşavir Bilgə', `<div class="talk"><svg class="rose" viewBox="0 0 64 64"><path d="M32 2l6 24 24 6-24 6-6 24-6-24-24-6 24-6z"/></svg><p><b>${top.sev > 80 ? 'Dərhal müdaxilə lazımdır.' : top.sev > 45 ? 'Bir neçə mövzuya baxmalıyıq.' : 'Şəhər sabitdir.'}</b>${num(s.population)} sakinin, ${num(this.g.status.buildings.length)} binanın və bütün yolların göstəricilərini təhlil etdim.</p></div>${items.map((a, i) => `<div class="adv" style="--c:${a.sev > 80 ? '#d23c28' : a.sev > 50 ? '#f2b233' : '#2f9a5d'}"><b>${esc(a.title)}</b><p>${esc(a.text)}</p><div class="row">${a.action ? `<button class="btn sm" data-a="${i}">${esc(a.action.label)}</button>` : ''}${a.action?.type === 'build' ? `<button class="btn sm soft" data-s="${i}">${ic('crosshair')} Ən yaxşı yer</button>` : ''}${a.overlay ? `<button class="btn sm soft" data-o="${a.overlay}">${ic('layers')} Xəritədə</button>` : ''}</div></div>`).join('')}`);
    this.on('[data-a]', 'click', (b) => { const a = items[b.dataset.a].action; if (a.type === 'build') this.g.pickItem(a.id); else if (a.type === 'panel') this.show(a.id); else if (a.bid) { const q = this.g.world.byId.get(a.bid); if (q) { this.g.world.focus(q.cx, q.cz, 130); this.show('building', a.bid); } } else if (a.tile) this.g.world.focus(a.tile[0] * 10 + 5, a.tile[1] * 10 + 5, 140); });
    this.on('[data-s]', 'click', (b) => this.g.suggest(items[b.dataset.s].action.id)); this.on('[data-o]', 'click', (b) => this.g.overlay(b.dataset.o));
  }

  // ---------------------------------------------------------------- missiyalar
  async p_missions() {
    this.tab.missions ||= 'now'; const p = await this.g.info('progress'); if (this.open !== 'missions') return; const s = this.g.status, t = this.tab.missions; let h = '';
    if (t === 'now') h = `<div class="box"><div class="kv"><span>Tamamlanmış missiyalar</span><b>${p.claimed} / ${p.total}</b></div>${bar(p.claimed / p.total * 100, 'var(--coral)')}</div>` + (s.missions.map((m) => `<div class="box"><h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p><div style="margin:10px 0 8px">${bar(m.value / m.target * 100, m.done ? 'var(--leaf)' : 'var(--coral)')}</div><div class="kv"><span>Gedişat</span><b>${num(m.value)} / ${num(m.target)}</b></div><div class="kv"><span>Mükafat</span><b>${man(m.money)}${m.rp ? ` + ${m.rp} TB` : ''}</b></div>${m.done ? `<button class="btn go wide" data-claim="${m.key}" style="margin-top:8px">Mükafatı al</button>` : m.build ? `<button class="btn soft wide" data-b="${m.build}" style="margin-top:8px">Tik: ${esc(this.g.catalog.buildings[m.build].name)}</button>` : ''}</div>`).join('') || '<div class="empty">Bütün missiyalar tamamlandı. Əsl mersiniz!</div>');
    else if (t === 'ach') h = p.achievements.map((a) => `<div class="ach${a.day !== null ? ' got' : ''}"><span class="md">${ic(a.day !== null ? 'award' : 'lock')}</span><div><b>${esc(a.title)}</b><p>${esc(a.desc)}</p></div></div>`).join('');
    else h = p.log.map((e) => `<div class="box"><h3>${esc(e.title)}</h3><p>Qərar: ${esc(e.choice)}. ${esc(e.text)}</p></div>`).join('') || '<div class="empty">Hələ heç bir hadisə baş verməyib.</div>';
    this.shell('Missiyalar', h, [['now', 'Aktiv'], ['ach', `Nailiyyətlər ${p.achievements.filter((a) => a.day !== null).length}/${p.achievements.length}`], ['log', 'Hadisə tarixçəsi']]); this.on('[data-claim]', 'click', (b) => this.g.claim(b.dataset.claim)); this.on('[data-b]', 'click', (b) => this.g.pickItem(b.dataset.b));
  }

  // ---------------------------------------------------------------- iqtisadiyyat
  async p_economy() {
    this.tab.economy ||= 'now'; const f = await this.g.info('finance'); if (this.open !== 'economy') return; const c = this.g.catalog, s = this.g.status, t = this.tab.economy; let h = '';
    const rows = (o, n, cls) => Object.entries(o).filter(([, v]) => v).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="kv"><span>${n[k] || k}</span><b class="${cls}">${man(v)}</b></div>`).join('') || '<p>Yoxdur</p>';
    if (t === 'now') { const p = f.projection, y0 = s.date[0], ny = y0 + ((3 - (y0 - 2027) % 4) + 4) % 4 + (((y0 - 2027) % 4 === 3 && s.date[1] >= 9) ? 4 : 0), ele = this.g.state.mode === 'sandbox' ? '' : `<div class="box"><h3>${ic('vote')} Merə etimad: ${s.approval}%</h3>${bar(s.approval, s.approval < 50 ? 'var(--bad)' : 'var(--leaf)')}<p style="font-size:13px;margin-top:6px">Növbəti mer seçkisi: oktyabr ${ny}. 50%-dən çox etimad olsa, yenidən seçilirsiniz. Etimad məmnunluqdan, işsizlikdən və büdcədən asılıdır.</p>${(s.elections || []).map((e) => `<div class="kv"><span>${e.year}: ${e.won ? 'qələbə' : 'məğlubiyyət'} (rəqib ${esc(e.rival)})</span><b>${e.approval}%</b></div>`).join('')}</div>`; h = ele + `<div class="box"><h3>İqtisadi vəziyyət: ${s.econ.phase}</h3>${bar((s.econ.index - 0.6) / 0.8 * 100, s.econ.index < 0.95 ? 'var(--bad)' : 'var(--leaf)')}<div class="kv"><span>İqtisadi indeks</span><b>${num(s.econ.index * 100, 1)}</b></div><div class="kv"><span>Aylıq şəhər məhsulu</span><b>${man(f.gdp)}</b></div><div class="kv"><span>Xəzinə</span><b>${man(s.money)}</b></div></div><div class="box"><h3>Aylıq gəlir (cari tempdə)</h3>${rows(p.income, f.income_names, 'up')}<div class="kv tot"><span>Cəmi</span><b>${man(p.income_total)}</b></div></div><div class="box"><h3>Aylıq xərc</h3>${rows(p.expense, f.expense_names, '')}<div class="kv tot"><span>Cəmi</span><b>${man(p.expense_total)}</b></div></div><div class="box"><div class="kv tot" style="border:0!important;margin:0;padding:0"><span>Aylıq balans</span><b class="${p.net >= 0 ? 'up' : 'down'}">${sign(p.net)} ₼</b></div></div>`;
      if (s.oil != null) { const H = s.oil_hist?.length ? s.oil_hist : [s.oil], lo = Math.min(...H), hi = Math.max(...H);
        h += `<div class="box"><h3>${ic('droplet')} Neft bazarı</h3><div class="kv"><span>Bir barel</span><b>${s.oil} $</b></div><div class="fc">${H.map((v) => `<div><i style="height:${Math.round(25 + 75 * (v - lo) / Math.max(1, hi - lo))}%;background:#3d474f"></i></div>`).join('')}</div><p style="font-size:12px;color:var(--mute)">Qiymət hər ayın 1-də dəyişir. Mədənlərin gəliri «Neft satışı» sətrindədir. Fövqəladə Hallar mərkəzi neft dağılması riskini yarıya endirir.</p></div>`; }
      const A = s.gov12?.ages; if (A) { const mx = Math.max(1, ...A.flat()), fc = Array.from({ length: 12 }, (_, i) => Math.round(s.money + p.net * (i + 1)));
        h += `<div class="box"><h3>${ic('chart-column')} Statistika idarəsi: 12 aylıq proqnoz</h3><p style="font-size:12px;color:var(--mute)">İndiki aylıq balans dəyişməzsə xəzinə belə olacaq.</p><div class="fc">${fc.map((v, i) => `<div><i style="height:${Math.round(25 + 75 * (v - Math.min(...fc)) / Math.max(1, Math.max(...fc) - Math.min(...fc)))}%;background:${v >= 0 ? 'var(--green,#3c9a6e)' : 'var(--coral)'}"></i><small>${i + 1}</small></div>`).join('')}</div><div class="kv"><span>12 ay sonra</span><b class="${fc[11] >= 0 ? 'up' : 'down'}">${man(fc[11])}</b></div></div>
<div class="box"><h3>${ic('users')} Yaş qrupları</h3><div class="pyr">${A.map((q, i) => `<div><p><b style="width:${q[0] / mx * 100}%"></b></p><span>${i * 10}${i === 8 ? '+' : '–' + (i * 10 + 9)}</span><p><em style="width:${q[1] / mx * 100}%"></em></p></div>`).reverse().join('')}</div><div class="kv"><span>Kişi · Qadın</span><b>${A.reduce((a, q) => a + q[0], 0)} · ${A.reduce((a, q) => a + q[1], 0)}</b></div></div>`; }
    }
    else if (t === 'tax') h = `<div class="box"><h3>Vergilər</h3><p>Toplanan verginin ${Math.round(c.share * 100)}%-i şəhər xəzinəsinə düşür.</p>${Object.entries(c.taxes).map(([k, d]) => this.slider('tax', k, d.name, f.taxes[k], 0, d.max, 1, d.desc, '%')).join('')}</div><div class="box"><h3>Xidmət büdcələri</h3><p>Artıq maliyyə tutumu və keyfiyyəti yüksəldir, kəsinti isə azaldır.</p>${Object.entries(c.budgets).map(([k, n]) => this.slider('budget', k, n, f.budgets[k], 50, 150, 5, '', '%')).join('')}</div>`;
    else if (t === 'credit') h = `<div class="box"><h3>Kreditlər</h3>${Object.entries(c.loans).map(([k, d]) => { const l = f.loans.find((q) => q.key === k); return `<div class="sl"><div class="t"><span>${d.name}</span><span>${man(l ? l.left : d.amount)}</span></div><small>${l ? `Ayda ${man(l.pay)}, ${l.months} ay qalıb, illik ${num(l.rate, 1)}%` : `${d.months} ay, illik ${num(d.rate * f.rate_mult, 1)}%`}</small><button class="btn sm ${l ? 'soft' : ''} wide" style="margin-top:8px" data-loan="${k}" data-r="${l ? 1 : 0}" ${l && s.money < l.left ? 'disabled' : ''}>${l ? 'Vaxtından əvvəl bağla' : 'Krediti götür'}</button></div>`; }).join('')}</div><div class="box"><h3>Sərmayələr</h3>${f.invests.map((i) => `<div class="kv"><span>${i.name}: ${i.months} ay qalıb</span><b>${man(i.amount)}</b></div>`).join('')}${Object.entries(c.investments).map(([k, d]) => `<div class="sl"><div class="t"><span>${d.name}</span><span>${man(d.amount)}</span></div><small>${d.desc} Müddət ${d.months} ay, qaytarılma ${num(d.low * 100)}–${num(d.high * 100)}%.</small><button class="btn sm wide" style="margin-top:8px" data-inv="${k}" ${s.money < d.amount ? 'disabled' : ''}>Sərmayə qoy</button></div>`).join('')}</div>`;
    else h = f.reports.length ? `<div class="box"><h3>Gəlir və xərc</h3><div class="chart"><canvas id="c1"></canvas></div></div>` + f.reports.slice().reverse().map((r, i) => `<details class="box" ${i ? '' : 'open'}><summary class="kv" style="cursor:pointer"><span>${c.months[r.month]} ${r.year}</span><b class="${r.net >= 0 ? 'up' : 'down'}">${sign(r.net)} ₼</b></summary>${rows(r.income, f.income_names, 'up')}<div class="kv tot"><span>Gəlir</span><b>${man(r.income_total)}</b></div>${rows(r.expense, f.expense_names, '')}<div class="kv tot"><span>Xərc</span><b>${man(r.expense_total)}</b></div><div class="kv"><span>Gələn, gedən, doğulan</span><b>${r.flow.arrived} / ${r.flow.left} / ${r.flow.births}</b></div></details>`).join('') : '<div class="empty">İlk hesabat ayın sonunda hazır olacaq.</div>';
    this.shell('İqtisadiyyat', h, [['now', 'Büdcə'], ['tax', 'Vergi və maliyyə'], ['credit', 'Kredit, sərmayə'], ['rep', 'Hesabatlar']]);
    if (t === 'rep' && f.reports.length) this.chart('c1', 'bar', f.reports.slice(-12).map((r) => mon(c, r.month)), [['Gəlir', f.reports.slice(-12).map((r) => r.income_total), '#2f9a5d'], ['Xərc', f.reports.slice(-12).map((r) => r.expense_total), '#f4623a']]);
    this.bindSliders(); this.on('[data-loan]', 'click', (b) => this.g.act({ action: 'loan', key: b.dataset.loan, repay: b.dataset.r === '1' }, 'cash')); this.on('[data-inv]', 'click', (b) => this.g.act({ action: 'invest', key: b.dataset.inv }, 'cash'));
  }
  slider(kind, k, n, v, lo, hi, st, desc, u) { return `<div class="sl"><label class="t"><span>${n}</span><output class="num">${v}${u}</output></label><input type="range" aria-label="${n}" min="${lo}" max="${hi}" step="${st}" value="${v}" data-sl="${kind}" data-k="${k}" data-u="${u}" style="--p:${(v - lo) / (hi - lo) * 100}%">${desc ? `<small>${desc}</small>` : ''}</div>`; }
  bindSliders() { this.on('[data-sl]', 'input', (e) => { e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%'); e.closest('.sl').querySelector('output').textContent = (e.dataset.sl === 'fund' ? num(+e.value) : e.value) + e.dataset.u; }); this.on('[data-sl]', 'change', (e) => { const v = +e.value; e.blur(); this.g.act(e.dataset.sl === 'fund' ? { action: 'fund', value: v } : { action: e.dataset.sl, key: e.dataset.k, value: v }, 'click'); }); }

  // ---------------------------------------------------------------- əhali
  async p_population() {
    this.tab.population ||= 'all'; const t = this.tab.population, s = this.g.status.stats, c = this.g.catalog; let h = '', q = null;
    if (t === 'all') { const p = await this.g.info('population'); if (this.open !== 'population') return; const mx = Math.max(1, ...p.ages), et = p.edu.reduce((a, b) => a + b, 0) || 1; h = `<div class="box">${[['Əhali', num(s.population)], ['İşləyənlər', num(s.workers)], ['İşsizlik', num(s.unemployment, 1) + '%'], ['Tələbələr', num(s.students)], ['Orta maaş', man(s.avg_wage)], ['Orta sağlamlıq', num(s.health) + '/100'], ['Köçmək istəyi', num(s.attract) + '%']].map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div><div class="box"><h3>Ehtiyacların ödənilməsi</h3>${Object.entries(p.needs).map(([k, v]) => this.need(c.needs[k], v)).join('')}</div><div class="box"><h3>Yaş bölgüsü</h3><div class="demo">${p.ages.map((v, i) => `<div><i style="height:${v / mx * 74}%"></i>${i === 8 ? '80+' : i * 10}</div>`).join('')}</div></div><div class="box"><h3>Təhsil (18+)</h3>${c.edu.map((n, i) => this.need(n.replace(' (magistr+)', ''), Math.round((p.edu[i] || 0) / et * 100), '#2385bd', '%')).join('')}</div><div class="box"><h3>Hərəkət</h3>${[['Bu ay gəldi', p.flow.arrived], ['Bu ay getdi', p.flow.left], ['Bu ay doğuldu', p.flow.births], ['Ümumi məzun', p.counters.graduates]].map(([a, b]) => `<div class="kv"><span>${a}</span><b>${num(b)}</b></div>`).join('')}${Object.keys(p.reasons).length ? `<h3 style="margin-top:12px">Köçmə səbəbləri (ailə)</h3>${Object.entries(p.reasons).map(([a, b]) => `<div class="kv"><span>${esc(a)}</span><b>${b}</b></div>`).join('')}` : ''}</div>`; }
    else { this.cq ||= { q: '', f: 'all', p: 0 }; q = this.cq; const r = await this.g.info('citizens', { q: q.q, filter: q.f, page: q.p }); if (this.open !== 'population') return; h = `<form class="search"><input type="search" placeholder="Ad və ya soyad" aria-label="Sakin axtar" value="${esc(q.q)}"><button class="btn" aria-label="Axtar">${ic('search')}</button></form><div class="chips">${[['all', 'Hamısı'], ['unhappy', 'Narazılar'], ['unemployed', 'İşsizlər'], ['students', 'Təhsil alanlar'], ['children', 'Uşaqlar'], ['seniors', 'Yaşlılar']].map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${q.f === k}">${n}</button>`).join('')}</div><div class="box ppl">${r.items.map((p) => this.person(p, `${p.age} yaş, ${p.job}`)).join('') || '<div class="empty">Uyğun sakin tapılmadı.</div>'}</div><div class="pgr"><button class="ib" data-pg="-1" aria-label="Əvvəlki" ${r.page ? '' : 'disabled'}>${ic('chevron-left')}</button><span class="num">${r.page + 1} / ${r.pages} (${num(r.total)})</span><button class="ib" data-pg="1" aria-label="Növbəti" ${r.page + 1 < r.pages ? '' : 'disabled'}>${ic('chevron-right')}</button></div>`; }
    this.shell('Əhali', h, [['all', 'Ümumi'], ['list', 'Sakinlər']]); this.people(); this.on('[data-f]', 'click', (b) => { q.f = b.dataset.f; q.p = 0; this.render(); }); this.on('[data-pg]', 'click', (b) => { q.p += +b.dataset.pg; this.render(); }); this.on('form', 'submit', (f, e) => { e.preventDefault(); q.q = $('input', f).value; q.p = 0; $('input', f).blur(); this.render(); });
  }
  need(n, v, c, u = '') { return `<div class="need"><span>${n}</span>${bar(v, c || heat(v))}<b>${v}${u}</b></div>`; }
  person(p, sub) { return `<button data-c="${p.id}">${avatar(p.id, p.name)}<span><b>${esc(p.name)}</b><small>${esc(sub)}</small></span><i class="hap" style="font-style:normal;color:${heat(p.hap)}">${p.hap}%</i></button>`; }
  /** Avtobus xətləri: dayanacaq panelində siyahı, yeni xətt və silmə */
  /** Turist marşrutu: görməli yerləri sıra ilə seçin, turist avtobusu o yolla gedir */
  tourBox(b) {
    const W = this.g.world, cat = this.g.catalog.buildings, cur = this.g.status?.v28?.tour || [], box = document.createElement('div'); box.className = 'box tail';
    box.innerHTML = `<h3>${ic('map-pin')} Turist marşrutu</h3><p>${cur.length ? `${cur.length} dayanacaq${cur.includes(b.id) ? ' · bu yer marşrutdadır' : ''}` : 'Hələ marşrut yoxdur.'}</p><button class="btn soft wide" data-tour>${ic('route')} Marşrutu düzəlt</button>`;
    this.el.querySelector('.pic').after(box);
    box.querySelector('[data-tour]').onclick = () => { const all = (W.list || []).filter((q) => cat[q.type]?.attract || cat[q.type]?.leisure), pick = [...cur].filter((i) => all.some((q) => q.id === i));
      const m = this.ui.modal(`<div class="hd">${ic('map-pin')}<div><h2>Turist marşrutu</h2><p>Yerləri gediş sırası ilə seçin (2–8)</p></div></div><div class="ct" data-l></div>`);
      const draw = () => { m.querySelector('[data-l]').innerHTML = all.map((q) => { const i = pick.indexOf(q.id); return `<button class="btn ${i >= 0 ? 'go' : 'soft'} wide" data-q="${q.id}" style="margin:3px 0;justify-content:flex-start">${i >= 0 ? (i + 1) + '. ' : ''}${esc(cat[q.type].name)}</button>`; }).join('') + `<button class="btn go wide" data-ok style="margin-top:10px" ${pick.length < 2 ? 'disabled' : ''}>${ic('check')} Yadda saxla</button><button class="btn soft wide" data-k="x" style="margin-top:6px">Bağla</button>`;
        m.querySelectorAll('[data-q]').forEach((x) => { x.onclick = () => { const id = +x.dataset.q, i = pick.indexOf(id); if (i >= 0) pick.splice(i, 1); else if (pick.length < 8) pick.push(id); draw(); }; });
        m.querySelector('[data-ok]').onclick = async () => { try { await this.g.act({ action: 'tour', stops: pick }, 'build'); this.ui.close(); this.ui.toast('Turist marşrutu yaradıldı.', 'map-pin'); } catch (e) { this.ui.error(e); } };
        m.querySelector('[data-k=x]').onclick = () => this.ui.close(); };
      draw(); };
  }
  /** Abidə: fiqur, postament və lövhədəki yazı */
  monBox(b) {
    const cur = this.g.status?.v27?.mon?.[b.id] || { fig: 0, ped: 0, text: '' }, rk = this.g.status?.v28?.rank?.[0] || 0, F = ['Atlı', 'Kitab oxuyan qız', 'Uçan qağayılar', 'Abstrakt halqa', 'Neft buruğu', ...(rk >= 2 ? ['Qızıl şir'] : [])], P = ['Daş', 'Mərmər', 'Bürünc lövhəli', ...(rk >= 1 ? ['Qızıl lövhəli'] : [])], box = document.createElement('div'); box.className = 'box'; let fig = cur.fig, ped = cur.ped;
    const chips = (A, v, k) => A.map((t, i) => `<button class="btn sm ${i === v ? 'go' : 'soft'}" data-${k}="${i}" style="margin:2px">${esc(t)}</button>`).join('');
    const draw = () => { box.innerHTML = `<h3>${ic('landmark')} Abidə</h3>${cur.text ? `<div class="say">«${esc(cur.text)}»</div>` : ''}<p style="margin:6px 0 4px">Fiqur</p><div>${chips(F, fig, 'mf')}</div><p style="margin:8px 0 4px">Postament</p><div>${chips(P, ped, 'mp')}</div><input data-mt maxlength="80" value="${esc(cur.text)}" placeholder="Lövhədəki yazı" style="width:100%;padding:10px;border-radius:10px;border:1px solid #c9ced4;margin:10px 0 8px"><button class="btn go wide" data-ms>${ic('check')} Yadda saxla</button>`;
      box.querySelectorAll('[data-mf]').forEach((x) => { x.onclick = () => { fig = +x.dataset.mf; const t = box.querySelector('[data-mt]').value; cur.text = t; draw(); }; });
      box.querySelectorAll('[data-mp]').forEach((x) => { x.onclick = () => { ped = +x.dataset.mp; const t = box.querySelector('[data-mt]').value; cur.text = t; draw(); }; });
      box.querySelector('[data-ms]').onclick = async () => { try { await this.g.act({ action: 'monument', bid: b.id, fig, ped, text: box.querySelector('[data-mt]').value }, 'build'); this.ui.toast('Abidə yeniləndi.', 'landmark'); } catch (e) { this.ui.error(e); } }; };
    draw(); this.el.querySelector('.pic').after(box);
  }
  lineBox(b) {
    const L = this.g.status?.lines || [], st = (this.g.world.list || []).filter((q) => q.type === 'bus' || q.type === 'busterminal'), box = document.createElement('div'); box.className = 'box';
    box.innerHTML = `<h3>${ic('route')} Avtobus xətləri</h3>` + (L.length ? L.map((l) => `<div class="kv"><span><i style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${l.color};margin-right:6px"></i>${esc(l.name)} · ${l.stops.length} dayanacaq</span><span>gündə ~${num(l.riders)} sərnişin <button class="btn sm soft" data-ldel="${l.id}">Sil</button></span></div>`).join('') : '<p>Hələ xətt yoxdur. Xətt olanda avtobuslar ancaq onunla gedir və hər dayanacaqda dayanır.</p>') + (st.length > 1 ? `<button class="btn go wide" data-lnew>${ic('plus')} Yeni xətt</button>` : '<p>Xətt üçün ən azı 2 dayanacaq tikin.</p>');
    this.el.querySelector('.pic').after(box);
    box.querySelectorAll('[data-ldel]').forEach((x) => { x.onclick = () => this.g.act({ action: 'busline', op: 'del', id: +x.dataset.ldel }, 'click').catch((e) => this.ui.error(e)); });
    const nb = box.querySelector('[data-lnew]'); if (nb) nb.onclick = () => { const pick = []; const m = this.ui.modal(`<div class="hd">${ic('route')}<div><h2>Yeni avtobus xətti</h2><p>Dayanacaqları gediş sırası ilə seçin</p></div></div><div class="ct"><input id="lnm" maxlength="24" placeholder="${L.length + 1} nömrəli xətt" style="width:100%;padding:10px;border-radius:10px;border:1px solid #c9ced4;margin-bottom:8px">${st.map((q) => `<button class="btn soft wide" data-lst="${q.id}" style="margin:3px 0;justify-content:flex-start"><b data-n></b> ${esc(q.name || this.g.catalog.buildings[q.type].name)} · ${q.x}, ${q.z}</button>`).join('')}<button class="btn go wide" data-lok>Xətti yarat</button></div>`);
      m.querySelectorAll('[data-lst]').forEach((x) => { x.onclick = () => { const id = +x.dataset.lst, i = pick.indexOf(id); if (i >= 0) pick.splice(i, 1); else pick.push(id); m.querySelectorAll('[data-lst]').forEach((y) => { const k = pick.indexOf(+y.dataset.lst); y.querySelector('[data-n]').textContent = k >= 0 ? (k + 1) + '.' : ''; y.classList.toggle('go', k >= 0); }); }; });
      m.querySelector('[data-lok]').onclick = async () => { try { await this.g.act({ action: 'busline', op: 'add', stops: pick, name: m.querySelector('#lnm').value.trim() }, 'build'); this.ui.close(); this.ui.toast('Avtobus xətti yaradıldı.', 'route'); } catch (e) { this.ui.error(e); } }; };
  }

  people() { this.on('[data-c]', 'click', (b) => this.show('citizen', +b.dataset.c)); }

  // ---------------------------------------------------------------- yaradılmış personajlar
  pic(sid, name) { return `<span class="simpic">${esc(name[0])}<img alt="" src="/api/sims/${sid}/portrait" onerror="this.remove()"></span>`; }
  async p_sims() {
    const r = await this.g.info('sims'); if (this.open !== 'sims') return; this.shell('Personajlar', `<div class="two"><button class="btn go" data-new>${ic('user-plus')} Yarat</button><button class="btn soft" data-gal>${ic('folder-open')} Sakinlərim</button></div>${r.items.length ? `<p style="color:var(--mute);font-size:13px">${r.items.length} / ${r.max} personaj bu şəhərdə yaşayır. Gündəlik qərarlarını özləri verirlər.</p><div class="box ppl">${r.items.map((s) => `<button data-c="${s.cid}">${this.pic(s.sid, s.name)}<span><b>${esc(s.name)}</b><small>${s.now ? esc(s.now.t) : esc(s.job)}</small></span><em style="font-style:normal;font-weight:700;color:${heat(s.hap)}">${s.hap}%</em></button>`).join('')}</div>` : '<div class="empty">Bu şəhərdə hələ sizin yaratdığınız personaj yoxdur. Personaj yaradın və boş evə köçürün: özü iş tapacaq, dost qazanacaq və gününü seçəcək.</div>'}`); this.people(); this.on('[data-new]', 'click', () => this.g.openSims(true)); this.on('[data-gal]', 'click', () => this.g.openSims());
  }
  /** Ticarət binası: yaradılmış personaj onu alıb öz biznesi kimi idarə edir */
  async bizBox(b) {
    const own = this.g.status.business?.[b.id], P = { low: 'Ucuz', normal: 'Orta', high: 'Baha' }, TH = ['Ailə kafesi', 'Çayxana', 'Gözəllik salonu', 'Kitab mağazası', 'Şirniyyat evi', 'Texnika mağazası', 'Gül evi', 'Pizza evi', 'Çörəkxana', 'Moda evi', 'Restoran', 'Bərbərxana', 'Avtosalon'];
    let sims = []; try { sims = (await this.g.info('sims')).items.filter((q) => q.age >= 18); } catch { /* yoxdur */ } if (this.open !== 'building' || (!own && !sims.length)) return;
    const who = own && sims.find((q) => q.cid === own.cid), el = document.createElement('div'); el.className = 'box';
    el.innerHTML = `<h3>${ic('store')} ${own ? `Biznes: ${esc(own.theme)}` : 'Personajın biznesi'}</h3>${own ? `<div class="kv"><span>Sahibi</span><b>${esc(who?.name || '')}</b></div><div class="kv"><span>Ümumi qazanc</span><b>${man(own.profit)}</b></div>` : `<p style="font-size:13px">Personajınız bu binanı alıb öz biznesini aça bilər. Qiyməti: binanın dəyərinin 40%-i, personajın öz pulundan.</p><label>Sahibi<select data-bo>${sims.map((q) => `<option value="${q.cid}">${esc(q.name)}</option>`).join('')}</select></label>`}
<label>Növü<select data-bt>${TH.map((t) => `<option ${own?.theme === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Qiymətlər<select data-bp>${Object.entries(P).map(([k, n]) => `<option value="${k}" ${(own?.price || 'normal') === k ? 'selected' : ''}>${n}${k === 'low' ? ': çox müştəri, az qazanc' : k === 'high' ? ': az müştəri, çox qazanc' : ''}</option>`).join('')}</select></label><button class="btn go wide" data-bz>${own ? 'Yadda saxla' : 'Biznesi aç'}</button>`;
    const body = $('.body', this.el), tail = body?.querySelector('.tail'); if (tail) body.insertBefore(el, tail); else body?.append(el);
    $('[data-bz]', el).onclick = async () => { const r = await this.g.act({ action: 'business', bid: b.id, cid: own ? own.cid : +$('[data-bo]', el).value, theme: $('[data-bt]', el).value, price: $('[data-bp]', el).value }, 'cash'); if (r) this.show('building', b.id); };
  }
  simCard(c) {
    const s = c.sim, T = this.g.life.traits, n = this.g.catalog.needs, t = this.tab.citizen ||= 'now', day = (d) => { const q = this.g.status.day - d; return q <= 0 ? 'Bu gün' : q === 1 ? 'Dünən' : `${q} gün əv.`; }; let h = `<div class="simhead">${this.pic(s.sid, c.name)}<div><h3 style="font-size:18px">${esc(c.name)}</h3><p style="color:var(--mute)">${c.age} yaş. ${esc(s.job)}</p><div class="chips">${s.traits.map((q) => `<span title="${esc(T[q][1])}">${T[q][0]}</span>`).join('')}</div></div></div>`;
    if (t === 'now' && c.home) { const a = this.g.world.life.access?.(c.home), st = a != null && (this.g.status?.streets || []).find((q) => q[1].includes(a)); if (st) h += `<div class="kv"><span>${ic('signpost')} Ünvan</span><span>${esc(st[0])}</span></div>`; }
    if (t === 'now') h += `<div class="say">${s.now ? `${esc(s.now.t)}${s.now.b && s.now.b !== c.home && this.g.world.byId.get(s.now.b) ? `. ${esc(this.g.catalog.buildings[this.g.world.byId.get(s.now.b).type]?.name || '')}` : ''}` : 'Yeni evinə yerləşir'}</div><div class="box"><h3>Şəxsi ehtiyaclar</h3>${[['Enerji', s.energy], ['Ünsiyyət', s.social], ['Əyləncə', s.fun]].map(([a, v]) => this.need(a, Math.round(v))).join('')}<div class="kv"><span>Ümumi məmnunluq</span><b style="color:${heat(c.hap)}">${c.hap}%</b></div></div><div class="box"><h3>Bu gün nə seçə bilər</h3>${s.likely.map(([a, v]) => `<div class="kv"><span>${esc(a)}</span><b>${v}%</b></div>`).join('')}<p style="margin-top:6px">Ehtimallar xarakterdən, hobbidən, hava və əhvaldan, şəhərdə işləyən yerlərdən asılıdır.</p></div>${s.rank ? `<div class="box"><h3>Karyera: ${s.rank}</h3>${bar(s.perf)}<div class="kv"><span>Aylıq maaş</span><b>${man(c.income)}</b></div><div class="kv"><span>Yığdığı pul</span><b>${man(s.money)}</b></div></div>` : ''}`;
    else if (t === 'rel') h += s.rel.length ? `<div class="box ppl">${s.rel.map((q) => `<button data-c="${q.id}">${avatar(q.id, q.name)}<span><b>${esc(q.name)}</b><small>${q.s}</small>${bar(Math.abs(q.v), q.v < 0 ? 'var(--bad)' : q.v > 60 ? 'var(--leaf)' : 'var(--saf)')}</span></button>`).join('')}</div>` : '<div class="empty">Hələ heç kimlə tanış olmayıb.</div>';
    else if (t === 'fam') { const R = (k) => s.rel.filter((q) => q.s === k), row = (l, title) => l.length ? `<div class="tree-row"><small>${title}</small><div>${l.map((q) => `<button data-c="${q.id}">${avatar(q.id, q.name)}<b>${esc(q.name)}</b></button>`).join('')}</div></div>` : '', CAR = { sedan: ['Sedan', 14000], hatch: ['Hetçbek', 9000], suv: ['Krossover', 22000], sport: ['İdman maşını', 38000] };
      h += `<div class="box tree">${row(R('Valideyn'), 'Valideynlər')}<div class="tree-row"><small>Özü və cütü</small><div><button>${avatar(c.id, c.name)}<b>${esc(c.name)}</b></button>${[...R('Həyat yoldaşı'), ...R('Sevgili')].map((q) => `<button data-c="${q.id}">${avatar(q.id, q.name)}<b>${esc(q.name)}</b></button>`).join('')}</div></div>${row(R('Övlad'), 'Övladlar')}${row(R('Bacı-qardaş'), 'Bacı-qardaş')}${!s.rel.some((q) => ['Valideyn', 'Övlad', 'Həyat yoldaşı', 'Sevgili', 'Bacı-qardaş'].includes(q.s)) ? '<p style="color:var(--mute)">Hələ ailə bağı yoxdur. Ailəni personaj redaktorunda qurmaq olar, sevgi isə şəhərdə öz-özünə yaranır.</p>' : ''}</div>
<div class="box"><h3>${ic('car')} Maşın</h3>${s.car ? `<p><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${s.car.color};vertical-align:-2px"></span> ${CAR[s.car.model][0]}. Evin həyətində dayanır.</p>` : c.age >= 18 ? `<p style="font-size:13px">Personajın pulu: <b>${man(s.money)}</b></p><label>Model<select data-cm>${Object.entries(CAR).map(([k, [n, p]]) => `<option value="${k}">${n}, ${man(p)}</option>`).join('')}</select></label><label>Rəng<input type="color" data-cc value="#c0392b"></label><button class="btn go wide" data-car>Maşın al</button>` : '<p>18 yaşdan sonra maşın almaq olar.</p>'}</div>
${s.biz?.length ? `<div class="box"><h3>${ic('store')} Biznesləri</h3>${s.biz.map((q) => `<div class="kv"><span>${esc(q.theme)}</span><b>${man(q.profit)}</b></div>`).join('')}</div>` : ''}${s.finds?.length ? `<div class="box"><h3>${ic('gem')} Tapıntılar</h3>${s.finds.map(([k, n]) => `<div class="kv"><span>${esc(n)}</span><button class="btn soft" data-don="${k}">${ic('landmark')} Muzeyə ver</button></div>`).join('')}</div>` : ''}`; }
    else if (t === 'log') h += `<div class="box">${s.log.map((l) => `<div class="day"><small>${day(l.d)}</small><span>${esc(l.t)}${l.n ? ` <em>${esc(l.n)} ilə</em>` : ''}</span></div>`).join('')}</div>`;
    else h += `<div class="box"><h3>Şəhər ehtiyacları</h3>${Object.entries(c.needs).map(([k, v]) => this.need(n[k], v)).join('')}</div><div class="box">${[['Təhsil', c.edu], ['Hobbi', s.hobby], ['Həyat tərzi', s.style], ['Karyera istəyi', s.career], ['Sağlamlıq', c.health + '/100'], ['Şəhərdə', c.since ? c.since + ' ay' : 'Bu ay gəlib']].map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div><div class="two"><button class="btn soft" data-ed="${s.sid}">${ic('pencil')} Görünüşü</button><button class="btn red" data-out="${c.id}">Şəhərdən köçür</button></div>`;
    h = h.replace('</div></div></div>', '</div></div></div>' + (c.home ? `<button class="btn go wide" data-in="${c.id}">${ic('house')} Evinə gir</button>` : '')); h += `<div class="two">${c.home ? `<button class="btn soft" data-go="${c.home}">${ic('house')} Evi</button>` : ''}<button class="btn soft" data-fo="${c.id}">${ic('footprints')} İzlə</button></div>`;
    this.shell('Personaj', h, [['now', 'İndi'], ['rel', 'Münasibət'], ['fam', 'Ailə'], ['log', 'Gündəlik'], ['more', 'Daha çox']]); this.on('[data-don]', 'click', (b) => this.g.act({ action: 'donate', cid: c.id, key: b.dataset.don }, 'cash').then(() => this.show('citizen', c.id))); this.on('[data-car]', 'click', async () => { const r = await this.g.act({ action: 'car', cid: c.id, model: $('[data-cm]', this.el).value, color: $('[data-cc]', this.el).value }, 'cash'); if (r) this.show('citizen', c.id); }); this.people(); this.on('[data-go]', 'click', (b) => this.g.goBuilding(+b.dataset.go)); this.on('[data-in]', 'click', (b) => this.g.home.open(+b.dataset.in)); this.on('[data-fo]', 'click', () => this.g.followSim(c)); this.on('[data-ed]', 'click', (b) => this.g.editSim(+b.dataset.ed));
    this.on('[data-out]', 'click', async () => { if (await this.ui.confirm(`${c.name} şəhərdən köçürülsün?`, 'Münasibətləri və karyera uğurları silinəcək. Personaj qalereyada qalır.', 'Bəli, köçür', 'log-out')) { if (await this.g.act({ action: 'sim_out', cid: c.id }, 'click')) { this.g.castRefresh(); this.show('sims'); } } });
  }
  async p_citizen() {
    const c = await this.g.info('citizen', { id: this.arg }); if (this.open !== 'citizen') return; const n = this.g.catalog.needs;
    if (c.sim) return this.simCard(c); this.shell('Sakin', `<div class="who">${avatar(c.id, c.name)}<div><h3>${esc(c.name)}</h3><p>${c.age} yaş, ${esc(c.job)}</p><div class="chips" style="margin-top:6px"><span class="chip">${esc(c.trait)}</span>${c.leaving ? '<span class="chip bad">Köçməyi düşünür</span>' : ''}</div></div></div><div class="say">${esc(c.thought)}</div><div class="box"><h3>Məmnunluq: <span style="color:${heat(c.hap)}">${c.hap}%</span></h3>${Object.entries(c.needs).map(([k, v]) => this.need(n[k], v)).join('')}</div><div class="box">${[['Təhsil', c.edu], ['Aylıq gəlir', c.income ? man(c.income) : 'Yoxdur'], ['Sağlamlıq', c.health + '/100'], ['İşə yol', c.commute === null ? 'Yoxdur' : c.commute + ' dəq'], ['Şəhərdə', c.since ? c.since + ' ay' : 'Bu ay gəlib']].map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>${c.life?.length ? `<div class="box"><h3>${ic('scroll-text')} Həyat yolu</h3>${c.life.map((e) => `<div class="kv"><span>${esc(e.when)}</span><b>${esc(e.text)}</b></div>`).join('')}</div>` : ''}${c.family.length ? `<div class="box ppl"><h3>Ailəsi</h3>${c.family.map((f) => `<button data-c="${f.id}">${avatar(f.id, f.name)}<span><b>${esc(f.name)}</b><small>${f.age} yaş</small></span></button>`).join('')}</div>` : ''}<div class="two">${c.home ? `<button class="btn soft" data-go="${c.home}">${ic('house')} Evi</button>` : ''}${c.work ? `<button class="btn soft" data-go="${c.work}">${ic('briefcase')} İş, təhsil</button>` : ''}</div>`); this.people(); this.on('[data-go]', 'click', (b) => this.g.goBuilding(+b.dataset.go));
  }

  // ---------------------------------------------------------------- bina
  async p_ruin() {
    const r = this.g.world.ruins.find((q) => q.rid === this.arg); if (!r) return this.close(); const c = this.g.catalog, d = c.buildings[r.ruinOf], why = { fire: 'Yanğında yanıb', quake: 'Zəlzələdə uçub' }[r.cause] || 'Dağılıb';
    this.g.world.focus((r.x + r.size / 2) * 10, (r.z + r.size / 2) * 10, 140);
    this.shell('Xarabalıq', `<div class="box"><h3>${esc(d.name)}</h3><p>${why}. Yerində başqa heç nə tikmək olmur.</p></div><div class="box"><div class="kv"><span>Bərpa</span><b>${man(r.cost)}</b></div><div class="kv"><span>Təmizləmə</span><b>${man(r.clear)}</b></div></div><div class="two"><button class="btn soft" data-k="clear" ${r.clear > this.g.status.money ? 'disabled' : ''}>${ic('trash-2')} Təmizlə</button><button class="btn go" data-k="restore" ${r.cost > this.g.status.money ? 'disabled' : ''}>${ic('wrench')} Bərpa et</button></div>`);
    this.el.querySelectorAll('[data-k]').forEach((btn) => btn.onclick = async () => { const k = btn.dataset.k; const x = await this.g.act({ action: k === 'restore' ? 'restore' : 'ruin_clear', id: r.rid }); if (!x) return; this.g.sound.play(k === 'restore' ? 'cash' : 'click'); if (x.bid) this.show('building', x.bid); else this.close(); });
  }
  async p_building() {
    const b = await this.g.info('building', { id: this.arg }); if (this.open !== 'building') return; const c = this.g.catalog, w = this.g.world.byId.get(b.id); if (!w) return this.close(); const r = b.service?.radius || 0; this.g.world.select(w, r * (1 + 0.15 * (b.level - 1)));
    const fl = FLAG.filter(([f]) => b.flags & f).map(([, n, k]) => `<span class="chip ${k}">${n}</span>`).join(''); const ev = b.env, money = b.shop || b.output || b.beds;
    this.shell(esc(b.name), `<div class="pic"><img alt="" src="${this.g.thumbs[b.type] || ''}"><div class="stars">${Array.from({ length: b.maxlevel }, (_, i) => `<svg class="ic ${i < b.level ? '' : 'off'}"><use href="#i-star"/></svg>`).join('')}</div></div><div class="chips">${fl || '<span class="chip ok">Normal işləyir</span>'}<span class="chip">${esc(b.policy)}</span></div><p style="color:var(--mute);font-size:13px">${esc(b.desc)}</p><div class="box">${b.homes ? `<div class="kv"><span>Sakinlər</span><b>${b.residents} / ${b.homes}</b></div>` : ''}${b.jobs ? `<div class="kv"><span>İşçilər</span><b>${b.workers} / ${b.jobs}</b></div>` : ''}${b.service ? `<div class="kv"><span>Tutum</span><b>${num(b.service.capacity)}${b.service.students ? ` (${b.service.students} təhsil alır)` : ''}</b></div><div class="kv"><span>Təsir radiusu</span><b>${b.service.radius} kafel</b></div>` : ''}${b.gen[0] ? `<div class="kv"><span>Elektrik hasilatı</span><b>${num(b.gen[0])} kVt</b></div>` : ''}${b.gen[1] ? `<div class="kv"><span>Su hasilatı</span><b>${num(b.gen[1])} m³</b></div>` : ''}${money ? `<div class="kv"><span>Aylıq dövriyyə</span><b>${man(b.income)}</b></div>` : ''}<div class="kv"><span>Saxlama xərci</span><b>${man(b.upkeep)} / ay</b></div><div class="kv"><span>Elektrik və su sərfiyyatı</span><b>${b.power} kVt, ${b.water} m³</b></div>${b.homes ? '' : `<div class="kv"><span>Səmərəlilik</span><b>${b.eff}%</b></div>${bar(b.eff, heat(b.eff))}`}</div>${b.jobs && b.vac_by.some((v) => v) ? `<div class="box"><h3>Boş iş yerləri</h3>${c.edu.map((n, i) => b.jobs_by[i] ? `<div class="kv"><span>${n}</span><b>${b.vac_by[i]} / ${b.jobs_by[i]}</b></div>` : '').join('')}</div>` : ''}${b.needs ? `<div class="box"><h3>Sakinlərin məmnunluğu: <span style="color:${heat(b.happiness)}">${b.happiness}%</span></h3>${Object.entries(b.needs).map(([k, v]) => this.need(c.needs[k], v)).join('')}</div>` : ''}<div class="box"><h3>Məkan</h3>${[['Torpaq dəyəri', ev.land], ['Çirklənmə', ev.poll], ['Cinayət', ev.crime], ['Məktəb əhatəsi', ev.school], ['Səhiyyə əhatəsi', ev.health], ['Polis əhatəsi', ev.police], ['Yanğın əhatəsi', ev.fire], ['Nəqliyyat əhatəsi', ev.transit]].map(([n, v], i) => this.need(n, v, i === 1 || i === 2 ? heat(100 - v * 1.5) : null)).join('')}</div>${b.upgrade ? `<button class="btn go" data-up>${ic('circle-arrow-up')} ${b.level + 1}-ci səviyyəyə qaldır: ${man(b.upgrade)}</button>` : ''}<div class="two"><button class="btn soft" data-fo>${ic('camera')} Fasada bax</button>${b.inside ? `<button class="btn go" data-vin>${ic('door-open')} İçəri bax</button>` : ''}<button class="btn soft" data-re>${ic('pencil')} Ad ver</button>${b.cityhall ? '' : `<button class="btn soft" data-to>${ic('power')} ${b.off ? 'İşə sal' : 'Dayandır'}</button><button class="btn soft" data-mv>${ic('move')} Yerini dəyiş (${short(Math.max(200, Math.round(this.g.ui.cost(this.g.catalog.buildings[b.type]?.cost || 0) * 0.1)))} ₼)</button><button class="btn red" data-de>${ic('hammer')} Sök (+${short(b.refund)} ₼)</button>`}</div>${b.service ? `<button class="btn soft wide" data-ov="${SERVICE_OV[b.service.kind]}">${ic('layers')} Əhatə xəritəsi</button>` : ''}`);
    const treasure=this.g.status.secret11;
    if(treasure?.active&&treasure.step<3&&!this.g.guest){
      const card=document.createElement('div');card.className='box';
      card.innerHTML='<button class="btn go wide" data-find11>İzi axtar · '+(treasure.step+1)+' / 3</button><button class="btn soft wide" data-clue11 style="margin-top:6px">İpucuna qayıt</button>';
      this.el.querySelector('.pic').after(card);
      card.lastChild.onclick=()=>this.show('secret11');
      card.firstChild.onclick=async()=>{
        const r=await this.g.act({action:'secret11',op:'search',n:treasure.n,step:treasure.step,bid:b.id},'click');
        if(r&&this.open==='building'&&this.arg===b.id)this.show('secret11');
      };
    }
    if(b.game11){
      const card=document.createElement('div');card.className='box';
      card.innerHTML=`<button data-play11 class="btn go wide" ${b.off||b.game11.done?'disabled':''}>${b.off?'Binanı işə sal':b.game11.done?'Bu gün tamamlandı':'Oyna · +'+b.game11.prize+' ₼'}</button><p>${b.game11.count} / 3 · ${b.game11.tour.map(x=>esc(x)).join(" · ")}<br>Eyni gündə üçü də tamamlansa, +500 ₼.</p>`;
      this.el.querySelector('.pic').after(card);
      card.firstChild.onclick=()=>venue11(this.g,b);
    }
    if (c.buildings[b.type]?.cat === 'commerce') this.bizBox(b);
    if (b.type === 'bus' || b.type === 'busterminal') this.lineBox(b);
    if (b.type === 'monument') this.monBox(b);
    if (b.flags & 16) { const fb = document.createElement('div'); fb.className = 'box'; fb.innerHTML = `<h3>${ic('flame')} Yanğın!</h3><p>Vertolyotu özünüz idarə edin və suyu alovun üstünə atın.</p><button class="btn red wide" data-heli>${ic('droplets')} Vertolyotla söndür</button>`; this.el.querySelector('.pic').after(fb); fb.querySelector('[data-heli]').onclick = () => import('./game28.js').then((m) => m.startHeli(this.g, this.g.world.byId.get(b.id) || b)); }
    if (c.buildings[b.type]?.attract || c.buildings[b.type]?.leisure) this.tourBox(b);
    { const pb = document.createElement('div'); pb.innerHTML = `${b.people.length ? `<div class="box ppl"><h3>${b.homes ? 'Burada yaşayır' : 'Burada işləyir'}</h3>${b.people.map((p) => this.person(p, p.age + ' yaş')).join('')}</div>` : ''}`; const pe = pb.firstElementChild; if (pe) { pe.classList.add('tail'); this.el.querySelector('.body')?.appendChild(pe); } }
    if (b.floors?.length) { const bx = document.createElement('div'); bx.className = 'box floors tail'; bx.innerHTML = `<h3>${ic('building')} Mərtəbələr</h3>` + b.floors.map((F, i) => `<div class="fl"><span class="n">${b.floors.length - i}</span>${F.map((h) => h.mine != null ? `<button class="fh mine" data-fl="${h.mine}">${ic('house')} ${esc(h.name)} · ${h.n}</button>` : `<span class="fh">${esc(h.name)} · ${h.n}${h.kids ? ' ' + ic('baby') : ''}</span>`).join('')}</div>`).reverse().join(''); this.el.querySelector('.body')?.appendChild(bx); }
    buildingTools(this,b,w);
    const A = (o, s) => this.g.act({ ...o, bid: b.id }, s); this.on('[data-up]', 'click', () => A({ action: 'upgrade' }, 'build')); this.on('[data-to]', 'click', () => A({ action: 'toggle' }, 'click')); this.on('[data-mv]', 'click', () => this.g.startMove(b)); this.on('[data-fo]', 'click', () => { this.close(); this.g.unfollow(); this.g.world.frontage(w); }); this.on('[data-vin]', 'click', () => this.g.home.openVenue(b.id)); this.on('[data-fl]', 'click', (e) => this.g.home.open(+e.dataset.fl)); this.on('[data-ov]', 'click', (e) => this.g.overlay(e.dataset.ov)); this.people();
    this.on('[data-re]', 'click', () => { const m = this.ui.modal(`<form class="ct"><h2>Binaya ad verin</h2><label class="field">Ad<input maxlength="28" value="${b.name === b.kind ? '' : esc(b.name)}" placeholder="${esc(b.kind)}"></label><button class="btn go">Yadda saxla</button></form>`); $('form', m).onsubmit = (e) => { e.preventDefault(); const v = $('input', m).value; this.ui.close(); A({ action: 'rename', name: v }, 'click'); }; }); this.on('[data-de]', 'click', () => this.g.demolish([[w.x, w.z]]));
  }

  // ---------------------------------------------------------------- statistika
  async p_stats() {
    const h = await this.g.info('history'); if (this.open !== 'stats') return; this.tab.stats ||= 'city'; const t = this.tab.stats, q = this.g.status.stats, c = this.g.catalog; const L = h.slice(-36), lab = L.map((r) => `${mon(c, r.m)} ${String(r.y).slice(2)}`);
    const G = { city: [['Əhali', [['Əhali', 'population', '#2385bd']]], ['Məmnunluq və sağlamlıq', [['Məmnunluq', 'happiness', '#2f9a5d'], ['Sağlamlıq', 'health', '#c9538a'], ['Təhsil', 'edu_index', '#2385bd']]], ['Problemlər', [['Tıxac', 'traffic', '#f4623a'], ['Çirklənmə', 'pollution', '#7a6a4f'], ['Cinayət', 'crime', '#3f5aa0'], ['İşsizlik', 'unemployment', '#d9a012']]]], money: [['Xəzinə', [['Xəzinə', 'money', '#2f9a5d']]], ['Gəlir və xərc', [['Gəlir', 'income', '#2f9a5d'], ['Xərc', 'expense', '#f4623a']]], ['Şəhər məhsulu', [['Məhsul', 'gdp', '#2385bd']]], ['Turistlər', [['Gündəlik turist', 'tourists', '#c9538a']]]], util: [['Elektrik', [['Hasilat', 'power_supply', '#d9a012'], ['Tələbat', 'power_demand', '#f4623a']]], ['Su', [['Hasilat', 'water_supply', '#2b8fd0'], ['Tələbat', 'water_demand', '#f4623a']]]] }[t];
    const now = { city: [['Tıxac', num(q.traffic) + '/100'], ['Orta yol vaxtı', num(q.commute) + ' dəq'], ['Çirklənmə', num(q.pollution) + '/100'], ['Cinayət', num(q.crime) + '/100'], ['Təhsil indeksi', num(q.edu_index) + '/100'], ['İctimai nəqliyyat payı', num(q.transit_share) + '%']], money: [['Aylıq balans', sign(q.net) + ' ₼'], ['Gündəlik turist', num(q.tourists)], ['İqtisadi indeks', num(q.econ, 1)]], util: [['Elektrik', `${num(q.power_demand)} / ${num(q.power_supply)} kVt`], ['Su', `${num(q.water_demand)} / ${num(q.water_supply)} m³`]] }[t];
    this.shell('Statistika', `<div class="box"><h3>İndi</h3>${now.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>` + (L.length < 2 ? '<div class="empty">Qrafiklər iki ay bağlanandan sonra görünəcək.</div>' : G.map(([n], i) => `<div class="box"><h3>${n}</h3><div class="chart"><canvas id="g${i}"></canvas></div></div>`).join('')), [['city', 'Şəhər'], ['money', 'Maliyyə'], ['util', 'Kommunal']]); if (L.length > 1) G.forEach(([, s], i) => this.chart('g' + i, 'line', lab, s.map(([n, k, col]) => [n, L.map((r) => r[k]), col])));
  }
  chart(id, type, labels, sets) { const cv = document.getElementById(id); if (!cv || !window.Chart) return; Chart.defaults.font.family = 'Onest'; Chart.defaults.color = '#55717a'; this.charts.push(new Chart(cv, { type, data: { labels: labels.map(T), datasets: sets.map(([label, data, c]) => ({ label: T(label), data, borderColor: c, backgroundColor: type === 'bar' ? c : c + '22', fill: sets.length === 1 && type === 'line', tension: 0.35, pointRadius: 0, pointHitRadius: 14, borderWidth: type === 'bar' ? 0 : 2.5, borderRadius: 4 })) }, options: { animation: false, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: sets.length > 1, labels: { boxWidth: 10, boxHeight: 10, font: { size: 11.5, weight: 600 } } }, tooltip: { backgroundColor: '#0b2f38', callbacks: { label: (x) => ` ${x.dataset.label}: ${num(x.parsed.y, Math.abs(x.parsed.y) < 100 && x.parsed.y % 1 ? 1 : 0)}` } } }, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 7, maxRotation: 0, font: { size: 11 } } }, y: { border: { display: false }, grid: { color: '#e3edeb' }, ticks: { maxTicksLimit: 5, font: { size: 11 }, callback: (v) => short(v) } } } } })); }

  // ---------------------------------------------------------------- tədqiqat
  async p_research() {
    const r = this.g.status.research, R = this.g.catalog.research, now = r.now && R[r.now], free = r.progress;
    this.shell('Tədqiqat və inkişaf', `<div class="box"><h3>${now ? esc(now.name) : 'Tədqiqat seçin'}</h3>${now ? `<p>${esc(now.desc)}</p><div style="margin:10px 0 6px">${bar(free / now.cost * 100, 'var(--coral)')}</div><div class="kv"><span>Gedişat</span><b>${num(free, 1)} / ${now.cost} bal</b></div><div class="kv"><span>Qalan vaxt</span><b>təxminən ${num(Math.max(0, (now.cost - free) / Math.max(0.01, r.rate)))} gün</b></div>` : `<p>${free >= 1 ? `${num(free, 1)} bal yığılıb və seçdiyiniz tədqiqata keçəcək.` : 'Bal yalnız aktiv tədqiqat zamanı yığılır.'}</p>`}<div class="kv"><span>Sürət</span><b>${num(r.rate, 2)} bal / gün</b></div>${this.slider('fund', 'fund', 'Aylıq maliyyələşmə', r.fund, 0, 20000, 500, 'Hər 260 ₼ bir bal gətirir. Universitet və texnopark isə pulsuz bal qazandırır.', ' ₼')}</div><div class="tree">${Object.entries(R).sort((a, b) => a[1].row - b[1].row || a[1].col - b[1].col).map(([k, d]) => { const done = r.done.includes(k), ok = d.needs.every((n) => r.done.includes(n)), st = done ? 'done' : r.now === k ? 'now' : ok ? '' : 'locked'; return `<button class="rs ${st}" data-k="${k}" ${done || !ok ? 'disabled style="opacity:' + (done ? 1 : 0.6) + '"' : ''} ${ok ? '' : `title="Tələb: ${d.needs.map((n) => R[n].name).join(', ')}"`}><b>${esc(d.name)}</b><small>${esc(d.desc)}</small><em>${done ? 'Tamamlandı' : r.now === k ? 'Davam edir' : ok ? d.cost + ' bal' : ic('lock') + ' Bağlıdır'}</em></button>`; }).join('')}</div>`); this.bindSliders(); this.on('[data-k].rs', 'click', (b) => this.g.act({ action: 'research', key: b.dataset.k }, 'event'));
  }

  // ---------------------------------------------------------------- rayonlar
  async p_district() {
    const d = await this.g.info('district', { id: this.arg }); if (this.open !== 'district') return; const c = this.g.catalog, n = d.now, H = d.hist, lab = H.map((r) => `${c.months[r.m].slice(0, 3)} ${String(r.y).slice(2)}`);
    const kv = [['Sakinlər', num(n.population)], ['İşləyənlər', num(n.jobs)], ['Binalar', num(n.buildings)], ['Məmnunluq', n.happiness + '%'], ['Aylıq xalis gəlir', man(n.income)], ['Torpaq dəyəri', n.land], ['Cinayət', n.crime], ['Çirklənmə', n.pollution], ['Rayon vergisi', `${d.tax > 0 ? '+' : ''}${d.tax} faiz bəndi`]];
    this.shell(esc(d.name), `<div class="box" style="border-left:4px solid ${d.color}">${kv.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>${H.length > 1 ? `<div class="box"><h3>Əhali və məmnunluq</h3><div class="chart"><canvas id="d1"></canvas></div></div><div class="box"><h3>Rayonun gəliri</h3><div class="chart"><canvas id="d2"></canvas></div></div><div class="box"><h3>Cinayət və çirklənmə</h3><div class="chart"><canvas id="d3"></canvas></div></div>` : `<div class="empty">Qrafiklər ilk iki ay bağlanandan sonra görünəcək. Hər ayın sonunda rayonun göstəriciləri yazılır.</div>`}<button class="btn soft wide" data-bk>${ic('chevron-left')} Rayonlara qayıt</button>`);
    if (H.length > 1) { this.chart('d1', 'line', lab, [['Sakinlər', H.map((r) => r.population), '#2385bd'], ['Məmnunluq %', H.map((r) => r.happiness), '#2f9a5d']]); this.chart('d2', 'bar', lab, [['Xalis gəlir ₼', H.map((r) => r.income), d.color]]); this.chart('d3', 'line', lab, [['Cinayət', H.map((r) => r.crime), '#344a78'], ['Çirklənmə', H.map((r) => r.pollution), '#8a6d3b']]); }
    this.on('[data-bk]', 'click', () => this.show('districts'));
  }
  async p_districts() {
    const L = this.g.state.layout, c = this.g.catalog; this.g.showDistricts(true); const cnt = {}; L.dmap.forEach(([, d]) => { cnt[d] = (cnt[d] || 0) + 1; });
    this.shell('Rayonlar', `<p style="color:var(--mute);font-size:13px">Rayon yaradın, sahəsini xəritədə çəkin və ona siyasət, memarlıq üslubu verin. Siyasətin haqqı hər bina üçün ayda ödənilir.</p><p style="color:var(--mute);font-size:13px">Rayonun adı «İçərişəhər» olsa, evləri, küçələri və divarları köhnə şəhər görünüşü alır.</p>${L.districts.map((d) => `<div class="dis" style="--c:${d.color}"><input class="nm" data-nm="${d.id}" maxlength="28" aria-label="Rayonun adı" value="${esc(d.name)}"><label>Siyasət<select data-po="${d.id}">${Object.entries(c.policies).map(([k, p]) => `<option value="${k}" ${d.policy === k ? 'selected' : ''}>${p.name}${p.fee ? ` (${p.fee} ₼)` : ''}</option>`).join('')}</select></label><p style="font-size:12.5px;margin-top:5px">${esc(c.policies[d.policy].desc)}</p><label>Rayon vergisi (əmlak və ticarətə əlavə)<select data-tx="${d.id}">${[-3, -2, -1, 0, 1, 2, 3, 4, 5].map((v) => `<option value="${v}" ${(d.tax || 0) === v ? 'selected' : ''}>${v > 0 ? '+' : ''}${v} faiz bəndi${v < 0 ? ', sakinlər məmnun' : v > 0 ? ', gəlir çox, məmnunluq az' : ''}</option>`).join('')}</select></label><label>Memarlıq üslubu<select data-st="${d.id}">${Object.entries(c.styles).map(([k, n]) => `<option value="${k}" ${d.style === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><div class="chips" style="margin-top:12px"><button class="btn sm" data-pa="${d.id}">${ic('brush')} Sahəni çək</button><button class="btn sm soft" data-er>Sahədən sil</button>${isOld29(d.name) ? '' : `<button class="btn sm soft" data-ic29="${d.id}">${ic('landmark')} İçərişəhər et</button>`}<button class="btn sm" data-ds="${d.id}">${ic('chart-line')} Statistika</button><button class="btn sm red" data-dl="${d.id}">${ic('trash-2')}</button><span class="chip">${num(cnt[d.id] || 0)} kafel</span></div></div>`).join('')}${L.districts.length < 6 ? `<button class="btn go" data-new>${ic('plus')} Yeni rayon</button>` : ''}`);
    this.on('[data-new]', 'click', async () => { const r = await this.g.act({ action: 'district_new' }, 'click'); if (r) this.g.setTool({ type: 'paint', did: r.district.id }); }); this.on('[data-pa]', 'click', (b) => this.g.setTool({ type: 'paint', did: +b.dataset.pa })); this.on('[data-er]', 'click', () => this.g.setTool({ type: 'paint', did: 0 })); this.on('[data-dl]', 'click', (b) => this.g.act({ action: 'district_del', id: +b.dataset.dl }, 'demolish'));
    this.on('[data-ic29]', 'click', async (b) => { const id = +b.dataset.ic29; if (await this.g.act({ action: 'district_set', id, name: 'İçərişəhər' }, 'build')) this.g.ui.toast('Rayon İçərişəhər oldu: daş küçələr, qala divarı və köhnə evlər.', 'landmark'); });
    this.on('[data-ds]', 'click', (b) => this.show('district', +b.dataset.ds)); this.on('[data-tx]', 'change', (e) => { e.blur(); this.g.act({ action: 'district_set', id: +e.dataset.tx, tax: +e.value }, 'click'); });
    this.on('[data-po]', 'change', (e) => { e.blur(); this.g.act({ action: 'district_set', id: +e.dataset.po, policy: e.value }, 'click'); }); this.on('[data-st]', 'change', (e) => { e.blur(); this.g.act({ action: 'district_set', id: +e.dataset.st, style: e.value }, 'click'); }); this.on('[data-nm]', 'change', (e) => { e.blur(); this.g.act({ action: 'district_set', id: +e.dataset.nm, name: e.value }, 'click'); });
  }

  // ---------------------------------------------------------------- qatlar, xəbərlər
  async p_layers() { this.shell('Xəritə qatları', `<div class="layers">${LAYERS.map(([k, i, n]) => `<button data-l="${k}" aria-pressed="${this.g.layer === k}">${ic(i)}${n}</button>`).join('')}</div>`); this.on('[data-l]', 'click', (b) => this.g.overlay(this.g.layer === b.dataset.l ? null : b.dataset.l)); }
  layer(k) { return LAYERS.find((l) => l[0] === k); }
  /** «Xəzri Xəbərləri» qəzeti: şəhərin son günlərindən avtomatik birinci səhifə */
  p_gram() {                                               // Xəzrigram: sakinlərin paylaşımları, merin cavabları
    const s = this.g.status, P = s.gram || [], B = (id) => this.g.world.list?.find((q) => q.id === id), back = `<button class="btn soft wide" data-k="back">${ic('chevron-left')} Xəbərlər</button>`;
    const card = (p) => { const b = p.b && B(p.b), img = b && this.g.thumbs[b.type]; return `<div class="post ${p.mine ? 'mine' : ''}"><header>${avatar(p.cid ?? p.id, p.nick)}<b>@${esc(p.nick)}</b><small>${p.d ? `${p.d}-ci gün` : ''}</small></header>${img ? `<button class="pimg" data-pb="${p.b}"><img alt="" src="${img}"><span>${esc(b.name || '')}</span></button>` : ''}<p>${esc(p.t)}</p>
<div class="pact"><button class="lk ${p.me ? 'on' : ''}" data-lk="${p.id}">${ic('heart')} ${p.likes}</button><span>${ic('message-circle')} ${p.com.length}</span></div>${p.com.map((q) => `<p class="cm ${q.me ? 'me' : ''}"><b>${esc(q.n)}</b> ${esc(q.t)}</p>`).join('')}
${this.g.guest ? '' : `<form class="cf" data-cf="${p.id}"><input maxlength="140" placeholder="Mer kimi cavab yazın"><button class="btn soft">${ic('send')}</button></form>`}</div>`; };
    this.shell('Xəzrigram', (this.g.guest ? '' : `<form class="box np"><textarea maxlength="200" rows="2" placeholder="Sakinlərə nə demək istəyirsiniz?"></textarea><button class="btn go wide">${ic('send')} Paylaş</button></form>`) + (P.length ? P.map(card).join('') : '<div class="empty">Şəhərdə 10 sakin olanda paylaşımlar başlayır: yeni binalar, bayramlar, personajların həyatı.</div>') + back);
    this.on('[data-k=back]', 'click', () => this.show('news')); this.on('[data-pb]', 'click', (b) => this.show('building', +b.dataset.pb));
    this.on('[data-lk]', 'click', (b) => this.g.act({ action: 'gram_like', pid: +b.dataset.lk }, 'click').then(() => this.show('gram')));
    this.el.querySelectorAll('[data-cf]').forEach((f) => { f.onsubmit = (e) => { e.preventDefault(); const t = $('input', f).value.trim(); if (t) this.g.act({ action: 'gram_comment', pid: +f.dataset.cf, text: t }, 'click').then(() => this.show('gram')); }; });
    const np = $('.np', this.el); if (np) np.onsubmit = (e) => { e.preventDefault(); const t = $('textarea', np).value.trim(); if (t) this.g.act({ action: 'gram_post', text: t }, 'click').then(() => this.show('gram')); };
  }
  p_league() {                                             // futbol liqası: cədvəl, son oyunlar, məşq
    const L = this.g.status.league, back = `<button class="btn soft wide" data-k="back">${ic('chevron-left')} Xəbərlər</button>`;
    if (!L) { this.shell('Futbol liqası', `<div class="empty">${ic('trophy')} Stadion tikin: şəhər komandası yaranacaq və 5 rəqiblə hər həftə oyun keçirəcək. Ev oyunları bilet gəliri gətirir, çempionluq turizmi artırır.</div>` + back); this.on('[data-k=back]', 'click', () => this.show('news')); return; }
    const T = Object.entries(L.table).sort((a, b) => b[1][6] - a[1][6] || (b[1][4] - b[1][5]) - (a[1][4] - a[1][5]) || b[1][4] - a[1][4]);
    this.shell('Futbol liqası', `<div class="box"><h3>${ic('trophy')} ${esc(L.team)} · ${L.year} mövsümü</h3><div class="kv"><span>Tur</span><b>${L.round} / 10</b></div><div class="kv"><span>Hazırlıq</span><b>+${L.train}</b></div>${L.champ?.length ? `<div class="kv"><span>Çempionluqlar</span><b>${L.champ.join(', ')}</b></div>` : ''}
<table class="lg"><tr><th>#</th><th>Komanda</th><th>O</th><th>Q</th><th>H</th><th>M</th><th>Top</th><th>Xal</th></tr>${T.map(([n, t], i) => `<tr class="${n === L.team ? 'me' : ''}"><td>${i + 1}</td><td>${esc(n)}</td><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td><td>${t[3]}</td><td>${t[4]}:${t[5]}</td><td><b>${t[6]}</b></td></tr>`).join('')}</table></div>
<div class="box"><h3>Son oyunlar</h3>${L.last.length ? L.last.slice().reverse().map((m) => `<div class="kv"><span>${esc(m.a)} – ${esc(m.b)}</span><b>${m.ga}:${m.gb}</b></div>`).join('') : '<p>Oyunlar hər 7 gündə bir keçirilir.</p>'}</div>
${this.g.guest ? '' : `<button class="btn go wide" data-tr ${L.train >= 12 ? 'disabled' : ''}>${ic('dumbbell')} Komandanı məşq et (20.000 ₼, +4 güc)</button>`}<button class="btn soft wide" data-k="fr">${ic('users')} Dost şəhərlə yoldaşlıq oyunu</button>` + back);
    this.on('[data-k=back]', 'click', () => this.show('news')); this.on('[data-tr]', 'click', () => this.g.act({ action: 'league_train' }, 'cash').then(() => this.show('league'))); this.on('[data-k=fr]', 'click', () => this.g.friendsMenu?.());
  }
  p_museum() {                                             // tapıntılar kolleksiyası
    const have = new Set(this.g.status.museum || []), T = this.g.catalog.treasures || [], back = `<button class="btn soft wide" data-k="back">${ic('chevron-left')} Xəbərlər</button>`;
    this.shell('Muzey kolleksiyası', `<div class="box"><h3>${ic('landmark')} ${have.size} / ${T.length} əşya</h3><div style="margin:8px 0">${bar(have.size / Math.max(1, T.length) * 100, 'var(--coral)')}</div><p style="font-size:13px">Personajlarınız şəhərdə gəzərkən bəzən qədim əşya tapır. Personaj kartının «Ailə» bölməsindən onu muzeyə bağışlayın. 6 əşyada yeni sərgi, 12 əşyada tam kolleksiya turizmi artırır. Bağışlanan əşyalar muzeyin içində görünür.</p></div>
<div class="tgrid">${T.map(([k, n]) => `<div class="tr ${have.has(k) ? 'on' : ''}">${ic(have.has(k) ? 'gem' : 'circle-help')}<span>${have.has(k) ? esc(n) : '???'}</span></div>`).join('')}</div>` + back);
    this.on('[data-k=back]', 'click', () => this.show('news'));
  }
  p_paper() {
    const s = this.g.status, st = s.stats, f = s.feed.slice(-40).reverse(), rank = { loss: 0, milestone: 1, fire: 2, bad: 3, achievement: 4, mission: 5, good: 6, info: 7 };
    const main = f.slice().sort((a, b) => (a.loss ? 0 : rank[a.kind] ?? 8) - (b.loss ? 0 : rank[b.kind] ?? 8))[0], rest = f.filter((n) => n !== main).slice(0, 6), c = this.g.catalog;
    const d = s.date, day = `${d[2]} ${c.months[d[1]].toLowerCase()} ${d[0]}`, wx = c.weather?.[s.weather]?.name || '';
    const quote = st.happiness >= 70 ? 'Sakinlər deyir: «Bu şəhərdə yaşamaq xoşdur.»' : st.happiness >= 50 ? 'Sakinlər deyir: «Pis deyil, amma daha yaxşı ola bilər.»' : 'Sakinlər deyir: «Merdən dəyişiklik gözləyirik.»';
    this.shell('Xəzri Xəbərləri', `<article class="paper"><header><b>XƏZRİ XƏBƏRLƏRİ</b><small>${esc(this.g.state.name)} · ${day} · ${esc(wx)}</small></header>
${main ? `<h2>${esc(main.loss ? main.text.split(':')[0] : main.text.split('. ')[0])}</h2><p class="lead">${esc(main.text)}</p>` : '<h2>Şəhərdə sakit gün</h2><p class="lead">Bu gün heç bir böyük hadisə olmayıb.</p>'}
<div class="cols"><div><h4>Rəqəmlərlə</h4><p>Əhali: <b>${num(st.population)}</b></p><p>Məmnunluq: <b>${st.happiness}%</b></p><p>İşsizlik: <b>${st.unemployment}%</b></p>${this.g.state.mode !== 'sandbox' ? `<p>Merə etimad: <b>${s.approval}%</b></p>` : ''}<p>Xəzinə: <b>${man(s.money)}</b></p></div><div><h4>Küçədən</h4><p><i>${quote}</i></p></div></div>
<h4>Qısa xəbərlər</h4>${rest.map((n) => `<p class="brief"><small>${esc(n.date)}</small> ${esc(n.text)}</p>`).join('') || '<p>Yoxdur</p>'}</article><button class="btn soft wide" data-k="back">${ic('chevron-left')} Bütün xəbərlər</button>`);
    this.on('[data-k=back]', 'click', () => this.show('news'));
  }
  async p_news() { const s = this.g.status, I = NEWS; this.shell('Xəbərlər', `<button class="btn go wide" data-k="paper" style="margin-bottom:10px">${ic('newspaper')} Bugünkü qəzet: Xəzri Xəbərləri</button><div class="two" style="margin-bottom:10px"><button class="btn soft" data-k="gram">${ic('camera')} Xəzrigram</button><button class="btn soft" data-k="league">${ic('trophy')} Futbol</button></div><button class="btn soft wide" data-k="museum" style="margin-bottom:10px">${ic('landmark')} Muzey kolleksiyası</button>` + (s.requests?.length ? `<div class="box"><h3>${ic('hand-heart')} Sakinlərin istəkləri</h3>${s.requests.map((q) => `<button class="kv" style="width:100%;text-align:left" ${this.g.world.byId.has(q.bid) ? `data-go="${q.bid}"` : ''}><span><b>${esc(q.name)}</b><small style="display:block;color:var(--mute)">${esc(q.text)}</small></span><b>${Math.max(0, q.until - s.day)} gün</b></button>`).join('')}<p style="font-size:12px;color:var(--mute)">Vaxtında yerinə yetirsəniz, merə etimad artır.</p></div>` : '') + (s.modifiers.length ? `<div class="box"><h3>Aktiv təsirlər</h3>${s.modifiers.map((m) => `<div class="kv"><span>${esc(m.name)}</span><b>${m.days} gün</b></div>`).join('')}</div>` : '') + s.feed.slice().reverse().map((n) => `<button class="box" style="text-align:left;display:flex;gap:12px" ${n.bid && this.g.world.byId.has(n.bid) ? `data-go="${n.bid}"` : ''}><span style="color:${I[n.kind]?.[1]};font-size:20px">${ic(I[n.kind]?.[0] || 'info')}</span><span>${esc(n.text)}<small style="display:block;color:var(--mute)">${n.date}</small></span></button>`).join('')); this.on('[data-k=paper]', 'click', () => this.show('paper')); for (const k of ['gram', 'league', 'museum']) this.on(`[data-k=${k}]`, 'click', () => this.show(k)); this.on('[data-go]', 'click', (b) => this.g.goBuilding(+b.dataset.go)); }
}
export const NEWS = { good: ['trending-up', '#2f9a5d'], bad: ['triangle-alert', '#d23c28'], info: ['info', '#2385bd'], fire: ['flame', '#e2402c'], milestone: ['party-popper', '#c9538a'], mission: ['trophy', '#c98a08'], achievement: ['award', '#c98a08'] };

function venue11(g,b){
  const p=b.game11,v=p.pattern,clock=b.type==='chimes',music=b.type==='rhythm';
  const m=g.ui.modal(`<div class="ct" style="text-align:center;background:linear-gradient(155deg,#143047,#11182c);color:white;border-radius:18px">
  <small style="color:#ffce83">ŞƏHƏR TURU · +${p.prize} ₼</small>
  <h2 style="color:white;margin:12px 0">${esc(b.kind)}</h2>
  <div data-hint style="min-height:44px;line-height:1.45"></div>
  <div data-keys style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:14px 0"></div>
  <button class="btn go wide" data-next></button>
  <button class="btn wide" style="color:white;background:transparent;margin-top:8px" data-quit>Bağla</button></div>`,false);
  const q=s=>m.querySelector(s), box=q('[data-keys]'), hint=q('[data-hint]'),next=q('[data-next]');
  q('[data-quit]').onclick=()=>g.ui.close();
  const live=()=>m.contains(box);
  let locked=false;
  function button(text,fn,color='#30526b'){
    const el=document.createElement('button');el.innerHTML=text;
    el.style.cssText='background:'+color+';border:none;border-radius:12px;min-height:64px;color:white;font-size:20px;font-weight:700;touch-action:manipulation';
    el.onclick=()=>{if(!locked)fn(el)};box.append(el);return el;
  }
  async function win(answer){
    locked=true;next.disabled=true;
    const r=await g.act({action:'venue',bid:b.id,day:p.day,answer},'click');
    if(!live())return;
    box.innerHTML='';next.hidden=true;
    hint.innerHTML=r?`<strong style="color:#87e5b7;font-size:24px">+${r.prize+r.bonus} ₼</strong><br>${r.bonus?'Üç məkan tamamlandı! 500 ₼ bonus daxil edildi.':'Mükafat şəhər büdcəsinə köçürüldü.'}`:'Bina panelini yenidən aç.';
  }
  const cols=n=>box.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';
  const row=html=>{const el=document.createElement('div');el.style.gridColumn='1/-1';el.innerHTML=html;box.append(el);return el};
  if(b.type==='pearl'){
    cols(2);next.hidden=true;
    const group=[],names=['Leyla','Murad','Nigar','Rauf'];
    function show(){hint.innerHTML=names[group.length]+' · '+v[group.length]+' nəfər<br>Boş yer qalmayan otağı seç.'}
    show();
    [2,4,1,3].forEach((n,i)=>button('№ '+(201+i)+'<br><small>'+n+' yer</small>',el=>{
      if(v[group.length]!==n){hint.textContent='Qrupda '+v[group.length]+' nəfər var. Başqa otaq seç.';return}
      el.disabled=true;el.textContent=names[group.length]+' ✓';el.style.background='#237961';group.push(n);
      if(group.length===4)win(group);else show();
    }));
  }else if(b.type==='atrium'){
    cols(3);const bag=new Set(),sum=()=>[...bag].reduce((a,i)=>a+v[i],0);
    function total(){hint.innerHTML='3 hədiyyəyə düz '+v[6]+' ₼ xərclə.<br>Səbət · '+bag.size+' / 3 · '+sum()+' ₼'}
    total();
    ['Kitab','Saat','Şərf','Ətir','Çanta','Üzük'].forEach((s,i)=>button('<small>'+s+'</small><br>'+v[i]+' ₼',el=>{
      if(bag.has(i))bag.delete(i);else if(bag.size<3)bag.add(i);
      el.style.background=bag.has(i)?'#13775d':'#30526b';total()
    }));
    next.textContent='Ödə';next.onclick=()=>{if(bag.size===3&&sum()===v[6])win([...bag]);else hint.innerHTML='Hədəf '+v[6]+' ₼ · səbət '+sum()+' ₼<br>Dəyişmək üçün seçimə yenidən toxun.'};
  }else if(b.type==='skytable'){
    cols(3);let served=[],round=0;
    const dishes=['Şorba','Dolma','Plov','Salat','Kabab','Çay'];
    dishes.forEach((name,i)=>button('<small>'+name+'</small>',el=>{
      if(v[served.length]!==i){reveal();return}
      served.push(i);el.style.background='#13775d';hint.textContent=served.length+' / 4 · '+name;
      if(served.length===4)win(served);
    }));
    function reveal(){
      const n=++round;locked=true;served=[];
      for(const el of box.children)el.style.background='#30526b';
      hint.innerHTML='Sıralamanı yadda saxla<br>'+v.map(i=>dishes[i]).join(' → ');
      setTimeout(()=>{if(live()&&round===n){locked=false;hint.textContent='Sifarişi eyni sıra ilə ver.'}},4200)
    }
    next.textContent='Sifarişi yenidən göstər';next.onclick=reveal;reveal();
  }else if(b.type==='regatta'){
    cols(5);let path=[20];const cells=[];
    function draw(){
      hint.textContent='Yaxtanın yanındakı açıq xanaya toxun. Hədəf mayakdır.';
      cells.forEach((el,i)=>{
        el.textContent=path.at(-1)===i?'⛵':i===4?'⚑':v.includes(i)?'▲':path.includes(i)?'·':'';
        el.style.background=v.includes(i)?'#48546a':i===4?'#bb691e':path.includes(i)?'#118572':'#21658a';
      })
    }
    for(let i=0;i<25;i++){
      const el=button('',()=>{
        const j=path.at(-1);
        if(v.includes(i)||Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))!==1){hint.textContent='Yalnız yana, yuxarı və ya aşağı get.';return}
        if(path.includes(i))path=path.slice(0,path.indexOf(i)+1);else path.push(i);
        draw();if(i===4)win(path);
      });el.style.minHeight='46px';cells.push(el);
    }
    next.textContent='Limana qayıt';next.onclick=()=>{if(!locked){path=[20];draw()}};draw();
  }else if(b.type==='pulse'){
    const hits=[],bar=row('<div style="position:relative;height:48px;background:#432951;border-radius:9px;margin:18px 6px"><div style="position:absolute;width:26%;height:100%;background:#13ac92"></div><b style="position:absolute;top:-6px;height:60px;width:6px;border-radius:6px;background:#fff;box-shadow:0 0 12px #fff"></b></div>').firstChild;
    const cursor=bar.lastChild;
    function target(){bar.firstChild.style.left=(v[hits.length]-13)+'%';hint.textContent='Ağ xətt yaşıl sahəyə düşəndə bas · '+hits.length+' / 4'}
    target();
    cursor.animate([{left:'0%'},{left:'100%'}],{duration:1750,direction:'alternate',iterations:Infinity});
    next.textContent='Ritmi tut';next.onclick=()=>{
      const pos=Math.round(100*(cursor.getBoundingClientRect().left-bar.getBoundingClientRect().left)/bar.offsetWidth);
      if(Math.abs(pos-v[hits.length])>13){hint.textContent='Bir də sına · '+hits.length+' / 4';return}
      hits.push(pos);g.sound.tone(200+hits.length*80,0,.25);if(hits.length===4)win(hits);else target()
    };
  }else if(b.type==='circuit'){
    cols(3);const track=row('');track.style.cssText='grid-column:1/-1;position:relative;height:170px;overflow:hidden;background:linear-gradient(90deg,#34404c 33%,#adbbc7 33% 33.6%,#34404c 33.6% 66%,#adbbc7 66% 66.6%,#34404c 66.6%);border-block:4px dashed white';
    let lane=1,runs=[],active=false;
    const car=document.createElement('div');car.style.cssText='position:absolute;bottom:9px;width:22px;height:41px;transform:translateX(-50%);background:#e93e29;border-radius:45% 45% 8% 8%;border-block:6px solid #ffad35;transition:left .1s';
    car.innerHTML='<div style="margin:6px 0;height:12px;background:#132740;box-shadow:6px 7px #161f25,-6px 7px #161f25"></div>';track.append(car);
    function move(i){lane=i;car.style.left=(i+.5)*100/3+'%'}
    move(1);['Sol','Orta','Sağ'].forEach((s,i)=>button('<small>'+s+'</small>',()=>move(i)));
    hint.textContent='Qırmızı maneədən yayın. Boş zolağı seç.';next.textContent='Yarışa başla';
    async function step(){
      if(!live())return;
      const j=runs.length;
      hint.textContent='Sprint · '+(j+1)+' / 8';
      const block=document.createElement('div');block.style.cssText='position:absolute;width:30%;height:24px;background:repeating-linear-gradient(45deg,#f4492c 0 10px,#fff 10px 18px);left:'+(v[j]*100/3+1.5)+'%';track.append(block);
      await block.animate([{top:'-20px'},{top:'117px'}],{duration:1920-j*80,fill:'forwards'}).finished;
      if(!live())return;
      block.remove();
      if(lane===v[j]){active=false;next.disabled=false;next.textContent='Yenidən başla';hint.textContent='Maneəyə dəydin · '+j+' / 8';return}
      runs.push(lane);if(runs.length===8)win(runs);else step()
    }
    next.onclick=()=>{if(active)return;active=true;next.disabled=true;runs=[];step()};
  }else if(clock){
    const fmt=([h,m])=>h+':'+String(m).padStart(2,'0');
    let h=12,t=0;
    const dial=document.createElement('div');dial.style.cssText='grid-column:1/-1;margin:auto;width:142px;height:142px;border:6px solid #edbb72;border-radius:50%;background:#ffefd2;position:relative';
    box.append(dial);
    function draw(){
      dial.innerHTML=Array.from({length:12},(_,i)=>`<i style="position:absolute;left:49%;top:2%;height:8%;width:2%;background:#183b47;transform-origin:50% 600%;transform:rotate(${30*i}deg)"></i>`).join('')+
      [h*30+t/2,t*6].map((a,i)=>`<i style="position:absolute;bottom:50%;left:49%;width:3%;height:${i?39:27}%;background:${i?'#cf5831':'#183b47'};transform-origin:bottom;transform:rotate(${a}deg)"></i>`).join('');
      hint.innerHTML='Saatı '+fmt(v)+' vaxtına qur.<br>Hazırda '+fmt([h,t]);
    }
    button('−1',()=>{h=(h+10)%12+1;draw()});button('+1',()=>{h=h%12+1;draw()});
    button('−5',()=>{t=(t+55)%60;draw()},'#965437');button('+5',()=>{t=(t+5)%60;draw()},'#965437');draw();
    next.textContent='Saatı yoxla';next.onclick=()=>h===v[0]&&t===v[1]?win([h,t]):(draw(),hint.innerHTML+='<br>Əqrəbləri bir də yoxla.');
  }else if(music){
    let seq=[];const keys=['Do','Mi','Sol','Si'].map((n,i)=>button(n,()=>{flash(i);if(i!==v[seq.length]){seq=[];hint.textContent='Əvvəldən sına və ya yenidən dinlə.';return}seq.push(i);hint.textContent=seq.length+' / 5';if(seq.length===5)win(seq)},['#9f397a','#276892','#137866','#a14f25'][i]));
    function flash(i){g.sound.tone([262,330,392,494][i],0,.38);keys[i].animate([{background:'#ffdb78',color:'#172335',transform:'translateY(-6px)'},{}],420)}
    next.textContent='Melodiyanı dinlə';hint.textContent='İşıqlanan notları eyni ardıcıllıqla təkrarla.';
    next.onclick=async()=>{locked=next.disabled=true;seq=[];for(const i of v){if(!live())return;hint.textContent=keys[i].textContent;flash(i);await new Promise(r=>setTimeout(r,630))}hint.textContent='İndi sən çal!';locked=next.disabled=false};
  }else{
    const colors=['#ff905a','#7aebdf','#ffda72','#d697ff'];
    next.hidden=true;let a=[],first=null;hint.textContent='Kartları çevir və 4 cüt kəpənəyi tap.';
    v.forEach((value,i)=>button('?',el=>{
      el.disabled=true;el.innerHTML=`<span style="color:${colors[value]};font-size:28px"><svg width="36" height="32" viewBox="-20 -18 40 36" fill="currentColor"><path d="M0 0C-20-32-25-2-10 2C-23 11-6 23 0 4C6 23 23 11 10 2C25-2 20-32 0 0"/><path d="M0 9V-4L-4-10M0-4L4-10" fill="none" stroke="#122636" stroke-width="2"/></svg></span><br>${value+1}`;
      if(!first){first=[i,el];return}
      const [j,other]=first;first=null;
      if(value===v[j]){a.push(j,i);el.style.background=other.style.background='#176558';hint.textContent=a.length/2+' / 4 cüt';if(a.length===8)win(a)}
      else{locked=true;setTimeout(()=>{for(const x of [el,other]){x.disabled=false;x.textContent='?'}locked=false},720)}
    }));
  }
}
