import {thumb} from './touch.js';
import * as THREE from 'three';
import { carGeo } from './cars.js';
import { instanced } from './geo.js';

const point=n=>[n%64*10+5,Math.floor(n/64)*10+5];
export function drive(g,d,kind,own=null,origin=null){
  const w=g.world,r=d.p.routes,path=d.atlas.path;
  if(!path.length)return g.ui.toast('Daha uzun yol çək.','route');
  if(kind!=='free'&&(r.fuel<5||r.wear>=100))return g.ui.toast('Qarajda yanacağı və təmiri yoxla.','car');
  g.endWalk?.();g.setToolOff();g.unfollow();g.panels.close();g.ui.tray(null);g.keys.clear();
  if(origin){
    const cost=n=>{const [x,z]=point(n);return Math.hypot(x-origin.x,z-origin.z)};
    const a=[...w.roads.keys()].sort((a,b)=>cost(a)-cost(b)).find(n=>[1,-1,64,-64].some(k=>w.roads.has(n+k)));
    if(a!==undefined)path.splice(0,path.length,a,a+[1,-1,64,-64].find(k=>w.roads.has(a+k)));
  }
  const prev=g.speed;g.setSpeed(0);
  const [x0,z0]=point(path[0]),[x1,z1]=point(path[1]);
  let yaw=Math.atan2(x1-x0,z1-z0),x=x0-2.25*Math.cos(yaw),z=z0+2.25*Math.sin(yaw);
  let crash=false;
  let speed=0,elapsed=0,index=1,speeding=false,ended=false;
  const geom=carGeo((own?.model||r.car)==='suv'?'suv':kind==='taxi'?'taxi':'sedan');
  if(own?.model==='coupe'){
    geom.scale(1.06,.84,.96);
  }else if(own?.model==='classic'){
    geom.scale(.97,1.02,1.09);
  }
  const car=instanced(geom,w.mat,1,w.depth);
  geom.dispose();car.castShadow=true;car.receiveShadow=true;
  const paint=own&&/^#[0-9a-f]{6}$/i.test(own.color)?new THREE.Color(own.color):new THREE.Color(.95,.17,.03);
  const v=d.p.v8;
  if(!own?.color&&v.paint)paint.setHex([0xe55d22,0x1c7ef2,0x15ac74,0xc41b38,0xf2eee5][v.paint]);
  if(v.clean>g.status.day)paint.multiplyScalar(1.2);
  car.geometry.attributes.iTint.setXYZ(0,paint.r,paint.g,paint.b);
  if(v.rims){
    const pos=car.geometry.attributes.position,c=car.geometry.attributes.color;
    for(let i=0;i<pos.count;i++)if(Math.abs(pos.getX(i))>.82&&pos.getY(i)<.52&&pos.getY(i)>.17&&Math.abs(Math.abs(pos.getZ(i))-1.38)<.19)c.setXYZ(i,.84,.46,.08);
  }
  const dummy=new THREE.Object3D();
  const marker=new THREE.Mesh(new THREE.TorusGeometry(2.6,.12,6,32),new THREE.MeshBasicMaterial({color:0xffbd37}));
  marker.rotation.x=Math.PI/2;
  marker.visible=kind!=='free';
  w.scene.add(car,marker);
  const pad=document.createElement('div');
  pad.id='walkpad';pad.className='wheel7';
  pad.innerHTML='<strong></strong><div><button data-step="a">←</button><button data-step="s">↓</button><button data-step="w">↑</button><button data-step="d">→</button><button data-exit>Çıx</button></div>';
  const hud=document.createElement('div');hud.id='drive7';
  hud.innerHTML='<b></b><span></span><canvas width="190" height="94"></canvas>';
  document.body.append(pad,hud);document.body.classList.add('strolling');
  const stick=thumb(pad,true);
  const cv=hud.lastChild,ctx=cv.getContext('2d');
  for(const b of pad.querySelectorAll('[data-step]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);g.keys.add(b.dataset.step);};
    b.onlostpointercapture=()=>g.keys.delete(b.dataset.step);
  }
  const ride=d.ride10;
  let remote=null;
  if(ride){
    const guest=ride.op==='join';
    if(guest){
      pad.classList.add('passenger10');
      pad.querySelectorAll('[data-step],.stick92').forEach(b=>b.style.display='none');
    }
    const sync=async()=>{
      if(ended)return;
      try{
        const state=await g.req('/api/ride10',{body:{...ride,x,z,yaw,speed}});
        if(ended)return;
        if(guest)remote=state.car;
      }catch(e){if(!ended){g.endWalk?.();g.ui.error(e);}return;}
      if(!ended)setTimeout(sync,520);
    };
    sync();
  }
  const exit=()=>{
    if(ended)return;
    ended=true;
    if(ride?.op==='drive')g.req('/api/ride10',{body:{op:'stop',name:ride.name}}).catch(()=>{});
    g.keys.clear();w.street=null;w.scene.remove(car,marker);
    marker.geometry.dispose();marker.material.dispose();car.geometry.dispose();car.dispose();
    w.camera.fov=w.w<w.h?48:36;w.camera.near=2;w.camera.updateProjectionMatrix();
    stick.dispose();pad.remove();hud.remove();document.body.classList.remove('strolling');
    w.focus(x,z,70);w.goal.pitch=.66;g.endWalk=null;g.setSpeed(prev);
  };
  g.endWalk=exit;pad.querySelector('[data-exit]').onclick=exit;
  const valid=(a,b)=>a>=0&&a<640&&b>=0&&b<640&&w.roads.has(Math.floor(a/10)+64*Math.floor(b/10));
  w.street=dt=>{
    if(ride?.op==='join'){
      if(remote){
        const f=Math.min(1,dt*5);
        x+=(remote.x-x)*f;z+=(remote.z-z)*f;
        yaw+=Math.atan2(Math.sin(remote.yaw-yaw),Math.cos(remote.yaw-yaw))*f;
        speed=remote.speed;
      }else speed=0;
    }else{
    const held=k=>stick.held(g,k);
    if(speed||held('w')||held('s'))elapsed+=dt;
    speed+=dt*(held('w')*(own?.model==='coupe'?13:10)-held('s')*14);
    if(!held('w')&&!held('s'))speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-dt*5);
    speed=Math.max(-5,Math.min(speed,15+r.tune*2+(own?.model==='coupe'?4:(own?.model||r.car)==='suv'?2:0)));
    yaw+=(held('a')-held('d'))*dt*(own?.model==='classic'?1.55:1.85)*Math.min(1,Math.abs(speed)/3)*Math.sign(speed);
    const dx=Math.sin(yaw),dz=Math.cos(yaw),nx=x+speed*dt*dx,nz=z+speed*dt*dz;
    if([2,-2].every(a=>[-.93,.93].every(b=>valid(nx+dx*a+dz*b,nz+dz*a-dx*b)))){x=nx;z=nz;}
    else {if(Math.abs(speed)>8)crash=true;speed=0;}
    }
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    if(speed>13.89&&kind==='taxi')speeding=true;
    const [tx,tz]=point(path[index]);
    if(kind!=='free' && Math.hypot(tx-x,tz-z)<4.25){
      if(++index>=path.length){
        const ticks=Math.max(1,Math.round(elapsed*100));
        exit();
        g.act({action:'journey',op:'r_finish',key:String(r.route),kind,path,ticks,speeding,crash},'cash').then(ok=>{
          if(ok){g.panels.tab.journey='garage';g.panels.show('journey');}
        });
        return;
      }
    }
    marker.position.set(tx,.47,tz);
    dummy.position.set(x,.12,z);dummy.rotation.y=yaw;dummy.updateMatrix();
    car.setMatrixAt(0,dummy.matrix);car.instanceMatrix.needsUpdate=true;
    const distance=w.w<w.h?8.1:6.8;
    w.cam.target.set(x,0,z);w.cam.dist=10;w.cam.yaw=yaw+Math.PI;
    w.camera.position.set(x-dx*distance,3.55,z-dz*distance);
    w.camera.lookAt(x+dx*5,.95,z+dz*5);
    if(w.camera.fov!==61||w.camera.near!==.15){w.camera.fov=61;w.camera.near=.15;w.camera.updateProjectionMatrix();}
    hud.firstChild.textContent=hud.firstChild.dataset.region||{taxi:'Taksi · 50 km/saat',race:'Vaxta qarşı',cargo:'Yükdaşıma',free:'Sərbəst sürüş'}[kind];
    hud.children[1].textContent=kind==='free'?'Yanacaq sərf edilmir':index+' / '+(path.length-1)+'   •   '+elapsed.toFixed(1)+' s'+(speeding?'  −12 ₼':'');
    pad.firstChild.textContent=(v.plate?v.plate+' · ':'')+(crash?'Zədə · ':'')+Math.round(Math.abs(speed)*3.6)+' km/saat  ·  '+(kind==='free'?'Sərbəst':r.fuel+'% yanacaq');
    if(ride)hud.children[1].textContent=ride.op==='drive'?'Sürücü · '+ride.name:remote?'Sərnişin · '+ride.name:'Sürücü gözlənilir';
    ctx.clearRect(0,0,190,94);
    ctx.save();ctx.translate(95-x*.95,47-z*.95);ctx.scale(.95,.95);
    ctx.fillStyle='#547484';
    for(const t of w.roads.keys()){const [a,b]=point(t);if(Math.abs(a-x)<110&&Math.abs(b-z)<60)ctx.fillRect(a-5,b-5,10,10);}
    if(kind!=='free'){
      ctx.lineWidth=3;ctx.strokeStyle='#ffbd37';ctx.beginPath();ctx.moveTo(x,z);
      for(const t of path.slice(index))ctx.lineTo(...point(t));ctx.stroke();
    }
    ctx.translate(x,z);ctx.rotate(-yaw);ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(5,-5);ctx.fill();ctx.restore();
  };
}

// İki sürücü üçün eyni server saatı, sabit zolaqlar və mövqelər arasında yumşaq keçid.
export async function sprint(g,name){
  const w=g.world,old=g.state,goal={...w.goal},prev=g.speed,hour=w.sky.hour;
  const track=await g.req('/api/region/0');
  if(g.state!==old||g.panels.open!=='journey')return;
  g.panels.close();g.setSpeed(0);g.unfollow();g.keys.clear();g.setToolOff();g.ui.tray(null);
  w.noMarkers=true;w.load(track,g.catalog);w.sky.hour=15;
  const cars=[0,1].map(i=>{
    const geom=carGeo('sedan'),m=instanced(geom,w.mat,1,w.depth);
    geom.dispose();m.castShadow=m.receiveShadow=true;
    m.geometry.attributes.iTint.setXYZ(0,...(i?[.03,.44,.95]:[.96,.11,.025]));
    w.scene.add(m);return m;
  });
  const pad=document.createElement('div'),hud=document.createElement('div');
  pad.id='walkpad';pad.className='wheel7';hud.id='drive7';
  pad.innerHTML='<strong>200 m · Bakı</strong><div><button data-gas>↑</button><button data-gear>1 ↑</button><button data-exit>Çıx</button></div>';
  hud.innerHTML='<b></b><span>Dostunu gözlə…</span><small>Qazı saxla · vaxtında pillə dəyiş</small>';
  hud.firstChild.textContent='Sprint · '+name;
  document.body.classList.add('strolling');document.body.append(pad,hud);
  let ended=false,gas=false,gear=1,reqGear=1,frame=null,errors=0;
  const dummy=new THREE.Object3D(),dist=[0,0];
  const up=pad.querySelector('[data-gas]'),shift=pad.querySelector('[data-gear]');
  up.onpointerdown=e=>{up.setPointerCapture(e.pointerId);gas=true;};
  up.onlostpointercapture=()=>gas=false;
  shift.onclick=()=>reqGear=Math.min(3,gear+1);
  const exit=g.endWalk=()=>{
    if(ended)return;
    ended=true;g.endWalk=null;w.street=null;g.keys.clear();
    g.req('/api/sprint',{body:{name,exit:true}}).catch(()=>{});
    for(const m of cars){w.scene.remove(m);m.geometry.dispose();m.dispose();}
    pad.remove();hud.remove();document.body.classList.remove('strolling');
    w.noMarkers=false;w.load(old,g.catalog);w.sky.hour=hour;Object.assign(w.goal,goal);
    w.camera.fov=w.w<w.h?48:36;w.camera.near=2;w.camera.updateProjectionMatrix();g.castRefresh();g.setSpeed(prev);
  };
  pad.querySelector('[data-exit]').onclick=exit;
  const poll=async()=>{
    if(ended)return;
    try{
      frame=await g.req('/api/sprint',{body:{name,gas:gas||g.keys.has('w'),gear:reqGear}});
      if(ended)return;
      errors=0;
      const {cars:q,lane:i,clock}=frame,m=q[i],other=q[1-i];
      gear=m.gear;
      const ready=gear<3&&m.v>=gear*8;
      shift.textContent=gear+(ready?' ↑':'');shift.style.background=ready?'#cc671b':'#ffffff24';
      pad.firstChild.textContent=(v.plate?v.plate+' · ':'')+(crash?'Zədə · ':'')+Math.round(m.v*3.6)+' km/saat · '+Math.floor(m.x)+' / 200 m';
      let msg=clock===null?'Dostunu gözlə…':clock<0?'Start · '+Math.ceil(-clock):clock.toFixed(1)+' s · Rəqib '+Math.floor(other.x)+' m';
      if(m.end||other.end){
        msg=m.end===other.end?'Heç-heçə':m.end&&(!other.end||m.end<other.end)?'Qalib gəldin!':'Dostun qalib gəldi';
        hud.lastChild.textContent='Nəticə · '+Math.min(m.end||Infinity,other.end||Infinity).toFixed(2)+' s';
      }
      hud.children[1].textContent=msg;
      if(m.end||other.end||clock>60){if(clock>60)hud.children[1].textContent='Vaxt bitdi';return;}
    }catch(e){if(++errors>=3){hud.children[1].textContent=e.message;return;}}
    if(!ended)setTimeout(poll,240);
  };
  w.street=dt=>{
    const lane=frame?.lane||0;
    for(let i=0;i<2;i++){
      const v=frame?.cars[i];
      if(v)dist[i]+=((v.x||0)-dist[i])*(1-Math.exp(-dt*10));
      dummy.position.set(45+dist[i],.11,305+(i?2.3:-2.3));dummy.rotation.y=Math.PI/2;dummy.updateMatrix();
      cars[i].setMatrixAt(0,dummy.matrix);cars[i].instanceMatrix.needsUpdate=true;
    }
    const x=45+dist[lane],z=305+(lane?1.38:-1.38);
    w.cam.target.set(x,0,z);w.cam.dist=14;w.camera.position.set(x-8,4.1,z);
    w.camera.lookAt(x+5,1,z);w.camera.fov=60;w.camera.near=.18;w.camera.updateProjectionMatrix();
  };
  poll();
}
