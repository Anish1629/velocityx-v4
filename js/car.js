'use strict';
const CarModel = (()=>{
const T=THREE, PI=Math.PI;
// side profiles [z, y]; car faces +z
const PROFILES={
 coupe:{body:[[-2.25,.35],[-2.3,.95],[-1.7,1.02],[-.9,1.0],[.85,.92],[2.1,.72],[2.3,.5],[2.25,.28]],cab:[[-1.55,.98],[-.75,1.42],[.2,1.42],[1.0,.92]],wb:1.38,r:.36},
 sedan:{body:[[-2.35,.38],[-2.4,1.02],[-1.6,1.08],[.9,.98],[2.2,.8],[2.4,.55],[2.35,.3]],cab:[[-1.55,1.04],[-.95,1.5],[.35,1.5],[1.05,.98]],wb:1.45,r:.36},
 muscle:{body:[[-2.45,.4],[-2.48,1.08],[-1.5,1.1],[.6,1.02],[2.4,.92],[2.52,.65],[2.45,.34]],cab:[[-1.5,1.08],[-.8,1.45],[.05,1.45],[.7,1.02]],wb:1.5,r:.37},
 super:{body:[[-2.2,.34],[-2.28,.9],[-1.4,.98],[-.4,.86],[.9,.74],[2.15,.46],[2.3,.3],[2.2,.22]],cab:[[-1.2,.9],[-.3,1.2],[.35,1.18],[1.15,.72]],wb:1.36,r:.36},
 hyper:{body:[[-2.3,.3],[-2.38,.88],[-1.5,1.0],[-.3,.86],[1.0,.76],[2.2,.48],[2.38,.28],[2.3,.2]],cab:[[-1.35,.92],[-.2,1.18],[.5,1.14],[1.3,.72]],wb:1.42,r:.37},
 gt:{body:[[-2.2,.32],[-2.25,.92],[-1.2,.98],[.2,.9],[1.4,.78],[2.3,.56],[2.35,.26]],cab:[[-1.5,.94],[-.75,1.3],[-.05,1.28],[.55,.86]],wb:1.4,r:.37},
 rear:{body:[[-2.15,.36],[-2.22,.82],[-1.5,1.0],[.8,.92],[1.5,.82],[2.1,.66],[2.25,.45],[2.15,.28]],cab:[[-1.7,.92],[-.6,1.36],[.2,1.36],[.95,.9]],wb:1.26,r:.36},
};
const ACCENTS={Auto:null,White:'#f4f4f4',Black:'#121318',Red:'#d5101d',Yellow:'#ffd200',Cyan:'#00d8ff',Orange:'#ff6a00',Lime:'#8cff2e'};
const coarse=matchMedia('(pointer: coarse)').matches;
const std=o=>new T.MeshStandardMaterial(o);
const cached={};const share=(k,make)=>cached[k]||(cached[k]=make());

/* ---------- shared materials ---------- */
const tyreM=std({color:'#1c1d21',roughness:.92}),sideM=std({roughness:.85}),carbon=std({roughness:.42,metalness:.45}),
  chrome=std({color:'#dfe4ea',metalness:1,roughness:.16}),black=std({color:'#08090b',roughness:.7}),gloss=std({color:'#0b0c10',roughness:.15,metalness:.5}),
  plastic=std({color:'#1a1c21',roughness:.6}),lens=new T.MeshPhysicalMaterial({color:'#cfe6ff',roughness:.04,metalness:.1,transparent:true,opacity:.35,clearcoat:1}),
  amber=std({color:'#ff9500',emissive:'#7a3d00'}),steel=std({color:'#8a9098',metalness:.95,roughness:.35});
const canvasTex=(w,h,draw,rep)=>World.canvasTex(w,h,draw,rep);
Tex.use(tyreM,'tread',14,1,.9);Tex.use(carbon,'carbon',8,8,.5);carbon.color.set('#30343c');
sideM.map=canvasTex(1024,64,g=>{g.fillStyle='#202126';g.fillRect(0,0,1024,64);g.fillStyle='#c9ccd2';g.font='bold 30px sans-serif';g.textBaseline='middle';
  for(let i=0;i<2;i++){g.fillText('VELOCITY  SPORT',60+i*512,32);g.fillText('265/35 R20',350+i*512,32);}},true);
const grilleM=std({color:'#fff',roughness:.5,metalness:.7,map:canvasTex(128,128,g=>{g.fillStyle='#050506';g.fillRect(0,0,128,128);g.strokeStyle='#59606b';g.lineWidth=3;
  for(let y=0;y<=8;y++)for(let x=0;x<=8;x++){const cx=x*16+(y%2)*8,cy=y*16;g.beginPath();for(let i=0;i<=6;i++){const a=i*PI/3;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*9,cy+Math.sin(a)*9);}g.stroke();}},true)});
const discM=std({metalness:.85,roughness:.38,map:canvasTex(256,256,g=>{g.fillStyle='#9a9fa6';g.fillRect(0,0,256,256);g.strokeStyle='#777c83';for(let r=30;r<128;r+=5){g.beginPath();g.arc(128,128,r,0,7);g.stroke();}
  g.fillStyle='#15161a';for(let i=0;i<24;i++){const a=i/24*PI*2;for(const r of[74,98]){g.beginPath();g.arc(128+Math.cos(a+r)*r,128+Math.sin(a+r)*r,5,0,7);g.fill();}}})});

const box=new T.BoxGeometry(1,1,1);
function add(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!m.transparent;g.add(o);return o;}
function B(g,m,x,y,z,sx,sy,sz){const o=add(g,box,m,x,y,z);o.scale.set(sx,sy,sz);return o;}
const rbox=(g,m,x,y,z,sx,sy,sz)=>{ // box with rounded edges
  const r=Math.min(sx,sy,sz)*.32,geo=share('rb'+[sx,sy,sz].join(),()=>{const s=new T.Shape(),w=sx/2-r,h=sy/2-r;s.absarc(w,h,r,0,PI/2);s.absarc(-w,h,r,PI/2,PI);s.absarc(-w,-h,r,PI,PI*1.5);s.absarc(w,-h,r,PI*1.5,PI*2);
    const e=new T.ExtrudeGeometry(s,{depth:Math.max(.001,sz-r),bevelEnabled:true,bevelSize:r*.4,bevelThickness:r/2,bevelSegments:2,curveSegments:4});e.translate(0,0,-(sz-r)/2);return e;});
  return add(g,geo,m,x,y,z);};
const cyl=(g,m,x,y,z,r,h,axis,seg=16,r2=r)=>{const o=add(g,share('cy'+[r,r2,h,seg].join(),()=>new T.CylinderGeometry(r,r2,h,seg)),m,x,y,z);if(axis==='x')o.rotation.z=PI/2;if(axis==='z')o.rotation.x=PI/2;return o;};
function tube(g,m,a,b,r){const va=new T.Vector3(...a),vb=new T.Vector3(...b),d=vb.clone().sub(va),o=add(g,new T.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(va).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}

/* join meshes that share a material, so detail costs few draw calls */
function merge(group,skip){
  group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert(),by=new Map(),gone=[];
  (function walk(o){for(const c of o.children){if(skip.includes(c))continue;if(c.isMesh&&!Array.isArray(c.material)){if(!by.has(c.material))by.set(c.material,[]);by.get(c.material).push(c);gone.push(c);}walk(c);}})(group);
  for(const [mat,list] of by){const pos=[],nor=[],uv=[];
    for(const o of list){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
      const p=g.attributes.position.array,n=g.attributes.normal.array,t=g.attributes.uv;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(n[i]);}
      for(let i=0;i<p.length/3;i++)uv.push(t?t.getX(i):0,t?t.getY(i):0);g.dispose();}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.userData.own=true;const m=new T.Mesh(g,mat);m.castShadow=!mat.transparent;m.receiveShadow=true;group.add(m);}
  for(const o of gone)o.removeFromParent();
}

/* ---------- smooth lofted surfaces ---------- */
const interp=(pts,z)=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const a=pts[i-1],b=pts[i];return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]||1);}return pts[pts.length-1][1];};
const smoothed=(pts,z)=>(interp(pts,z-.09)+interp(pts,z)*2+interp(pts,z+.09))/4;
/* ring(z) returns the half cross-section [x,y] from bottom centre to top centre */
function loft(z0,z1,stations,ring){
  const rings=[];for(let i=0;i<=stations;i++){const t=i/stations,z=z0+(z1-z0)*(t-Math.sin(t*PI*2)*.07),h=ring(z);
    rings.push([...h.map(p=>[p[0],p[1],z]),...h.slice(1,-1).reverse().map(p=>[-p[0],p[1],z])]);}
  const n=rings[0].length,pos=[],idx=[];for(const r of rings)for(const p of r)pos.push(...p);
  for(let i=0;i<stations;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
  for(const [i,flip] of[[0,true],[stations,false]]){const r=rings[i],c=pos.length/3,first=pos.length/3+1;
    let cy=0;for(const p of r)cy+=p[1];pos.push(0,cy/n,r[0][2]);for(const p of r)pos.push(...p); // separate end vertices: crisp edge
    for(let j=0;j<n;j++){const a=first+j,b=first+(j+1)%n;flip?idx.push(c,b,a):idx.push(c,a,b);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/* texture coordinates for liveries: top view in the upper half of the sheet, the two sides below */
function paintUV(geo,z0,z1,W,H){
  const g=geo.toNonIndexed();geo.dispose();const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i+=3){let nx=0,ny=0,x=0;for(let k=0;k<3;k++){nx+=n.getX(i+k);ny+=n.getY(i+k);x+=p.getX(i+k);}
    const side=Math.abs(nx)>Math.abs(ny)*.8&&Math.abs(nx)>1.2;
    for(let k=i;k<i+3;k++){const u=(p.getZ(k)-z0)/(z1-z0),h=Math.min(1,Math.max(0,p.getY(k)/H));let U=u,V;
      if(!side)V=.5+.5*Math.min(1,Math.max(0,.5-p.getX(k)/W));
      else if(x>0){U=1-u;V=.25+.25*h;}else V=.25*h;
      uv[k*2]=U;uv[k*2+1]=V;}}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));g.userData.own=true;return g;
}

/* ---------- liveries, painted onto one sheet ---------- */
function liverySheet(o){
  const {c,car,z0,z1,W,H,arches,lines}=o,S=coarse?512:1024,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');g.scale(S/1024,S/1024);
  const base=c.color,acc=ACCENTS[c.accent]||(lum(base)>.6?'#c0121c':'#f4f4f4'),dark=lum(acc)>.3?'#101116':'#f4f4f4';
  g.fillStyle=base;g.fillRect(0,0,1024,1024);
  const len=z1-z0;
  // top view: X along the car (nose to the right), Y across it
  const X=z=>(z-z0)/len*1024, Ytop=x=>(x/W+.5)*512;
  // sides: ctx is set up so that +x runs rear to front, y is height in metres
  const fit=Math.min(1,(lines.belt-.04)/.92);
  const sides=(fn,real)=>{for(const left of[true,false]){g.save();g.beginPath();g.rect(0,left?512:768,1024,256);g.clip();
    const top=left?512:768;const sx=z=>left?1024-X(z):X(z),sy=y=>top+256-y*(real?1:fit)/H*256;fn(sx,sy,left?-1:1);g.restore();}};
  const poly=(pts,fill)=>{g.fillStyle=fill;g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.fill();};
  const topClip=fn=>{g.save();g.beginPath();g.rect(0,0,1024,512);g.clip();fn();g.restore();};
  const stripe=(x,w,col)=>{g.fillStyle=col;g.fillRect(0,Ytop(x-w/2),1024,Ytop(x+w/2)-Ytop(x-w/2));};
  switch(c.livery){
    case'Twin stripes':topClip(()=>{for(const x of[-.22,.22]){stripe(x,.22,acc);stripe(x+Math.sign(x)*.17,.04,acc);}});break;
    case'Racing':topClip(()=>{stripe(0,.5,acc);stripe(-.34,.07,dark);stripe(.34,.07,dark);});
      sides((sx,sy)=>{poly([[sx(-2.6),sy(.62)],[sx(1.3),sy(.62)],[sx(1.55),sy(.44)],[sx(-2.6),sy(.44)]],acc);
        poly([[sx(-2.6),sy(.4)],[sx(1.6),sy(.4)],[sx(1.68),sy(.34)],[sx(-2.6),sy(.34)]],dark);
        for(const [t,z] of[['APEX',-.3],['NITRO',.1],['KAZE',.45]])word(g,t,sx(z),sy(.53),H,dark,.12);
        roundel(g,String(car.id+7),sx(-.72),sy(.66),H,len,.19);});
      topClip(()=>roundel2(g,String(car.id+7),X(1.45),256,W,len,.3));break;
    case'Side flash':sides((sx,sy)=>{poly([[sx(-2.6),sy(.95)],[sx(-.5),sy(.62)],[sx(1.9),sy(.5)],[sx(-.2),sy(.52)],[sx(-2.6),sy(.62)]],acc);
        poly([[sx(-2.6),sy(.55)],[sx(-.4),sy(.46)],[sx(1.2),sy(.42)],[sx(-.6),sy(.37)],[sx(-2.6),sy(.37)]],'#e1101c');});break;
    case'Geometric':sides((sx,sy)=>{const cols=[acc,dark,acc,'#8d93a0'];let seed=car.id+3;const R=()=>(seed=(seed*48271)%2147483647)/2147483647;
        for(let i=0;i<70;i++){const z=-2.5+Math.pow(R(),1.7)*2.8,y=.2+R()*.9,s=.12+R()*.34*(1-(z+2.5)/3.4);
          poly([[sx(z),sy(y)],[sx(z+s*1.6),sy(y+s*.25)],[sx(z+s*.3),sy(y+s)]],cols[R()*4|0]);}});
      topClip(()=>{for(let i=0;i<9;i++){const x=(i%3-1)*.55,z=z0+i*.16;poly([[X(z),Ytop(x-.3)],[X(z+.7),Ytop(x)],[X(z),Ytop(x+.3)]],i%2?acc:dark);}});break;
    case'Gradient':{const fade=(x0,x1)=>{const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,acc);gr.addColorStop(.3,acc);gr.addColorStop(.72,base);return gr;};
      topClip(()=>{g.fillStyle=fade(0,1024);g.fillRect(0,0,1024,512);});sides((sx,sy)=>{g.fillStyle=fade(sx(z0),sx(z1));g.fillRect(0,0,1024,1024);});break;}
    case'Camo':{let seed=99;const R=()=>(seed=(seed*48271)%2147483647)/2147483647,cols=[shade(base,.55),shade(base,1.45),'#1b1d18'];
      for(let i=0;i<260;i++){const x=R()*1024,y=R()*1024,r=18+R()*42;g.fillStyle=cols[i%3];g.beginPath();for(let k=0;k<9;k++){const a=k/9*PI*2,q=r*(.55+R()*.8);g[k?'lineTo':'moveTo'](x+Math.cos(a)*q*1.5,y+Math.sin(a)*q);}g.closePath();g.fill();}break;}
    case'Two-tone':sides((sx,sy)=>{g.fillStyle='#14151a';g.fillRect(0,sy(.56),1024,300);g.fillStyle=acc;g.fillRect(0,sy(.585),1024,sy(.56)-sy(.585));});break;
    case'Carbon hood':topClip(()=>{const a=X(lines.cowl),b=1024;g.save();g.beginPath();g.moveTo(a,Ytop(-.68));g.lineTo(b,Ytop(-.55));g.lineTo(b,Ytop(.55));g.lineTo(a,Ytop(.68));g.closePath();g.clip();
        g.fillStyle='#17191e';g.fillRect(a,0,b-a,512);g.fillStyle='#343945';for(let y=0;y<512;y+=8)for(let x=a;x<b;x+=8)if(((x-a)/8+y/8)%2<1)g.fillRect(x,y,7,7);g.restore();
        stripe(-.7,.03,acc);stripe(.7,.03,acc);});break;
    case'Race number':sides((sx,sy)=>roundel(g,String(car.id+7),sx(-.15),sy(.6),H,len,.3));topClip(()=>roundel2(g,String(car.id+7),X(1.45),256,W,len,.36));break;
  }
  if(c.decal==='Velocity X')sides((sx,sy)=>{word(g,'VELOCITY X',sx(.14),sy(.73),H,c.livery==='Two-tone'?acc:(lum(base)>.6?'#111':'#fff'),.17);});
  if(c.decal==='Flames')sides((sx,sy)=>{for(const [col,k] of[['#d61a00',1],['#ff7a00',.72],['#ffd000',.44]])for(let i=0;i<4;i++){const y=.36+i*.12,z=2.3-i*.1,l=(2.9-i*.35)*k,h=.075*k+.02;
      g.fillStyle=col;g.beginPath();g.moveTo(sx(z),sy(y+h));g.bezierCurveTo(sx(z-l*.35),sy(y+h*1.8),sx(z-l*.55),sy(y-h*.6),sx(z-l),sy(y+h*(i%2?1.6:.3)));g.bezierCurveTo(sx(z-l*.6),sy(y+h*.3),sx(z-l*.35),sy(y-h*.2),sx(z),sy(y-h));g.fill();}});
  if(c.decal==='Lightning')sides((sx,sy)=>{const pts=[[1.6,.75],[.3,.62],[.55,.56],[-.8,.5],[-.55,.45],[-2.3,.34],[-.3,.5],[-.55,.54],[.75,.62],[.5,.67]];
      poly(pts.map(p=>[sx(p[0]),sy(p[1])]),'#ffe21a');g.strokeStyle='#111';g.lineWidth=2;g.stroke();});
  if(c.decal==='Chequers')sides((sx,sy)=>{for(let i=0;i<16;i++)for(let j=0;j<3;j++)if((i+j)%2){const z=-2.4+i*.13,y=.48+j*.11;poly([[sx(z),sy(y)],[sx(z+.13),sy(y)],[sx(z+.13),sy(y+.11)],[sx(z),sy(y+.11)]],i>11?shade(acc,.8):acc);}});
  // panel gaps, handles, sill shading and wheel arch shadows
  if(!o.formula){
    sides((sx,sy)=>{const belt=lines.belt,seam=(pts)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](sx(p[0]),sy(p[1])));
        g.strokeStyle='rgba(0,0,0,.62)';g.lineWidth=2.6;g.stroke();g.save();g.translate(2,0);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.2;g.stroke();g.restore();};
      for(const d of lines.doors){seam([[d[0]+.04,belt-.02],[d[0],.62],[d[0]+.04,.34],[d[1]-.08,.34],[d[1],.55],[d[1]+.02,belt-.04]]);
        const hz=d[0]+.14;poly([[sx(hz),sy(belt-.13)],[sx(hz+.19),sy(belt-.13)],[sx(hz+.19),sy(belt-.18)],[sx(hz),sy(belt-.18)]],'rgba(10,10,14,.8)');
        g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.moveTo(sx(hz),sy(belt-.13));g.lineTo(sx(hz+.19),sy(belt-.13));g.stroke();}
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,sy(.3),1024,300);
      for(const [z,r] of arches){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=9;g.beginPath();g.ellipse(sx(z),sy(o.hub),r/len*1024,r/H*256,0,PI,PI*2);g.stroke();}
      const fz=-arches[0][0]-.42;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.beginPath();g.arc(sx(fz),sy(lines.belt-.17),13,0,7);g.stroke(); // fuel flap
    },true);
    topClip(()=>{g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=2.6;const ln=(z1_,x1,z2,x2)=>{g.beginPath();g.moveTo(X(z1_),Ytop(x1));g.lineTo(X(z2),Ytop(x2));g.stroke();};
      for(const s of[-1,1]){ln(lines.cowl,s*.7,z1-.28,s*.52);ln(z0+.12,s*.66,lines.deck,s*.72);}
      ln(z1-.28,-.52,z1-.28,.52);ln(lines.cowl,-.7,lines.cowl,.7);ln(lines.deck,-.72,lines.deck,.72);ln(z0+.12,-.66,z0+.12,.66);});
  }
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData.own=true;return t;
}
const rgb=h=>{const n=parseInt(h.slice(1),16);return h.length===4?[(n>>8)*17,((n>>4)&15)*17,(n&15)*17]:[n>>16,(n>>8)&255,n&255];};
const lum=h=>{const [r,g,b]=rgb(h);return(r*.3+g*.59+b*.11)/255;};
const shade=(h,k)=>`rgb(${rgb(h).map(v=>Math.min(255,v*k+(k>1?18:0))|0).join()})`;
/* text and roundels are sized in metres; the sheet is stretched differently along each axis */
function word(g,t,x,y,H,col,size){g.save();g.translate(x,y);const kx=1024/5,ky=256/H;g.scale(kx/ky,1);g.font=`italic 900 ${size*ky}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,0,0);g.restore();}
function disc(g,t,x,y,kx,ky,r){g.save();g.translate(x,y);g.scale(kx/ky,1);const R=r*ky;g.fillStyle='#fff';g.beginPath();g.arc(0,0,R,0,7);g.fill();g.lineWidth=R*.12;g.strokeStyle='#111';g.stroke();
  g.fillStyle='#111';g.font=`italic 900 ${R*1.25}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,R*.06);g.restore();}
const roundel=(g,t,x,y,H,len,r)=>disc(g,t,x,y,1024/len,256/H,r);
function roundel2(g,t,x,y,W,len,r){g.save();g.translate(x,y);g.scale((1024/len)/(512/W),1);g.rotate(PI/2);disc(g,t,0,0,1,1,r*512/W);g.restore();}

function paintMat(c,finish){
  const m=new T.MeshPhysicalMaterial({color:c});
  const f={Gloss:[.25,.1,1],Metallic:[.28,.62,1],Matte:[.8,.1,0],Pearl:[.2,.45,1]}[finish];
  m.roughness=f[0];m.metalness=f[1];m.clearcoat=f[2];m.clearcoatRoughness=.06;
  if(finish==='Pearl'){m.iridescence=.8;m.iridescenceIOR=1.6;}
  m.userData.own=true;return m;
}

/* ---------- wheels ---------- */
const SPOKES={'Five spoke':{n:5,w:.085,tip:.06},'Multi spoke':{n:14,w:.022,tip:.018},'Turbofan':{n:18,w:.035,tip:.07,twist:.5},'Split six':{n:6,w:.028,tip:.022,split:.16},'Deep dish':{n:8,w:.055,tip:.04,deep:true}};
const RIMS={Silver:'#d2d7de',Black:'#24272d',Gold:'#d3a93f',Bronze:'#9a6238',Red:'#c11522'};
function wheel(r,w,style,rimName,tyreType,side,simple){
  const g=new T.Group(),spin=new T.Group();g.add(spin);g.userData.spin=spin;
  const h=w/2,rr=r*.71;
  const lathe=(key,pts,seg)=>share(key,()=>{const l=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg);l.rotateZ(-PI/2);return l;}); // axis along x
  const seg=simple?14:36;
  add(spin,lathe('tt'+[r,w,seg],[[r-.035,-h*.98],[r-.008,-h*.82],[r,-h*.6],[r,h*.6],[r-.008,h*.82],[r-.035,h*.98]],seg),tyreM);
  for(const s of[-1,1])add(spin,lathe('ts'+[r,w,s,seg],s>0?[[r-.035,h*.98],[r-.09,h*1.06],[rr+.035,h*1.02],[rr,h*.9]]:[[rr,-h*.9],[rr+.035,-h*1.02],[r-.09,-h*1.06],[r-.035,-h*.98]],seg),simple?tyreM:sideM);
  const rim=share('rim'+rimName,()=>std({color:RIMS[rimName],metalness:.92,roughness:rimName==='Black'?.35:.22}));
  add(spin,lathe('bar'+[r,w,seg],[[rr,h*.9],[rr-.03,h*.72],[rr-.05,h*.2],[rr-.05,-h*.6],[rr,-h*.9]],seg),share('barrel',()=>std({color:'#3a3d44',metalness:.8,roughness:.45,side:T.DoubleSide})));
  add(spin,share('lip'+rr,()=>{const t=new T.TorusGeometry(rr-.006,.017,8,seg);t.rotateY(PI/2);return t;}),rim,side*h*.91);
  const st=SPOKES[style],face=side*h*(st.deep?.28:.66);
  if(simple){cyl(spin,rim,side*h*.7,0,0,rr-.02,.03,'x',14);return g;}
  const n=st.n,spoke=share('sp'+[style,r],()=>{const s=new T.Shape(),len=rr-.025;s.moveTo(-st.w/2,.05);s.lineTo(-st.tip/2,len);s.lineTo(st.tip/2,len);s.lineTo(st.w/2,.05);
    const e=new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1});e.translate(0,0,-.011);e.rotateY(PI/2);return e;});
  for(let i=0;i<n;i++){const a=i/n*PI*2;for(const off of st.split?[-st.split,st.split]:[0]){const o=add(spin,spoke,rim,face);o.rotation.x=a+off+(st.twist?.18:0);o.rotation.z=side*(st.deep?.05:.1);if(st.twist)o.rotation.y=st.twist*side;}}
  if(st.deep)add(spin,share('dd'+rr,()=>{const t=new T.TorusGeometry(rr*.93,.012,6,seg);t.rotateY(PI/2);return t;}),chrome,side*h*.55);
  cyl(spin,rim,face+side*.012,0,0,.085,.05,'x',20);cyl(spin,chrome,face+side*.04,0,0,.035,.02,'x',16);
  for(let i=0;i<5;i++){const a=i/5*PI*2+.3;cyl(spin,steel,face+side*.04,Math.cos(a)*.058,Math.sin(a)*.058,.011,.018,'x',6);}
  // brake disc spins, caliper stays put
  const d=add(spin,share('disc'+r,()=>new T.CircleGeometry(r*.55,32)),discM,side*h*.12);d.rotation.y=side*PI/2;
  cyl(spin,steel,side*h*.05,0,0,r*.2,.06,'x',18);
  const cal=share('cal'+r,()=>{const s=new T.Shape();s.absarc(0,0,r*.6,-.55,.55,false);s.absarc(0,0,r*.36,.55,-.55,true);const e=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:8});e.translate(0,0,-.03);e.rotateY(PI/2);return e;});
  const calM=share('calm'+tyreType,()=>std({color:{Street:'#c9ccd1',Sport:'#e3101f',Slick:'#ffd21a','Off-road':'#1668d8'}[tyreType],roughness:.35,metalness:.5}));
  add(g,cal,calM,side*h*.24).rotation.x=side>0?PI:0;
  if(tyreType!=='Street'){const band=add(spin,share('band'+r,()=>{const t=new T.TorusGeometry(r-.075,.008,6,36);t.rotateY(PI/2);return t;}),share('bandm'+tyreType,()=>std({color:{Sport:'#e33',Slick:'#fd2','Off-road':'#aaa'}[tyreType],roughness:.6})),side*h*1.05);band.castShadow=false;}
  merge(spin,[]);
  return g;
}
const plate=text=>share('plate'+text,()=>new T.MeshBasicMaterial({map:canvasTex(256,64,g=>{g.fillStyle='#f2f3f5';g.fillRect(0,0,256,64);g.fillStyle='#1746a8';g.fillRect(0,0,26,64);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(2,2,252,60);
  g.fillStyle='#111';g.font='bold 40px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(text,140,34);})}));
const badge=text=>share('badge'+text,()=>new T.MeshBasicMaterial({transparent:true,map:canvasTex(256,64,g=>{g.fillStyle='#e8ebf0';g.font='italic 900 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,34,168);})}));
const quad=(g,m,x,y,z,w,h,ry=0,rx=0)=>{const o=add(g,share('q'+w+'x'+h,()=>new T.PlaneGeometry(w,h)),m,x,y,z);o.rotation.set(rx,ry,0,'YXZ');o.castShadow=false;return o;};

/* ---------- road car body ---------- */
function shape(P,lift,wide){
  const pts=P.body,n=pts.length,z0=pts[1][0],z1=pts[n-2][0],W=2*wide,upper=pts.slice(1,n-1).map(p=>[p[0],p[1]+lift]);
  const top=z=>smoothed(upper,z);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const bot=z=>{let y=.23+lift;const f=(z-(z1-.45))/.45,r=((z0+.5)-z)/.5;if(f>0)y=lerp(y,pts[n-1][1]+lift,f*f);if(r>0)y=lerp(y,pts[0][1]+lift,r*r);return y;};
  const hw=z=>{const end=Math.max(0,(Math.abs(z-(z0+z1)/2)-((z1-z0)/2-.42))/.42),fender=Math.exp(-(((Math.abs(z)-P.wb)/.42)**2))*(wide>1?.075:.028);
    return W/2*(1-.12*Math.pow(Math.min(1,Math.abs(z)/2.45),4))*(1-.13*end*end)+fender;};
  const R=P.r+.075,arch=z=>{for(const c of[P.wb,-P.wb]){const d=Math.abs(z-c);if(d<R)return P.r+Math.sqrt(R*R-d*d);}return 0;};
  const RING=[[0,0],[.5,0],[.82,0],[.93,.025],[.975,.1],[.995,.22],[1,.38],[.992,.52],[.985,.64],[1.0,.7],[.975,.8],[.935,.9],[.86,.965],[.72,.99],[.55,1.0],[.34,1.022],[.16,1.032],[0,1.035]];
  const hump=z=>{const d=Math.min(Math.abs(z-P.wb),Math.abs(z+P.wb));return P.r+R+.045-(d/.52)**2*.34;}; // raised fenders over the wheels
  const ring=z=>{const b=bot(z),t=top(z),w=hw(z),a=arch(z),h=hump(z);return RING.map(([fx,fy])=>{let y=b+(t-b)*fy;
    if(fy>=.75&&fx>.3){const k=fx>.9?1:fx>.8?.85:fx>.65?.6:fx>.45?.2:0;y+=Math.max(0,h-y)*k*(fy>=.9?1:.7);}
    if(a&&fx>.8&&y<a)y=Math.min(a,Math.max(t,h)-.06);return[fx*w,y];});};
  const crest=z=>Math.max(top(z),hump(z));
  return {z0,z1,W,top,bot,hw,ring,R,crest};
}
function buildRoad(root,body,interior,steering,car,c,paint){
  const P=PROFILES[car.body],lift={Low:-.07,Standard:0,Raised:.1}[c.height],wide=c.kit==='Widebody'?1.09:1,sh=shape(P,lift,wide),{z0,z1,W,top,bot,hw}=sh,wb=P.wb;
  const cab=P.cab.map(p=>[p[0],p[1]+lift]);
  const sheetW=W+.3,H=1.45;
  const rearSeats=car.body==='sedan';
  const doors=rearSeats?[[.0,.92],[-.9,-.05]]:[[-.62,.62]];
  const body_=loft(z0,z1,96,sh.ring);
  const geo=paintUV(body_,z0,z1,sheetW,H);
  const sheet=liverySheet({c,car,z0,z1,W:sheetW,H,hub:P.r,arches:[[P.wb,sh.R+.035],[-P.wb,sh.R+.035]],lines:{belt:Math.min(cab[0][1],cab[3][1])+.02,cowl:cab[3][0]+.06,deck:cab[0][0]-.1,doors}});
  const skin=paintMat('#ffffff',c.finish);skin.map=sheet;
  const hull=add(body,geo,skin);hull.receiveShadow=true;
  // glasshouse: one smooth shell, split into glass, painted roof and black pillars
  const glass=new T.MeshPhysicalMaterial({color:'#0e1822',metalness:.3,roughness:.03,transparent:true,opacity:{Clear:.34,Smoke:.62,Limo:.92}[c.tint],clearcoat:1});glass.userData.own=true;
  const belt=z=>top(z)-.06,roofAt=z=>Math.max(belt(z),smoothed(cab,z));
  const G=[[1,0],[.985,.28],[.95,.55],[.9,.76],[.83,.9],[.72,.975],[.5,1.0],[.25,1.018],[0,1.025]];
  const house=loft(cab[0][0],cab[3][0],64,z=>{const b=belt(z),t=Math.max(b+.005,roofAt(z)),w=Math.min(.86,hw(z)-.09)*(1-.07*Math.max(0,(z-cab[2][0])/(cab[3][0]-cab[2][0])));
    return[[0,b-.02],...G.map(([fx,fy])=>[w*(fx*(1-.0)-(1-fx)*0)*(1-fy*.13),b+(t-b)*fy])];}).toNonIndexed();
  const parts={glass:[],roof:[],frame:[]},hp=house.attributes.position,hn=house.attributes.normal;
  const ringN=(G.length+1)*2-2,sideTris=64*ringN*2;
  for(let i=0;i<hp.count;i+=3){const tri=i/3,quadI=tri>>1,j=quadI%ringN,seg=j<G.length?j:ringN-1-j,z=(hp.getZ(i)+hp.getZ(i+1)+hp.getZ(i+2))/3;
    let zq=z;if(tri<sideTris){const o=(tri&1)?i-3:i+3;zq=(z+(hp.getZ(o)+hp.getZ(o+1)+hp.getZ(o+2))/3)/2;}
    const inRoof=zq>cab[1][0]-.05&&zq<cab[2][0]+.05;
    let part='glass';if(tri<sideTris){if(inRoof&&seg>=6)part='roof';else if(seg===5||seg===0)part='frame';
      else if(seg<5&&(Math.abs(zq-(rearSeats?-.04:-.66))<.05||(!rearSeats&&zq<cab[0][0]+.34)))part='frame';}
    parts[part].push(i,i+1,i+2);}
  const pick=list=>{const g=new T.BufferGeometry();for(const a of['position','normal']){const s=house.attributes[a],d=new Float32Array(list.length*3);list.forEach((v,j)=>d.set([s.getX(v),s.getY(v),s.getZ(v)],j*3));g.setAttribute(a,new T.BufferAttribute(d,3));}
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(list.length*2),2));g.userData.own=true;return g;};
  add(body,pick(parts.glass),glass);add(body,pick(parts.frame),gloss);
  const accent=ACCENTS[c.accent]||(lum(c.color)>.6?'#c0121c':'#f4f4f4');
  const own=(col)=>{const m=paintMat(col,c.finish);return m;};
  const solid=own(c.livery==='Gradient'?accent:c.color),accentM=own(accent);
  const roofM=c.livery==='Two-tone'||c.livery==='Carbon hood'?carbon:solid;
  const roof=new T.Group();body.add(roof);add(roof,pick(parts.roof),roofM);house.dispose();
  const rz=(cab[1][0]+cab[2][0])/2,ry=Math.max(cab[1][1],cab[2][1]);
  if(c.livery==='Twin stripes')for(const s of[-.22,.22])rbox(roof,accentM,s,ry+.012,rz,.2,.012,cab[2][0]-cab[1][0]);
  if(c.livery==='Racing')rbox(roof,accentM,0,ry+.012,rz,.46,.012,cab[2][0]-cab[1][0]);
  const fin=add(roof,new T.ConeGeometry(.04,.13,8),gloss,0,ry+.06,cab[1][0]+.1);fin.scale.z=2.6;fin.rotation.x=-.35;
  // wipers, mirrors, shut lines around the glass
  const cowlY=top(cab[3][0])+.02;
  for(const x of[-.34,.2])tube(body,black,[x,cowlY,cab[3][0]-.02],[x+.5,cowlY+.07,cab[3][0]-.2],.012);
  for(const s of[-1,1]){const mz=cab[3][0]-.28,mx=hw(mz),my=top(mz)+.07;
    tube(body,gloss,[s*(mx-.14),my-.07,mz+.03],[s*(mx+.08),my,mz],.025);
    rbox(body,solid,s*(mx+.14),my+.03,mz,.2,.12,.14);B(body,chrome,s*(mx+.14),my+.03,mz-.082,.16,.085,.006);B(body,amber,s*(mx+.19),my+.03,mz+.08,.09,.022,.01);
    // side skirts, vents, arch trim
    rbox(body,carbon,s*(hw(0)-.035),.27+lift,0,.12,.11,wb*2-.86);B(body,accentM,s*(hw(0)+.028),.245+lift,0,.008,.022,wb*2-.95);
    for(let i=0;i<3;i++)rbox(body,black,s*(hw(wb-.62-i*.07)+.001),.62+lift-i*.015,wb-.62-i*.07,.02,.14,.028);
    if(car.body==='super'||car.body==='hyper'){const iz=-wb+.66;rbox(body,black,s*(hw(iz)-.01),.62+lift,iz,.06,.24,.3);for(let i=0;i<2;i++)B(body,carbon,s*(hw(iz)+.022),.57+lift+i*.1,iz,.012,.018,.3);}
    for(const z of[wb,-wb]){const a=add(body,new T.TorusGeometry(sh.R+.012,c.kit==='Stock'?.022:.05,8,28,PI),c.kit==='Widebody'?solid:plastic,s*(hw(z)-(c.kit==='Stock'?.012:.02)),P.r,z);a.rotation.y=PI/2;a.scale.y=Math.min(1,(sh.crest(z)-.035-P.r)/(sh.R+.012));}
    // dark wheel wells
    for(const z of[wb,-wb]){const hi=Math.min(P.r+sh.R,top(z)-.08);B(body,black,s*.6,(hi+.2)/2,z,.06,hi-.2,sh.R*1.7);}
    if(car.cyl===0){const cz=-wb-.1;cyl(body,chrome,s*(hw(cz)+.004),.75+lift,cz,.05,.012,'x');}
  }
  B(body,black,0,.3+lift,0,1.2,.16,wb*2+.7); // floor
  /* nose: all pieces follow the sloping front */
  const fy=P.body[P.body.length-2][1]+lift,by=P.body[P.body.length-1][1]+lift,nw=hw(z1);
  const slope=Math.atan2(top(z1-.45)-top(z1-.12),.33);
  for(const s of[-1,1]){const lz=z1-.2,lx=s*(hw(lz)*.66);
    const lamp=new T.Group();lamp.position.set(lx,top(lz)-.006,lz);lamp.rotation.set(slope,s*.22,s*-.05,'YXZ');body.add(lamp);
    rbox(lamp,gloss,0,0,0,.46,.05,.24);
    for(const [dx,r] of[[-.09,.055],[.08,.045]]){cyl(lamp,chrome,s*dx,.025,0,r+.012,.014,'y');cyl(lamp,c.__head,s*dx,.031,0,r,.014,'y');}
    B(lamp,c.__head,0,.031,.095,.38,.012,.022);add(lamp,share('lens',()=>new T.SphereGeometry(1,16,8,0,PI*2,0,PI/2)),lens,0,.022,0).scale.set(.22,.05,.11);
    // corner intakes
    rbox(body,black,s*nw*.67,by+.035,z1-.005,.34,.14,.05);for(let i=-1;i<=1;i++)B(body,carbon,s*nw*.67,by+.035+i*.035,z1+.022,.3,.01,.012);
    cyl(body,amber,s*nw*.9,by+.1,z1-.04,.022,.03,'z',8);
  }
  const gh=Math.max(.1,fy-by-.02),gy=(fy+by)/2;
  if(car.cat==='Isar')for(const s of[-1,1]){rbox(body,chrome,s*.2,gy+.02,z1,.36,gh*.95,.04);quad(body,grilleM,s*.2,gy+.02,z1+.031,.31,gh*.72);for(let i=-2;i<=2;i++)B(body,chrome,s*.2+i*.052,gy+.02,z1+.034,.012,gh*.7,.006);}
  else{rbox(body,gloss,0,gy,z1-.005,nw*.98,gh,.04);quad(body,grilleM,0,gy,z1+.021,nw*.9,gh*.8);}
  cyl(body,chrome,0,top(z1-.09)+.014,z1-.09,.055,.014,'y');cyl(body,gloss,0,top(z1-.09)+.022,z1-.09,.038,.01,'y');
  quad(body,plate('VX '+String(100+car.id)),0,by-.01,z1+.048,.46,.11);
  rbox(body,c.splitter==='Yes'||c.kit!=='Stock'?carbon:plastic,0,by-.06,z1-.1,W*(c.splitter==='Yes'||c.kit!=='Stock'?.9:.74),.04,c.splitter==='Yes'||c.kit!=='Stock'?.42:.28);
  if(c.kit!=='Stock')for(const s of[-1,1])for(let i=0;i<2;i++){const f=B(body,carbon,s*(nw-.02),by+.06+i*.1,z1-.12,.18,.012,.2);f.rotation.z=s*-.25;}
  if(car.body==='muscle'){rbox(body,carbon,0,top(.95+.3)+.055,1.25,.52,.1,.85);quad(body,grilleM,0,top(1.25)+.06,1.69,.42,.06);}
  if(car.body==='super'||car.body==='hyper'||car.body==='gt'||car.body==='rear')for(const s of[-1,1])for(let i=0;i<4;i++){const z=z1-.75-i*.085;const v=B(body,black,s*.42,top(z)+.014,z,.3,.012,.035);v.rotation.x=slope*.6;}
  // engine cover louvres
  if(car.body==='super'||car.body==='hyper'||car.body==='rear')for(let i=0;i<6;i++){const z=cab[0][0]-.1-i*.1;if(z>z0+.3)B(body,carbon,0,top(z)+.018,z,.86-i*.04,.016,.045);}
  /* tail */
  const ty=P.body[1][1]+lift,ly=ty-.17,back=z0;
  const tw=hw(z0);
  rbox(body,gloss,0,ly,back+.005,tw*1.72,.17,.05);
  for(const s of[-1,1]){rbox(body,c.__tail,s*tw*.6,ly+.028,back-.028,tw*.46,.05,.02);rbox(body,c.__tail,s*tw*.79,ly-.025,back-.028,tw*.1,.075,.02);B(body,chrome,s*tw*.55,ly-.045,back-.027,tw*.28,.016,.012);}
  B(body,c.__tail,0,ly+.028,back-.026,tw*.7,.016,.012);
  quad(body,badge(car.name.toUpperCase()),0,ly-.035,back-.03,.6,.15,PI);
  quad(body,plate('VX '+String(100+car.id)),0,ly-.2,back-.022,.5,.125,PI);
  const rb=P.body[0][1]+lift;
  rbox(body,plastic,0,rb+.06,back+.03,tw*1.7,.2,.1);
  if(c.diffuser==='Yes')for(let i=-3;i<=3;i++)B(body,carbon,i*.2,rb-.07,back+.14,.028,.15,.4);
  B(body,carbon,0,rb-.01,back+.16,tw*1.55,.05,.36);
  for(const s of[-1,1])B(body,c.__tail,s*tw*.78,rb+.06,back-.025,.16,.035,.012);
  const ex={Stock:.06,Sport:.085,Race:.11}[c.exhaust];
  if(car.cyl)for(const x of c.exhaust==='Race'?[-.62,-.36,.36,.62]:c.exhaust==='Sport'?[-.6,-.42,.42,.6]:[-.52,.52]){
    const e=add(body,share('ex'+ex,()=>{const g=new T.CylinderGeometry(ex,ex,.2,18,1,true);g.rotateX(PI/2);return g;}),chrome,x,rb+.03,back-.03);
    add(body,share('exl'+ex,()=>new T.TorusGeometry(ex,.012,8,18)),chrome,x,rb+.03,back-.13);cyl(body,black,x,rb+.03,back+.02,ex-.008,.02,'z');}
  let sp=c.spoiler;if(sp==='Stock')sp=car.df>1.4?'GT wing':car.df>.75?'Wing':'Lip';
  const dy=top(z0+.3);
  if(sp==='Lip')rbox(body,carbon,0,top(z0+.1)+.04,z0+.11,tw*1.7,.045,.2).rotation.x=.25;
  if(sp==='Wing'){rbox(body,carbon,0,dy+.19,z0+.28,tw*1.75,.045,.34).rotation.x=.08;for(const s of[-.55,.55])rbox(body,gloss,s,dy+.085,z0+.32,.05,.2,.16);for(const s of[-1,1])rbox(body,solid,s*tw*.88,dy+.19,z0+.28,.035,.11,.38);}
  if(sp==='GT wing'){rbox(body,carbon,0,dy+.47,z0+.18,W*.98,.04,.4).rotation.x=.12;rbox(body,carbon,0,dy+.54,z0+.02,W*.96,.025,.14).rotation.x=.2;
    for(const s of[-.55,.55])tube(body,gloss,[s,dy-.02,z0+.45],[s,dy+.45,z0+.22],.028);for(const s of[-1,1]){rbox(body,solid,s*W*.49,dy+.45,z0+.17,.03,.27,.54);B(body,accentM,s*(W*.49+.018),dy+.47,z0+.17,.006,.05,.46);}}
  /* cockpit */
  const trim=std({color:{Black:'#1d1f24',Tan:'#a8783f',Red:'#7d1219',White:'#cfcfcf',Blue:'#173a70'}[c.interior],roughness:.8});trim.userData.own=true;
  const dashZ=cab[3][0]-.3,dy2=cab[3][1]+.08,bl=Math.max(cab[0][1],cab[3][1])+.05;
  B(interior,trim,0,bl-.02,(cab[0][0]+dashZ)/2,1.5,.03,dashZ-cab[0][0]);
  rbox(interior,trim,0,dy2-.05,dashZ,1.46,.14,.4);rbox(interior,carbon,.38,dy2+.05,dashZ-.14,.44,.1,.12);
  const screen=share('screen',()=>std({color:'#001018',emissive:'#08a0c8',emissiveIntensity:.6}));
  B(interior,screen,-.05,dy2-.02,dashZ-.21,.34,.14,.02);for(const x of[-.55,-.3,.62])cyl(interior,chrome,x,dy2-.04,dashZ-.21,.035,.02,'z');
  rbox(interior,trim,0,bl+.01,dashZ-.6,.22,.1,.55);tube(interior,chrome,[0,bl+.05,dashZ-.55],[0,bl+.17,dashZ-.52],.018);
  const room=Math.max(.16,cab[1][1]-bl-.04);
  for(const s of[-.38,.38]){rbox(interior,trim,s,bl-.02,dashZ-1.22,.44,.1,.46);const seatBack=rbox(interior,trim,s,bl+room*.3,dashZ-1.45,.42,room*.6,.1);seatBack.rotation.x=-.18;rbox(interior,trim,s,bl+room*.68,dashZ-1.5,.18,room*.2,.08);}
  steering.position.set(.38,dy2-.05,dashZ-.34);
  add(steering,new T.TorusGeometry(.17,.024,10,32),carbon);B(steering,carbon,0,0,0,.32,.04,.02);B(steering,carbon,0,-.08,0,.035,.16,.02);cyl(steering,chrome,0,0,-.012,.045,.02,'z');
  const wheels=[];
  for(const z of[wb,-wb])for(const s of[1,-1]){const w=wheel(P.r,c.kit==='Widebody'?.39:.31,c.wheels,c.rimColor,c.tyreType,s);w.position.set(s*(W/2-.12),P.r,z);root.add(w);wheels.push(w);}
  return {roof,wheels,seat:{x:.38,y:P.cab[1][1]+lift-.11,z:P.cab[3][0]-1.25},front:2.4};
}

/* ---------- open-wheel car ---------- */
function buildFormula(root,body,interior,steering,car,c){
  const accent=ACCENTS[c.accent]||(lum(c.color)>.6?'#c0121c':'#f4f4f4');
  const solid=paintMat(c.color,c.finish),acc=paintMat(accent,c.finish);
  const z0=-1.95,z1=2.72,W=1.8,H=1.45;
  const top=[[z0,.6],[-1.3,.74],[-.9,.86],[-.55,.66],[.45,.64],[1.3,.54],[2.2,.4],[z1,.3]],half=[[z0,.2],[-1.2,.3],[-.5,.39],[.5,.34],[1.6,.2],[z1,.07]];
  const RING=[[0,0],[.6,0],[.9,.06],[1,.3],[.98,.62],[.86,.86],[.6,.98],[.3,1.02],[0,1.04]];
  const geo=paintUV(loft(z0,z1,60,z=>{const t=smoothed(top,z),b=.23,w=interp(half,z);return RING.map(([x,y])=>[x*w,b+(t-b)*y]);}),z0,z1,W,H);
  const skin=paintMat('#ffffff',c.finish);skin.map=liverySheet({c,car,z0,z1,W,H,formula:true,hub:.36,arches:[],lines:{belt:.6,cowl:.6,deck:-1,doors:[]}});
  add(body,geo,skin);
  rbox(body,carbon,0,.2,-.1,1.55,.06,3.5);
  for(const s of[-1,1]){
    const pod=add(body,loft(-1.35,.3,30,z=>{const k=Math.min(1,(z+1.35)/.9),w=.1+.17*k,t=.38+.25*k;return RING.map(([x,y])=>[x*w,.23+(t-.23)*y]);}),solid,s*.56,0,0);pod.geometry.userData.own=true;
    rbox(body,black,s*.56,.48,.31,.46,.22,.04);B(body,chrome,s*.56,.6,.32,.48,.015,.02);B(body,acc,s*.835,.42,-.45,.012,.12,1.0);
    for(const z of[1.75,-1.75]){tube(body,carbon,[s*.2,.45,z+.18],[s*.86,.38,z],.022);tube(body,carbon,[s*.2,.45,z-.2],[s*.86,.38,z],.022);tube(body,carbon,[s*.2,.27,z],[s*.86,.3,z],.022);tube(body,steel,[s*.18,.55,z+.05],[s*.8,.34,z],.016);}
    for(let i=0;i<3;i++){const f=rbox(body,i===0?carbon:i===1?acc:solid,s*.56,.17+i*.075,2.66-i*.13,.86,.022,.2-i*.02);f.rotation.x=-.12-i*.1;}
    rbox(body,carbon,s*1.02,.27,2.6,.035,.28,.6);rbox(body,solid,s*.83,.98,-2.05,.035,.58,.66);B(body,acc,s*.852,1.08,-2.05,.008,.1,.6);
    tube(body,carbon,[s*.3,.7,.05],[s*.47,.76,.12],.015);rbox(body,solid,s*.52,.77,.13,.13,.08,.1);B(body,chrome,s*.52,.77,.075,.11,.055,.006);
    B(body,c.__tail,s*.83,1.0,-2.39,.05,.26,.015);
  }
  rbox(body,carbon,0,.2,2.7,.6,.035,.3);tube(body,carbon,[0,.27,2.62],[0,.17,2.68],.03);
  rbox(body,solid,0,1.22,-2.1,1.66,.045,.34).rotation.x=.14;rbox(body,acc,0,1.08,-2.0,1.66,.035,.28).rotation.x=.1;rbox(body,carbon,0,.72,-2.02,.09,.58,.2);
  rbox(body,black,0,.93,-.82,.24,.2,.06);
  const fin=rbox(body,solid,0,.85,-1.35,.035,.26,.85);fin.rotation.x=.06;
  // halo, helmet
  const halo=add(body,new T.TorusGeometry(.36,.035,10,36,PI),carbon,0,.86,-.05);halo.rotation.x=PI/2;tube(body,carbon,[0,.86,.31],[0,.62,.42],.032);
  for(const s of[-1,1])tube(body,carbon,[s*.36,.86,-.05],[s*.34,.66,-.45],.032);
  const hm=paintMat(lum(c.color)>.6?'#d5101d':'#f4f4f4','Gloss');add(body,new T.SphereGeometry(.17,24,16),hm,0,.82,-.45);
  const visor=add(body,new T.SphereGeometry(.174,24,8,0,PI,1.25,.5),gloss,0,.82,-.45);visor.rotation.y=0;
  cyl(body,black,0,.42,-1.98,.1,.1,'z');B(body,c.__tail,0,.36,-2.06,.12,.14,.03);
  steering.position.set(0,.7,.22);rbox(steering,carbon,0,0,0,.34,.17,.04);B(steering,share('screen',()=>std({color:'#001018',emissive:'#08a0c8'})),0,.015,-.028,.13,.06,.01);
  for(const s of[-1,1]){rbox(steering,plastic,s*.18,-.01,0,.055,.2,.05);for(let i=0;i<3;i++)cyl(steering,i?amber:chrome,s*.11,.05-i*.045,-.028,.013,.012,'z',8);}
  const wheels=[];
  for(const z of[1.75,-1.75])for(const s of[1,-1]){const w=wheel(.36,z<0?.52:.4,c.wheels,c.rimColor,c.tyreType,s);w.position.set(s*.98,.36,z);root.add(w);wheels.push(w);}
  return {roof:null,wheels,seat:{x:0,y:1.04,z:-.42},front:2.9};
}

const shadowM=()=>share('blob',()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,8,32,32,32);r.addColorStop(0,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);})}));
function lampsMats(){const head=std({color:'#eef6ff',emissive:'#dbeaff',emissiveIntensity:.5,roughness:.15}),tail=std({color:'#8a0000',emissive:'#ff1010',emissiveIntensity:.5,roughness:.25});head.userData.own=tail.userData.own=true;return {head,tail};}

function build(car,cfg){
  const c=Object.assign(defaults(car),cfg||{});
  const {head,tail}=lampsMats();c.__head=head;c.__tail=tail;
  const root=new T.Group(),body=new T.Group(),interior=new T.Group(),steering=new T.Group();root.add(body);body.add(interior);interior.add(steering);
  const formula=car.body==='formula';
  const r=(formula?buildFormula:buildRoad)(root,body,interior,steering,car,c);
  const blob=add(root,share('blobg',()=>new T.PlaneGeometry(2.7,5.3)),shadowM(),0,.11,0);blob.rotation.x=-PI/2;blob.castShadow=false;
  merge(steering,[]);merge(interior,[steering]);if(r.roof)merge(r.roof,[]);merge(body,[interior,r.roof]);
  root.userData={body,wheels:r.wheels,steering,tail,head,seat:r.seat,roof:r.roof,formula,front:r.front};
  return root;
}
/* free GPU memory of a car that is being replaced */
function dispose(root){root&&root.traverse(o=>{if(!o.isMesh)return;if(o.geometry.userData.own)o.geometry.dispose();const m=o.material;if(m.userData.own){if(m.map&&m.map.userData.own)m.map.dispose();m.dispose();}});}

/* light version for street traffic */
function simple(color){
  const P=PROFILES.sedan,g=new T.Group(),sh=shape(P,0,.95),m=share('tr'+color,()=>std({color,roughness:.3,metalness:.55}));
  add(g,share('trbody',()=>loft(sh.z0,sh.z1,36,sh.ring)),m);
  const cab=P.cab;
  add(g,share('trcab',()=>loft(cab[0][0],cab[3][0],20,z=>{const b=sh.top(z)-.06,t=Math.max(b+.01,smoothed(cab,z));return[[0,b],[.8,b],[.74,b+(t-b)*.6],[.62,t-.02],[0,t]];})),share('trglass',()=>std({color:'#16222e',roughness:.08,metalness:.7})));
  const hm=share('trh',()=>std({color:'#fff',emissive:'#ffd'})),tm=share('trt',()=>std({color:'#900',emissive:'#f00'}));
  for(const s of[-1,1]){rbox(g,hm,s*.55,.66,sh.z1-.03,.38,.08,.05);rbox(g,tm,s*.55,.86,sh.z0-.01,.42,.09,.03);
    for(const z of[P.wb,-P.wb]){const w=wheel(P.r,.28,'Five spoke','Silver','Street',s,true);w.position.set(s*.83,P.r,z);g.add(w);}}
  merge(g,[]);return g;
}
function defaults(car){return {color:car.color,finish:'Metallic',livery:'None',accent:'Auto',decal:'None',wheels:'Five spoke',rimColor:'Silver',tyreType:car.body==='formula'?'Slick':'Sport',spoiler:'Stock',kit:'Stock',splitter:'No',diffuser:'No',exhaust:'Stock',height:'Standard',tint:'Smoke',interior:'Black'};}
return {build,simple,defaults,dispose};
})();
