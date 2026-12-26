import * as T from 'three';
import {Geo,FX} from './geo.js';
export const paints=[0xffd5a5,0x83dacf,0xff9185,0xa5c7ff,0xfff2c5,0xf4f1ea,0xd9c3a0,0xc98b6b,0x9fb7a0,0x8fa3b8,0xe6b8c8,0x7d7f83,0xe0b040,0x2a3f66];
function person(g,x,z,c){
 for(const i of [-1,1])g.box(x+.13*i,.09,z,.19,.73,.24,0x273746);
 g.box(x,.8,z,.58,.67,.35,c);g.ball(x,1.65,z,.25,.28,.23,0xd7966b,1);g.box(x,1.84,z,.43,.15,.41,0x44261c)
}
function group(w,g,x=0,z=0){
 const m=new T.Mesh(g.build(),w.mat);m.position.set(x,0,z);m.castShadow=m.receiveShadow=true;
 w.scene.add(m);w.metroMeshes.push(m);return m
}
const pt=t=>[t%64*10+5,Math.floor(t/64)*10+5];
export function urban(w,p){
 for(const m of w.metroMeshes||[]){w.scene.remove(m);m.geometry.dispose()}
 w.metroMeshes=[];w.vehicles11=[];w.sites11=[];w.tram11=null;w.metro=p;
 if(!p)return;
 w.clock11=Date.now()/1000-p.now;
 const g=new Geo(),lite=w.quality==='low',gold=0xffb533,white=0xf6f3de;
 for(const b of w.list){
  const site=p.sites?.[b.id],zone=p.zones?.[Math.floor(b.x/8)+8*Math.floor(b.z/8)]||0;
  if(site&&site[1]>p.now){
   w.birth.set(b.id,0);
   const q=new Geo(),x=b.size*4;
   q.box(0,.07,0,x*2,.35,x*2,0x919692);
   for(const i of [-1,1]){person(q,i*2,x,0xff8129);q.box(i*2,1.89,x,.53,.18,.53,gold)}
   q.box(0,.6,-x,4,.55,1.8,0x38444c);q.box(-1.5,1,-x,1.36,1.46,1.67,gold);
   q.ball(.56,1.8,-x,1.46,.95,.95,white,2);
   for(const i of [-1,1])for(const j of [-1,1])q.ball(1.3*i,.57,-x+j*.83,.53,.53,.21,0x232a33,1);
   w.sites11.push([group(w,q,b.cx,b.cz),site[1]]);
  }
  if(b.type==='ruin')continue;
  if(zone||p.colors?.[b.id]!==undefined){
   const q=new Geo(),z=b.size*4.15,h=Math.min(4,b.h*.55);
   q.box(0,h,z,b.size*6,.26,1.35,paints[p.colors?.[b.id]??(zone===2?4:1)]);
   if(zone>0)for(const x of [-2,2]){q.box(x,h+.24,z+.36,1.6,.38,.6,0x794734);for(let j=-1;j<=1;j++)q.ball(x+j*.47,h+.76,z+.35,.27,.28,.26,j?0x3b854b:0xfe6280,1)}
   if(zone===2)q.box(0,h+.28,z+.63,4,.14,.12,gold,FX.GLOW);
   group(w,q,b.cx,b.cz).rotation.y=b.rot*Math.PI/2;
  }
  if(!lite&&['house','apartment'].includes(b.type)&&b.id%2===0){
   const a=b.rot*Math.PI/2,z=4.2*b.size;
   for(let i=-2;i<=2;i++)g.box(b.cx+Math.cos(a)*i+Math.sin(a)*z,2.8,b.cz-Math.sin(a)*i+Math.cos(a)*z,.65,.9,.55,[white,0x3191bc,0xde6347][(i+2)%3]);
   g.beam(b.cx+Math.sin(a)*z-3*Math.cos(a),3.72,b.cz+Math.cos(a)*z+3*Math.sin(a),b.cx+Math.sin(a)*z+3*Math.cos(a),3.72,b.cz+Math.cos(a)*z-3*Math.sin(a),.05,0x4b514f)
  }
  if(['shop','bus','market','bakery'].includes(b.type)){
   const x=b.cx+Math.sin(b.rot*Math.PI/2)*4,z=b.cz+Math.cos(b.rot*Math.PI/2)*4;
   person(g,x,z,0xdd694a);person(g,x+1,z,0x217884);
   if(b.type!=='bus'){g.box(x,.1,z+.6,2,.9,.52,0xbb7a42);g.cone(x,2.3,z,1.6,.6,0xfaab32,8);g.box(x,1,z,.08,1.7,.08,white)}
  }
 }
 for(const kind of ['bridge','tram','tunnel']){
  const path=p[kind];if(!path)continue;
  const [x,z]=pt(path[0]),[x1,z1]=pt(path.at(-1)),len=(path.length-1)*10;
  const q=new Geo();
  if(kind==='bridge'){
   for(const s of [-4.7,4.7]){
    for(const t of [.22,.78])q.box(t*len,0,s,.9,18,1,white);
    for(let i=0;i<40;i++){
     const ht=t=>t<.22?1+t*76:t>.78?1+(1-t)*76:3+184*(t-.5)**2;
     q.beam(i*len/40,ht(i/40),s,(i+1)*len/40,ht((i+1)/40),s,.22,gold,FX.GLOW);
     if(i%2===0)q.box(i*len/40,.24,s,.14,ht(i/40),.14,white)
    }
   }
  }else if(kind==='tunnel'){
   for(const t of [0,len]){
    for(const s of [-4,4])q.box(t,0,s,2.6,4.8,.65,0x696f73);
    q.box(t,4.8,0,3,.8,9,0x374050);q.box(t,4.9,0,3.2,.28,5,0x65f9d8,FX.GLOW)
   }
  }else{
   for(const s of [1,2.6])q.box(len/2,.16,s,len,.06,.12,0xa5adb2);
   const v=new Geo();v.box(0,.3,1.8,8,2.6,2,0x139289);v.box(0,1.48,1.8,7.8,1.12,2.09,0x17334a,FX.WIN);v.box(0,2.9,1.8,8,.23,2.2,white);
   const m=group(w,v,x,z);m.rotation.y=-Math.atan2(z1-z,x1-x);w.tram11={m,x,z,x1,z1}
  }
  group(w,q,x,z).rotation.y=-Math.atan2(z1-z,x1-x)
 }
 w.eventMeshes=[];w.eventTime=p.eventDue;
 const people11=new Geo();
 if(p.eventDue===undefined||p.eventDue<=p.now||p.eventDue-p.now>74){
  const type=(p.eventDue-p.now>74?p.event-1:p.event||0)%6;
  const [x,z]=pt(w.roads.has(1928)?1928:w.roads.keys().next().value||1928);
  for(let j=0;j<(lite?4:10);j++)person(people11,x+j*.8-3,z+3,j%2?0xe96539:0x4198e9);
  if(type<=1){
   const v=new Geo();v.box(0,.48,0,4.4,1.85,2,type?0xdb3327:white);v.box(-1.6,1.52,0,1.26,.72,2.1,0x294053);
   for(const i of [-1,1]){v.box(i*.55,2.32,0,.58,.32,.45,i>0?0xff2222:0x204dff,FX.GLOW);for(const j of [-1,1])v.ball(i*1.4,.5,j,.52,.5,.23,0x1a1c22,1)}
   v.box(0,1.4,1.02,.85,.25,.08,0xc52621);v.box(0,1.1,1.04,.25,.85,.08,0xc52621);
   w.vehicles11.push([group(w,v,x,z),x]);people11.car(x+5,z+1,.44,0xf29d32);
   if(type)for(let i=0;i<4;i++)people11.cone(x+4+i*.51,1,z+1,.6,2+i*.46,0xff6323,6,FX.GLOW)
  }else if(type===2){for(let i=-2;i<=2;i++){people11.box(x+i,1,z+3,.08,2,.08,white);people11.box(x+i,2.5,z+3,.94,.6,.12,0xf6ce65)}}
  else{people11.box(x,.1,z-3,8,.7,2,0x162f44);for(const s of [-1,1]){people11.box(x+s*3,.8,z-3,1,2.5,1,0x232530);people11.ball(x+s*3,3.6,z-3,.42,.42,.42,0xef4795,1,FX.GLOW)}person(people11,x,z-3,gold)}
 }
 if(people11.p.length)w.eventMeshes.push(group(w,people11));
 for(const [id,cells] of Object.entries(p.plots||{})){
   const i=+id,x=80+115*i,z=-29;
   g.box(x,-8,z,86,9,50,[0x889579,0x8fba65,0x72a456,0xedd396,0x8eaa6a][i]);
   g.box(x,1,z,86,.1,i===4?12:5,0x444c52,FX.ROAD);
   for(let j=-40;j<=40;j+=5)g.box(x+j,1.14,z,2.8,.06,.19,white);
   if(i===0)for(const j of [-25,0,25]){
     const h=j?25:36;g.cone(x+j,0,z-32,21,h,0x657684,8);g.cone(x+j,h*.66,z-32,7.3,h*.35,white,8)
   }
   if(i===3)g.flat(x,1.16,z-21,86,8,0x21a3ba,FX.POOL);
   if(i===4)for(let j=-36;j<=36;j+=12)g.car(x+j,z+3,Math.PI/2,j%24?0xe85234:white,1.22);
   for(let n=0;n<6;n++){
     const u=x+25*(n%3-1),v=z+(n<3?-12:12);
     g.box(u,1.08,v,20,.16,12,0xe8d0a4);
     if(!cells.includes(n))continue;
     const h=i===1?4:5;
     g.box(u,1.24,v,10,h,7,[0xc49369,0xffe7b4,0xe6b67e,white,0xffbd37][i]);
     if(i<3)g.gable(u,h+1.24,v,10,3,7,i===0?0x444c55:0xb04c2b,0xf4dbb1,'x',.65);
     else g.box(u,h+1.26,v,12,.47,9,i===3?0x14868a:0x2b4f62);
     g.box(u,1.3,v+3.55,1.7,2.8,.16,0x603725);
     for(const j of [-3,3])g.box(u+j,2.7,v+3.59,1.75,1.65,.18,0x507683,FX.WIN);
     for(const j of [-8,8]){
       g.cyl(u+j,1.2,v,.3,.23,3.5,0x68412a,8);
       if(i===0)g.cone(u+j,3,v,1.9,6,0x245f4a,9);
       else g.ball(u+j,5.6,v,2.4,2.7,2.1,0x458b50,1)
     }
     if(i===3)g.cone(u+5,4,v+4,2.7,1.5,0xe54e39,12);
   }
 }
 if(g.p.length)group(w,g)
}
export function motion(w,t){
 const now=Date.now()/1000-w.clock11;
 if(w.metro&&w.eventTime&&now>=w.eventTime){w.eventTime=0;urban(w,{...w.metro,now,eventDue:0});}
 if(w.eventTime&&now<w.eventTime-0.1&&now>w.eventTime-74){
   for(const m of w.eventMeshes)m.visible=false;
   for(const [m] of w.vehicles11)m.visible=false;
 }
 const a=w.tram11;if(a){const k=.5+.48*Math.sin(t*.43);a.m.position.set(a.x+(a.x1-a.x)*k,0,a.z+(a.z1-a.z)*k)}
 for(const [m,x] of w.vehicles11||[])m.position.x=x-32+Math.min(32,(t%16)*5);
 for(const [m,end] of w.sites11||[])m.visible=end>Date.now()/1000-w.clock11
}
