import {thumb} from './touch.js';
import * as THREE from 'three';
import {Human} from './cas/human.js';
import {fresh} from './cas/spec.js';
import {assets} from './cas/editor.js';
import {drive} from './drive.js';
import {esc} from './ui.js';

import {prepare9,block9,look9,pos9} from './baku.js';
export async function outside(g,d,online,baku=false){
  const old=g.state,w=g.world,m=d.me,initial=g.speed,hour=w.sky.hour,goal={...w.goal};
  if(online&&!await g.ui.confirm('Bakı meydanı','Meydanda olduğun müddətdə hesab adın və oyundakı mövqeyin digər iştirakçılara görünür.','Qoşul','users'))return;
  const [lib,looks,region]=await Promise.all([assets(g.ver),m?g.info('looks'):{},(online||baku)?g.req('/api/region/0'):null]);
  if(online)await g.req('/api/plaza',{body:{exit:true}});
  if(g.state!==old||g.panels.open!=='journey')return;
  const h=new Human(lib.lib,{low:1});h.group.scale.setScalar(1.15);
  await h.set(looks[m?.id]||fresh('f'));
  if(g.state!==old||g.panels.open!=='journey'){h.dispose();return;}
  g.panels.close();g.unfollow();g.setToolOff();g.ui.tray(null);g.keys.clear();g.setSpeed(0);
  let drop;
  if(region){prepare9(region,g.catalog);w.noMarkers=true;w.load(region,g.catalog);w.sky.hour=17.6;drop=block9(w,g.opt.style);}
  w.scene.add(h.group);w.pedestrian=true;
  const home=w.byId.get(d.stop10||m?.home),road=[...w.roads.keys()].sort((a,b)=>Math.abs(a%64-10)+Math.abs(Math.floor(a/64)-30)-Math.abs(b%64-10)-Math.abs(Math.floor(b/64)-30))[0];
  let x=region?99+Math.random()*4:road===undefined?105:road%64*10+5,z=region?301.1:road===undefined?305:Math.floor(road/64)*10+1;
  let transit11=null;
  let yaw=Math.PI/2,done=false,gesture=0,nearest=null,stamp=0;
  if(home&&!region){
    const a=home.rot*Math.PI/2,t=home.size*5+1;
    x=home.cx+t*Math.sin(a);z=home.cz+t*Math.cos(a);yaw=a+Math.PI/2;
  }
  function atStop(from,to){
    yaw=Math.atan2(to%64-from%64,Math.floor(to/64)-Math.floor(from/64));
    x=from%64*10+5+Math.cos(yaw)*3.2;z=Math.floor(from/64)*10+5-Math.sin(yaw)*3.2
  }
  if(!region&&d.link11)atStop(...d.link11);
  const pad=document.createElement('div'),hud=document.createElement('div');
  pad.id='walkpad';pad.className='walk8';hud.id='drive7';
  pad.innerHTML='<strong></strong><div><button data-k="a">↶</button><button data-k="w">↑</button><button data-k="s">↓</button><button data-k="d">↷</button><button data-quit>Çıx</button></div>'+
    (online?'<div><button data-wave="1">Salam</button><button data-wave="2">Gəzək</button><button data-wave="3">Sağ ol</button></div>':'<div><button data-ride>Maşın</button><button data-door>Daxil ol</button><button data-eat>Xidmət</button></div>');
  hud.innerHTML='<b>'+esc(online?'Bakı meydanı':m?.name||'Şəhər gəzintisi')+'</b><span></span>';
  document.body.append(pad,hud);document.body.classList.add('strolling');
  const peers=new Map();
  const bar=document.createElement('div');bar.id='style9';
  bar.innerHTML=['C','A','B'].map(s=>'<button data-style="'+s+'" aria-pressed="'+(g.opt.style===s)+'">'+s+'</button>').join('')+'<button data-time>◐</button>';
  document.body.append(bar);
  bar.onclick=e=>{
    const s=e.target.dataset.style;
    if(s&&s!==g.opt.style){
      g.opt.style=s;look9(w,s);try{localStorage.setItem('xezri.style',JSON.stringify(s));}catch{}
      if(region){drop();drop=block9(w,s);}
      bar.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.style===s));
    }
    if(e.target.hasAttribute('data-time'))w.sky.hour=w.sky.hour>19?11:w.sky.hour<14?17.6:21;
  };
  let tilt=0,running=false,drag=null,clock=0,stage=0,end=0;
  const steer=e=>{if(drag!==null&&e.pointerId===drag.id){yaw-=(e.clientX-drag.x)*.006;tilt=Math.max(-1.4,Math.min(2.8,tilt+(e.clientY-drag.y)*.009));drag.y=e.clientY;drag.x=e.clientX;}};
  const start=e=>{if(e.target===w.canvas)drag={id:e.pointerId,x:e.clientX,y:e.clientY};};
  const stop=e=>{if(e.pointerId===drag?.id)drag=null;};
  window.addEventListener('pointerdown',start);window.addEventListener('pointermove',steer);window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);
  const locals=Array.from({length:14},(_,i)=>({id:501+i,x:100+i*6,z:300.2+(i%2)*.74,s:0,r:1.57}));
  const reward=V=>V.days.street9===g.status.day;
  const near=i=>Math.hypot(x-pos9(i),z-299)<4.8;
  const letter=d.letter10,archive=d.days10?.v.photo==='0',stops=[1,archive?5:4,7];
  const clues=[];
  let envelope;
  if(letter){
    w.sky.hour=20.3;x=101;
    const cv=document.createElement('canvas');cv.width=256;cv.height=192;
    const ctx=cv.getContext('2d');ctx.fillStyle='#ffdb8c';ctx.fillRect(10,20,236,148);
    ctx.strokeStyle='#74371e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(10,20);ctx.lineTo(128,112);ctx.lineTo(246,20);ctx.stroke();
    ctx.fillStyle='#ae2c2b';ctx.beginPath();ctx.arc(128,110,35,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 38px Georgia';ctx.fillText('17',128,122);
    const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;
    envelope=new THREE.Sprite(new THREE.SpriteMaterial({map,toneMapped:false}));envelope.scale.set(1.1,.83,1);w.scene.add(envelope);
  }
  const quest=()=>letter?stops[stage]:stage===0?0:stage===1?2:end===1?4:3;
  if(baku){
    pad.lastChild.innerHTML='<button data-run>Qaç</button><button data-find></button><button data-alt>İpək</button>';
    pad.querySelector('[data-run]').onclick=e=>{running=!running;e.target.textContent=running?'Addımla':'Qaç';};
    const interact=async alt=>{
      if(!near(quest()))return;
      if(letter){
        if(stage===2){
          const key=alt?'1':'0';
          quit();
          const ok=await g.act({action:'journey',op:'d_letter',key,actor:m.id,clues:[...clues,7]},'cash');
          if(ok)g.ui.confirm('Məktub 17',alt?'İtmiş bacılar yarım əsr sonra görüşdülər. Ailə sənə 70 ₼ verdi.':'Açdığın sərgi iki bacını qovuşdurdu. Şəhərə 180 ₼, sənə 12 ulduz.','Bitir','heart');
        }else{
          clues.push(quest());stage++;g.sound.play('click');
        }
        return;
      }
      if(stage===0)stage=1;
      else if(stage===1){end=alt?2:1;stage=2;}
      else if(stage===2){
        stage=3;
        if(end===1&&g.opt.music)[293.66,349.23,440,392,349.23,329.63,293.66,220,293.66].forEach((f,i)=>g.sound.tone(f,i*.235,.54,.13,'triangle'));
        const msg=end===1?'Bu, çayçının anasının sevdiyi mahnıdır. Mahnı indi hər axşam küçədə səslənir.':'İpək yaylıqda fotodakı eyni naxış var. Ailə albomu sahibinə qayıtdı.';
        quit();
        const paid=!reward(d.p.v8)&&await g.act({action:'journey',op:'v_street9',key:String(end),actor:m?.id},'cash');
        g.ui.confirm('Fənərlər küçəsi',msg+(paid?(end===1?' +24 ₼ və 5 nüfuz.':' +48 ₼.'):' Bu günün mükafatını almısan.'),'Bitir','star');
      }
    };
    pad.querySelector('[data-find]').onclick=()=>interact(false);
    pad.querySelector('[data-alt]').onclick=()=>interact(true);
  }
  const stick=thumb(pad);
  const quit=()=>{
    if(done)return;done=true;g.keys.clear();g.endWalk=null;w.street=null;
    w.pedestrian=false;h.dispose();stick.dispose();pad.remove();hud.remove();document.body.classList.remove('strolling');
    if(envelope){w.scene.remove(envelope);envelope.material.map.dispose();envelope.material.dispose();}
    bar.remove();drop?.();window.removeEventListener('pointerdown',start);window.removeEventListener('pointermove',steer);window.removeEventListener('pointerup',stop);window.removeEventListener('pointercancel',stop);
    if(region){
      if(!online)w.sky.hour=hour;
      if(online)g.req('/api/plaza',{body:{exit:true}}).catch(()=>{});
      w.life.visitors=[];w.noMarkers=false;w.load(old,g.catalog);w.sky.hour=hour;Object.assign(w.goal,goal);
    }else{w.sky.hour=hour;w.focus(x,z,45);w.goal.pitch=.54;}
    w.camera.fov=w.w<w.h?48:36;w.camera.near=2;w.camera.updateProjectionMatrix();g.setSpeed(initial);
    g.castRefresh();
  };
  pad.querySelector('[data-quit]').onclick=g.endWalk=quit;
  for(const b of pad.querySelectorAll('[data-k]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);g.keys.add(b.dataset.k);};
    b.onlostpointercapture=()=>g.keys.delete(b.dataset.k);
  }
  if(online){
    for(const b of pad.querySelectorAll('[data-wave]'))b.onclick=()=>{gesture=+b.dataset.wave;stamp=performance.now();};
    const poll=async()=>{
      if(done)return;
      try{
        const q=await g.req('/api/plaza',{body:{x,z,yaw,gesture}});
        if(done)return;
        for(const n of peers.keys())if(!q.users.some(u=>u.name===n))peers.delete(n);
        for(const u of q.users){
          const v=peers.get(u.name)||{x:u.x,z:u.z,id:[...u.name].reduce((a,b)=>a+b.charCodeAt(0),0),s:0};
          Object.assign(v,{tx:u.x,tz:u.z,r:u.yaw});peers.set(u.name,v);
        }
        w.life.visitors=[...peers.values()];
        hud.lastChild.textContent=q.users.map(u=>u.name+' '+['','Salam!','Gəzək!','Sağ ol!'][u.gesture]).join(' · ')||'Hələlik meydanda təksən';
      }catch(e){hud.lastChild.textContent=e.message;}
      if(!done)setTimeout(poll,900);
    };
    poll();
  }else if(!baku){
    pad.querySelector('[data-ride]').onclick=()=>{quit();drive(g,d,'free',m?.car,{x,z});};
    pad.querySelector('[data-door]').onclick=async()=>{
      if(transit11){atStop(transit11.t,transit11.from);stick.setAuto(false);transit11=null;return}
      const b=nearest;if(!b)return;
      quit();
      if(m&&b.id===m.home)return g.home.open(m.id);
      if(d.venues.some(([i])=>i===b.id))return g.home.openVenue(b.id);
      return g.panels.show('building',b.id);
    };
    pad.querySelector('[data-eat]').onclick=async()=>{
      const b=nearest;if(!b||!m)return;
      const key=b.id===m.home?'home':b.id===m.work?'work':b.type;
      quit();
      const ok=await g.act({action:'journey',actor:m.id,op:['home','work'].includes(key)?'v_shift':'visit',key},'click');
      if(ok)g.ui.toast('Tamamlandı','check');
    };
  }
  const valid=(a,b)=>{
    if(a<.4||b<.4||a>=639.6||b>=639.6)return false;
    if(region&&a>=100&&a<190&&(a<140||a>=150)&&b>=280&&b<299.6)return false;
    const cell=Math.floor(a/10)+64*Math.floor(b/10);
    return w.roads.has(cell)||(!w.occ.has(cell)&&w.state.water[cell]!=='1');
  };
  w.street=dt=>{
    if(performance.now()-stamp>4200)gesture=0;
    yaw+=dt*1.91*(stick.held(g,'a')-stick.held(g,'d'));
    const dx=Math.sin(yaw),dz=Math.cos(yaw),speed=(running||g.keys.has('shift')?6.3:3.55)*(stick.held(g,'w')-stick.held(g,'s'));
    let moving=false;
    if(speed){
      const nx=x+dx*speed*dt,nz=z+dz*speed*dt;
      if(valid(nx,nz)){x=nx;z=nz;moving=true;}
      else if(valid(nx,z)&&Math.abs(nx-x)>.001){x=nx;moving=true;}
      else if(valid(x,nz)&&Math.abs(nz-z)>.001){z=nz;moving=true;}
    }
    if(stick.auto&&(!moving||(baku&&near(quest()))))stick.setAuto(false);
    h.group.position.set(x,.2,z);h.group.rotation.y=yaw;h.mode=moving?'walk':'idle';h.pace=Math.abs(speed)>5?10.6:7.4;h.update(dt);
    for(const v of peers.values()){
      const k=1-Math.exp(-dt*5);v.s+=Math.hypot(v.tx-v.x,v.tz-v.z)*k;
      v.x+=(v.tx-v.x)*k;v.z+=(v.tz-v.z)*k;
    }
    w.cam.target.set(x,0,z);w.cam.dist=8;w.cam.yaw=yaw+Math.PI;
    let height=2.7;
    for(let s=1;s<=4.5;s+=.5){
      const b=w.byId.get(w.occ.get(Math.floor((x-dx*s)/10)+64*Math.floor((z-dz*s)/10)));
      if(b)height=Math.max(height,Math.min(8,b.h+1));
    }
    let follow=4.8;
    if(region&&dz>.01&&x>=99&&x<=191)follow=Math.min(follow,Math.max(1.2,(z-299.42)/dz));
    w.camera.position.set(x-dx*follow,height,z-dz*follow);
    w.camera.lookAt(x+dx*1.8,(region?1.8:1.22)+tilt,z+dz*1.8);w.camera.fov=region?62:55;w.camera.near=.16;w.camera.updateProjectionMatrix();
    if(region){
      clock+=dt;
      if(w.lamps9?.length){
        const nearLights=[0,1,2,3,4,5,6,7].sort((a,b)=>Math.abs(x-pos9(a))-Math.abs(x-pos9(b)));
        w.lamps9.forEach((l,i)=>{
          const a=pos9(nearLights[i]);l.position.set(a,3.45,299.35);
          l.intensity=(w.sky.hour>19?25:5)*Math.max(0,1-Math.hypot(a-x,z-299)/12);
        });
      }
      for(const [i,p] of locals.entries()){
        const phase=(clock*(1.05+i%3*.18)+i*14)%172;
        p.x=101+Math.min(phase,172-phase);p.r=phase>86?-1.57:1.57;p.s+=dt*(1.05+i%3*.18);
        p.z=i%3===0?308.96:299.94+.37*(i%4);
      }
      w.life.visitors=locals.concat([...peers.values()]);
    }
    if(baku){
      const k=quest(),dx=pos9(k)-x,dz=299-z,close=near(k);
      const angle=Math.atan2(dx,dz)-yaw;
      const dir=Math.cos(angle)>.8?'↑':Math.sin(angle)>0?'←':'→';
      if(letter){
        envelope.position.set(pos9(k),1.8+.13*Math.sin(clock*3),299.81);
        hud.firstChild.textContent=['01 · Kitab evi',archive?'02 · Çiçək':'02 · Səs','03 · Xəzri'][stage];
        hud.lastChild.textContent=['17-ci səhifədə nə gizlənib?',archive?'Qurumuş qərənfilin lentinə bax.':'Valın üzündəki tarixi yoxla.','Ayrı düşən bacıların məktubları. Kimə verirsən?'][stage];
        pad.firstChild.textContent=close?'Məktub 17':dir+'  '+Math.round(Math.hypot(dx,dz))+' m';
        const btn=pad.querySelector('[data-find]'),alt=pad.querySelector('[data-alt]');
        btn.disabled=!close;btn.textContent=close?['Səhifəni aç','Araşdır','Arxivə'][stage]:'Yaxınlaş';alt.textContent='Ailəyə';alt.hidden=!close||stage!==2;
        return;
      }
      hud.firstChild.textContent=['01  /  Nar çay evi','02  /  Foto 35',end===1?'03  /  Səs':'03  /  İpək'][stage];
      hud.lastChild.textContent=['Çayçı köhnə bir foto tapıb.','Fotoda iki iz var. Hansını izləyək?',end===1?'Vitrindəki köhnə valı dinlə.':'Şəkildəki yaylığı tap.'][stage];
      pad.firstChild.textContent=close?'Fənərlər küçəsi':dir+'  '+Math.round(Math.hypot(dx,dz))+' m';
      const act=pad.querySelector('[data-find]');act.disabled=!close;act.textContent=close?['Fotonu al','Mahnı',end===1?'Dinlə':'Təhvil ver'][stage]:'Yaxınlaş';
      pad.querySelector('[data-alt]').hidden=!(close&&stage===1);
      return;
    }
    if(online){pad.firstChild.textContent=['Meydan', 'Salam!', 'Gəzək!', 'Sağ ol!'][gesture];return;}
    let best=4.8;nearest=null;
    for(const b of w.list){
      const dist=Math.hypot(Math.max(0,Math.abs(b.cx-x)-5*b.size),Math.max(0,Math.abs(b.cz-z)-5*b.size));
      if(dist<best){best=dist;nearest=b;}
    }
    const b=nearest,homeHere=m&&b?.id===m.home,work=m&&b&&b.id===m.work;
    hud.lastChild.textContent=b?(homeHere?'Evim':g.catalog.buildings[b.type]?.name||b.type):'Binaya yaxınlaş';
    pad.firstChild.textContent='Gəzinti · '+old.name;
    const door=pad.querySelector('[data-door]'),eat=pad.querySelector('[data-eat]');
    transit11=null;
    for(const key of ['tram','tunnel']){
      const path=old.status.metro11?.[key];if(!path)continue;
      for(const [from,to] of [[path[0],path.at(-1)],[path.at(-1),path[0]]]){
        const dist=Math.hypot(from%64*10+5-x,Math.floor(from/64)*10+5-z);
        if(dist<4.2&&w.roads.has(to)&&dist<(transit11?.dist??Infinity))transit11={key,t:to,from,dist};
      }
    }
    door.disabled=!b;door.textContent=homeHere?'Evə gir':b&&d.venues.some(([i])=>i===b.id)?'İçəri gir':'Bax';
    if(transit11){door.disabled=false;door.textContent=transit11.key==='tram'?'Tramvaya min':'Tuneldən keç';hud.lastChild.textContent='Digər çıxışa sürətli keçid'}
    eat.disabled=!m||!(work||homeHere||d.places[b?.type]?.id===b?.id&&b);
    eat.textContent=homeHere?'Dincəl':work?'İşlə':d.places[b?.type]?.action||'Xidmət';
  };
}

export function highlights(g,V){
 const [a,b,opp]=V.last, speed=g.speed;
 const r=new THREE.WebGLRenderer({antialias:true}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,180);
 const root=document.createElement('div');
 root.style.cssText='position:fixed;inset:0;z-index:10000;background:#143249';
 root.append(r.domElement);
 const tag=document.createElement('button');
 tag.style.cssText='position:absolute;top:6%;left:50%;transform:translateX(-50%);border:none;background:#102439ed;border-radius:15px;padding:13px 21px;color:white;font:bold 16px sans-serif;width:max-content;max-width:93%';
 root.append(tag);document.body.append(root);
 g.panels.close();g.keys.clear();g.setSpeed(0);
 scene.background=new THREE.Color(0x8cc4de);
 scene.add(new THREE.HemisphereLight(0xfffaff,0xa5c7bd,2));
 const sun=new THREE.DirectionalLight(0xffeac4,2);sun.position.set(-8,18,9);scene.add(sun);
 const cube=new THREE.BoxGeometry(),orb=new THREE.SphereGeometry(.5,16,12),mats=new Map();
 function part(parent,color,x,y,z,w,h,d,geo=cube){
  if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color}));
  const o=new THREE.Mesh(geo,mats.get(color));parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o;
 }
 const box=(...args)=>part(scene,...args),white=0xffffff;
 for(let i=-10;i<10;i++)box(i%2?0x228756:0x299460,2*i+1,-.06,0,2,.12,54);
 for(const s of [-1,1]){
  box(white,s*12,.012,-11,.1,.02,14);
  box(white,s*4,1.4,-18,.14,2.8,.14);
  for(let j=0;j<9;j++)box(white,s*4,j*.32,-19,.025,.025,2);
 }
 box(white,0,.02,-4,24,.02,.1);box(white,0,.02,-18,40,.02,.1);
 box(white,0,2.8,-18,8.14,.14,.14);
 for(let j=0;j<=24;j++)box(white,j/3-4,1.4,-20,.023,2.8,.023);
 for(let j=0;j<10;j++)box(white,0,j*.31,-20,8,.023,.023);
 for(let i=0;i<8;i++)box(i%2?0x16497c:0x315e93,0,i*.62,-23-i,65,1.4,1.3);
 const shirt=[0x159472,0x2359aa,0xbf3e27,0x733c97][V.color];
 const crowd=new THREE.InstancedMesh(cube,new THREE.MeshStandardMaterial(),480);
 for(let i=0;i<480;i++){
  const row=Math.floor(i/60);
  crowd.setMatrixAt(i,new THREE.Matrix4().makeScale(.53,.78,.5).setPosition((i%60-30)*.93,row*.62+1,-23-row));
  crowd.setColorAt(i,new THREE.Color([white,shirt,0xefac37,0x30426b,0x952e4e][(i*i+row+i)%5]));
 }
 scene.add(crowd);
 const players=[];
 for(let i=0;i<9;i++){
  const o=new THREE.Group();scene.add(o);const jersey=i===8?0xff9910:i%2?0xffffff:shirt;
  const skin=i%3?0xd88e5f:0x965438;
  part(o,skin,0,1.68,0,.43,.5,.42,orb);part(o,0x36252b,0,1.84,0,.45,.26,.45,orb);
  part(o,jersey,0,1.18,0,.58,.62,.37);part(o,0x142739,0,.79,0,.56,.25,.4);
  part(o,0x14553b,.12,.01,-.08,1.28,.02,.62,orb);
  const legs=[];
  for(const s of [-1,1]){
   const leg=new THREE.Group();leg.position.set(s*.15,.74,0);o.add(leg);legs.push(leg);
   part(leg,skin,0,-.23,0,.18,.42,.22);part(leg,jersey,0,-.52,0,.17,.32,.19);part(leg,0x161c31,0,-.66,-.07,.21,.15,.37);
   part(o,skin,s*.44,1.06,0,.15,.56,.18).rotation.z=s*.35;
   part(o,jersey,s*.35,1.34,0,.21,.29,.29).rotation.z=s*.35;
  }
  players.push({o,legs});
 }
 const ball=box(white,0,.2,0,.44,.44,.44,orb),shadow=box(0x15543a,0,.02,0,.5,.02,.46,orb);
 let id,start=performance.now(),prev=-1;
 function play(now){
  const t=(now-start)/3600,idx=Math.floor(t)%Math.max(1,a+b),u=t%1,away=idx>=a&&b>0;
  if(prev!==idx){prev=idx;tag.textContent=V.club+'   '+a+' – '+b+'   '+opp+'  ·  '+(a+b?'Qol '+(idx+1):'Zərbə')+'   |   Çıx ×';}
  if(r.domElement.width!==innerWidth||r.domElement.height!==innerHeight){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
  const kick=Math.max(0,Math.min(1,(u-.42)*2.35)),z=-1-Math.min(.42,u)*13,side=idx%2?1:-1;
  ball.position.set(side*kick*(a+b?3.25:5.35),.23+Math.sin(kick*2.6)*1.7,z-1-kick*12.26);shadow.position.set(ball.position.x,.02,ball.position.z);
  players.forEach(({o,legs},i)=>{
   const j=i^(away&&i<8?1:0);
   o.position.set(j===8?-side*kick*1.7:j?(j%2?-1:1)*(1.5+j*.92):0,j===8?kick*.6:0,j===8?-17.6:z+(j?Math.sin(j*4)*5:0));
   o.rotation.y=j%2||j===8?Math.PI:0;o.rotation.z=j===8?side*kick*1.3:0;
   legs[0].rotation.x=Math.sin(t*36)*.54;legs[1].rotation.x=j?-legs[0].rotation.x:Math.sin(kick*Math.PI)*1.25-legs[0].rotation.x;
  });
  cam.position.set(6+u*3,4.4,cam.aspect<1?14:5-u*4);cam.lookAt(0,1,-8-kick*7);r.render(scene,cam);id=requestAnimationFrame(play);
 }
 tag.onclick=g.endWalk=()=>{cancelAnimationFrame(id);root.remove();cube.dispose();orb.dispose();crowd.dispose();mats.forEach(m=>m.dispose());r.dispose();r.forceContextLoss();g.endWalk=null;g.setSpeed(speed);};
 id=requestAnimationFrame(play);
}
