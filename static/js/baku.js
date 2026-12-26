import * as THREE from 'three';
import {Geo,FX,instanced,U} from './geo.js';

const names=['NAR  •  ÇAY EVİ','KİTAB EVİ','FOTO  •  35','İPƏK','SƏS  •  PLAKLAR','ÇİÇƏK','KÖHNƏ BAKI','XƏZRİ'];
const ink=0x20272a,gold=0xd2a35b,cream=0xffebc5;
const colors=[0x852a34,0x164640,0x27354b,0x733859,0x135665,0xb54a48,0x503126,0x343238];
export const pos9=i=>105+10*i+(i>=4?10:0);
export function prepare9(r,cat){
 r.status.buildings=r.status.buildings.filter(([,t,x,z])=>!(x>=10&&x<19&&z<=29&&z+cat.buildings[t].size>28));
 r.layout.trees=r.layout.trees.filter(n=>!(n%64>=10&&n%64<19&&Math.floor(n/64)===29));
}
function facade(i,style){
 const g=new Geo(),rich=style==='C',pop=style==='B',trim=pop?0xfff2da:cream;
 const wall=(pop?[0xffaf83,0x7fcfc7,0xf9db91,0xd791a1]:[0xe0c49d,0xd3bc97,0xbda480,0xe6d9bf])[i%4];
 const accent=colors[i],floors=[3,2,3,4][i%4],roof=4.8+floors*3.5;
 g.box(0,0,-5,10,.2,20,0xc8bdae);
 g.box(0,.12,-6.4,9.99,roof,16.8,wall);
 for(let y of [0.2,4.36,roof-.34,roof]){
  g.box(0,y,-6.25,10,.22,17.35,trim);
  g.box(0,y+.22,-6.26,10,.12,17.59,gold);
 }
 for(const x of [-4.74,-1.61,1.61,4.74]){
  g.box(x,.18,2.1,.52,roof-.2,.49,trim);
  for(const y of [.2,.58,3.62,4,roof-.86])g.box(x,y,2.1,.73,.25,.69,trim);
  if(rich)for(let j=1;j<11;j++)g.box(x,.48+j*.3,2.36,.54,.02,.04,0xb69d80);
 }
 for(let f=0;f<floors;f++){
  const y=5.12+3.5*f;
  for(const x of [-3.17,0,3.17]){
   g.win(0,0,0,x,y,2,1.62,2.28,trim,0x294560);
   g.box(x,y,2.1,.072,2.22,.1,ink);
   g.box(x,y+1.61,2.1,1.59,.08,.1,ink);
   g.box(x,y+2.46,2.15,2.2,.15,.37,trim);
   if(rich){
    g.ring(x,y+2.54,2.17,.78,.076,trim,16,0,true,Math.PI);
    g.box(x,y+3.12,2.18,.25,.26,.22,trim);
   }
   if((f+i)%2===0||x===0){
    g.box(x,y-.27,2.6,2.52,.15,1.21,trim);
    for(const a of [.02,.85])g.box(x,y+a,3.15,2.49,.065,.07,ink);
    for(const a of [-1.2,1.2])g.box(x+a,y+.85,2.59,.068,.065,1.16,ink);
    for(let n=-6;n<=6;n++){
     g.box(x+n*.2,y-.16,3.15,.036,1.04,.04,ink);
     if(rich&&n%2===0)g.ring(x+n*.2,y+.45,3.15,.17,.019,ink,10);
    }
    if(rich||pop){
     g.box(x,y+.4,3.26,1.32,.3,.28,0x814b36);
     for(let j=-3;j<=3;j++){
      g.ball(x+j*.2,y+.75,3.26,.18,.16,.18,0x3f7735,0);
      g.ball(x+j*.2,y+.84,3.37,.116,.12,.116,j%2?0xdc3558:0xffb18c,0);
     }
    }
   }
  }
 }
 for(const x of [-3.17,0,3.17]){
  g.win(0,0,0,x,.32,2.01,2.52,2.85,ink,0x18374c);
  g.box(x,.27,2.14,.062,2.97,.1,gold);
  for(const s of [-1,1])g.box(x+s*1.29,.2,2.13,.11,3.1,.18,accent);
  g.box(x,2.61,2.14,2.57,.09,.1,gold);
  if(x===0){
    for(const s of [-1,1])g.box(s*.16,1.12,2.21,.056,.69,.09,gold);
   }else{
    if(rich){
      for(let row=0;row<2;row++){
        const h=.74+row*.78;
        g.box(x,h,2.33,2.48,.068,.47,0x583427);
        g.box(x,h,2.58,2.36,.032,.02,0xffcb74,FX.GLOW);
        for(let j=0;j<9;j++){
          const a=x+(j-4)*.25,c=colors[(j+row+i)%8];
          if(i===1||i===3||i===7){
            const r=.31+((j*7+row)%5)*.056;
            g.box(a,h+.07,2.32,.22,r,.26,c);
            g.box(a,h+.14,2.46,.18,.024,.016,gold);
          }else if(i===0||i===6){
            g.cyl(a,h+.08,2.35,.09,.105,.22,j%2===0?0x97431c:0xa86838,10);
            g.cyl(a,h+.30,2.35,.112,.098,.05,gold,10);
            g.box(a,h+.155,2.45,.115,.08,.01,cream);
          }else if(j%3===1){
            g.box(a,h+.07,2.36,.5,.45,.15,c);
            g.ring(a,h+.3,2.46,.139,.056,ink,16);
            g.ball(a,h+.3,2.48,.09,.09,.02,gold,1);
          }
        }
      }
    }
    for(let j=-4;j<=4;j++){
     const c=j%2===0?accent:cream;
     g.beam(x+j*.297,3.24,2.16,x+j*.297,2.8,3.7,.3,c);
     g.box(x+j*.297,2.49,3.69,.3,.34,.12,c);
    }
   }
 }
 if(rich)for(const x of [-4.17,4.17]){
  g.cyl(x,.2,3.86,.36,.48,.68,0x753b28);
  g.cyl(x,.86,3.86,.51,.51,.11,0xbd6b46);
  g.ball(x,1.6,3.86,.47,.98,.47,0x345b2c,2);
  for(let j=0;j<27;j++){
   const t=j*2.4,h=j/26,a=.36*Math.sin(h*3.14);
   g.ball(x+a*Math.cos(t),.96+h*1.62,3.86+a*Math.sin(t),.155,.22,.155,[0x446c31,0x658740,0x39592a][j%3],0);
  }
  g.box(x,3.36,2.44,.085,.065,.73,ink);
  g.cyl(x,2.95,2.79,.17,.23,.42,0xffcd79,8,FX.GLOW);
  g.cyl(x,3.37,2.79,.31,.054,.19,ink,8);
 }
 if(i%2===0){
  for(const x of [-2.93,2.93]){
   g.cyl(x,.18,4.07,.085,.05,.7,ink);
   g.cyl(x,.88,4.07,.48,.48,.065,0x885231,18);
   for(const s of [-1,1]){
    g.cyl(x+.73*s,.18,4.07,.065,.055,.44,ink);
    g.cyl(x+.73*s,.62,4.07,.26,.26,.09,accent);
    g.box(x+.95*s,.65,4.07,.064,.52,.45,0x704231);
   }
   g.cyl(x,.95,4.07,.07,.11,.14,cream);
  }
 }
 if(rich){
  for(let j=0;j<20;j++){
   const h=t=>6.85-1.22*Math.sin(Math.PI*t/20),z=2+j*.55;
   g.beam(0,h(j),z,0,h(j+1),z+.55,.024,ink);
   if(j%2)g.ball(0,h(j)-.1,z,.089,.12,.089,0xffcc75,FX.GLOW);
  }
 }
 return g.build();
}
export function block9(w,style){
 const root=new THREE.Group();w.scene.add(root);
 const lamps=[];
 if(style==='C')for(let i=0;i<2;i++){
   const lamp=new THREE.PointLight(0xffb55b,0,9,1.65);
   w.scene.add(lamp);lamps.push(lamp);
 }
 w.lamps9=lamps;
 for(let i=0;i<8;i++){
  const geo=facade(i,style),mesh=instanced(geo,w.mat,1,w.depth);geo.dispose();
  mesh.setMatrixAt(0,new THREE.Matrix4().makeTranslation(pos9(i),0,295));
  mesh.geometry.attributes.iTint.setXYZ(0,1,1,1);mesh.geometry.attributes.iData.setXYZ(0,.11*i,1,1);
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=128;
  const ctx=cv.getContext('2d');ctx.fillStyle='#'+colors[i].toString(16).padStart(6,'0');ctx.fillRect(0,0,1024,128);
  ctx.strokeStyle='#dfb77a';ctx.lineWidth=3;ctx.strokeRect(8,8,1008,112);
  ctx.textAlign='center';ctx.fillStyle='#ffedc6';ctx.font='bold 67px Georgia';ctx.fillText(names[i],512,87);
  const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(7.2,.9),new THREE.MeshBasicMaterial({map:texture}));
  sign.position.set(pos9(i),3.88,297.55);root.add(sign);
 }
 return ()=>{lamps.forEach(l=>w.scene.remove(l));w.lamps9=[];w.scene.remove(root);for(const m of root.children){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();else{m.material.map.dispose();m.material.dispose();}}};
}
export function look9(w,s){
 w.style9=s;U.uLook.value=s==='B'?1:s==='A'?0:2;
 w.canvas.style.filter=s==='B'?'saturate(1.32) brightness(1.06)':s==='A'?'none':'contrast(1.055) saturate(.97)';
}
