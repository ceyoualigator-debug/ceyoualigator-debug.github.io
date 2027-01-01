// What the word shooter adds to the shared world: winged letters, the firework cannon, paper scraps, rain and the crow. Children have letters with room for a picture, and no cannon, rain or crow.
window.skyLetters=(W,kids)=>{
const K=W.kit,{T,S,mesh,box,paint,paper,write,glow,pm,edge,lam,dark,brass}=K,still=W.still,tmp=new T.Object3D(),col=c=>new T.Color(c);
// Winged letters. Five are enough for one wave; they are used again and again.
const ws=new T.Shape();ws.moveTo(0,0);ws.quadraticCurveTo(.25,.62,1.05,.95);ws.quadraticCurveTo(1,.66,.84,.52);ws.quadraticCurveTo(.86,.36,.66,.26);ws.quadraticCurveTo(.66,.1,.42,.02);ws.quadraticCurveTo(.3,-.14,0,-.2);
const wing=new T.ExtrudeGeometry(ws,{depth:.02,bevelEnabled:false}),wm=new T.MeshStandardMaterial({color:0xfff6e2,emissive:0x8a7a5c,roughness:.8,side:T.DoubleSide});
const PAGE=kids?[624,560]:[640,400];
const letters=Array.from({length:5},()=>{const g=new T.Group(),t=paint(...PAGE),m=pm(t),b=new T.Mesh(new T.BoxGeometry(kids?1.95:2.06,kids?1.75:1.28,.07),[edge,edge,edge,edge,m,edge]);g.add(b);
  const wings=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.72,kids?.72:.5,-.24);p.scale.set(s*.92,.92,1);mesh(wing,wm,0,0,0,p);g.add(p);return p});
  const gl=glow(0xffc860,4.4,0,0,-.4,g);g.visible=false;S.add(g);return {g,t,m,wings,gl,ph:Math.random()*6}});
const text=(l,f)=>l.t.draw((x,w,h)=>{paper(x,w,h);if(f.img){const q=h-40;x.fillStyle='#fdf4df';x.fillRect((w-q)/2,20,q,q);try{x.drawImage(f.img,(w-q)/2,20,q,q)}catch{}return}
  x.fillStyle=kids?'#1f7a4d':'#b3202c';x.beginPath();x.arc(w/2,h-6,26,0,7);x.fill();write(x,f.small?{...f,small:{...f.small,max:90}}:f,w/2,h*.47,w-56,h*.84,kids?170:190,'#1f1710')});
// The cannon
const gun=new T.Group();gun.position.set(0,-.35,.55);gun.visible=!kids;K.desk.add(gun);const tube=new T.Group();gun.add(tube);
const gold=new T.MeshStandardMaterial({color:0xe2ac4a,roughness:.32,emissive:0x4a2e06}),wood=new T.MeshStandardMaterial({color:0x6d2b22,roughness:.7});
mesh(new T.CylinderGeometry(.3,.42,1.45,20),gold,0,.5,0,tube);mesh(new T.CylinderGeometry(.39,.34,.2,20),gold,0,1.22,0,tube);mesh(new T.CylinderGeometry(.25,.25,.05,20),dark,0,1.31,0,tube);mesh(new T.TorusGeometry(.385,.05,8,22),brass,0,.25,0,tube).rotation.x=Math.PI/2;mesh(new T.SphereGeometry(.42,18,12),gold,0,-.2,0,tube);
box(1.5,.24,.7,wood,0,-.42,0,gun);for(const s of[-1,1]){const w=new T.Group();w.position.set(s*.66,-.36,.3);mesh(new T.TorusGeometry(.38,.075,8,22),wood,0,0,0,w);for(let k=0;k<4;k++)box(.72,.06,.06,wood,0,0,0,w).rotation.z=k*Math.PI/4;mesh(new T.SphereGeometry(.1,10,8),brass,0,0,.04,w);gun.add(w)}
const muzzle=glow(0xffd890,3,0,1.5,.2,tube);let aim=0,kick=0,shake=0;
const shell=mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:0xfff0c0}),0,0,0,S),tail=glow(0xffb040,2,0,0,0,shell);shell.visible=false;
const fire=async(to,big,many)=>{const from=new T.Vector3();aim=-Math.atan2(to.x,Math.max(.6,to.y-(gun.position.y+K.desk.position.y)));tube.rotation.z=aim;gun.updateWorldMatrix(true,true);tube.localToWorld(from.set(0,1.35,0));
  kick=1;shake=big?1:.35;muzzle.material.opacity=1;const s=shell.clone(true);s.visible=true;s.scale.setScalar(big?2:1);s.children[0].material.opacity=1;S.add(s);
  await W.tween(still?.06:big?.45:.17,k=>{s.position.lerpVectors(from,to,k);for(let i=0;i<(big?4:2);i++)K.spark(s.position.x,s.position.y,s.position.z,(Math.random()-.5),(Math.random()-.5)-1,0,many?K.HUES[Math.floor(Math.random()*5)]:K.gold,.5,big?.6:.34)},null);S.remove(s)};
// Scraps of paper
const N=110,scraps=new T.InstancedMesh(new T.PlaneGeometry(.26,.2),new T.MeshBasicMaterial({side:T.DoubleSide}),N);scraps.frustumCulled=false;S.add(scraps);const bits=Array.from({length:N},()=>({life:0}));let at=0;
tmp.scale.setScalar(0);tmp.updateMatrix();for(let i=0;i<N;i++){scraps.setMatrixAt(i,tmp.matrix);scraps.setColorAt(i,col('#fff'))}
const tear=(p,n,cs,v=4,s=1)=>{for(let i=0;i<(still?n/3:n);i++){const a=Math.random()*6.283,u=(.3+Math.random()*.7)*v;bits[at]={p:p.clone(),v:new T.Vector3(Math.cos(a)*u,Math.sin(a)*u+1.5,Math.random()*3),r:Math.random()*6,w:(Math.random()-.5)*14,life:1.6,s};scraps.setColorAt(at,col(cs[i%cs.length]));at=(at+1)%N}scraps.instanceColor.needsUpdate=true};
const PAPER=['#fff6e2','#f3e2bd','#fffdf5','#d8434c'];
const explode=p=>{const c=K.HUES[Math.floor(Math.random()*5)];for(let i=0;i<(still?12:46);i++){const a=Math.random()*6.283,u=i%3?6.5:3;K.spark(p.x,p.y,p.z,Math.cos(a)*u*(.85+Math.random()*.3),Math.sin(a)*u*(.85+Math.random()*.3),Math.random()*2,i%3?c:K.gold,.5+Math.random()*.6,.34,4)}tear(p,16,PAPER);W.flash(.28);shake=Math.max(shake,.5)};
// Rain
const M=90,rain=new T.InstancedMesh(new T.BoxGeometry(.018,.9,.018),new T.MeshBasicMaterial({color:0xa9c4dc,transparent:true,opacity:0}),M),drops=Array.from({length:M},()=>[Math.random(),Math.random(),Math.random()]);rain.frustumCulled=false;S.add(rain);let wet=0,wetTo=0,bolt=4;
// The crow that carries the rumour
const crow=new T.Group(),ink=lam(0x161826,{emissive:0x0c0e1a}),ink2=lam(0x262a42,{side:T.DoubleSide,emissive:0x0d1020});crow.visible=false;S.add(crow);
const bd=mesh(new T.SphereGeometry(1,16,12),ink,0,0,0,crow);bd.scale.set(.82,.95,1.1);const hd=mesh(new T.SphereGeometry(.62,16,12),ink,0,.95,.55,crow);const bk=mesh(new T.ConeGeometry(.2,.85,8),lam(0xd99a3a),0,.85,1.35,crow);bk.rotation.x=Math.PI/2+.25;
for(const s of[-1,1]){mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:0xffd23a}),s*.26,1.1,1.06,crow);const e=glow(0xffa020,.9,s*.26,1.1,1.2,crow);e.material.opacity=.8;const b=box(.34,.09,.1,ink,s*.27,1.27,1.12,crow);b.rotation.z=s*.42}
const cw=new T.Shape();cw.moveTo(0,.35);cw.quadraticCurveTo(1.5,1.35,3.3,.75);cw.lineTo(3.55,.05);cw.lineTo(2.95,.22);cw.lineTo(2.95,-.45);cw.lineTo(2.3,-.12);cw.lineTo(2.15,-.75);cw.lineTo(1.5,-.3);cw.lineTo(1.2,-.8);cw.lineTo(.7,-.35);cw.lineTo(0,-.45);const cg=new T.ExtrudeGeometry(cw,{depth:.06,bevelEnabled:false});
const cws=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.45,.25,0);p.scale.x=s;mesh(cg,ink2,0,0,0,p);crow.add(p);return p});
const tl=mesh(new T.ConeGeometry(.7,1.5,5),ink2,0,-1,-.5,crow);tl.scale.z=.25;
const bag=mesh(new T.BoxGeometry(2,1.25,.08),[edge,edge,edge,edge,pm(paint(640,400,(x,w,h)=>{x.fillStyle='#2b2233';x.fillRect(0,0,w,h);x.strokeStyle='#8f6bb0';x.lineWidth=12;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#e7c8ff';for(const[a,y,r]of[[170,150,64],[330,110,84],[480,170,60],[260,240,70],[410,250,78]]){x.beginPath();x.arc(a,y,r,0,7);x.fill()}x.beginPath();x.moveTo(200,290);x.lineTo(150,370);x.lineTo(290,300);x.fill();x.fillStyle='#2b2233';x.font='800 190px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?!',w/2,h*.47)})),edge],0,-1.75,.5,crow);
let crowTo=0,crowIn=0,hurt=0,gone=0;const cp=new T.Vector3();
const api={letters,text,fire,explode,tear,
  aimAt(x,y){aim=-Math.atan2(x,Math.max(.6,y+.3))},shake(v){shake=v},
  storm(on){wetTo=on?1:0},crowPos:()=>crow.position.clone(),
  crow(on){crow.visible=on;crowTo=on?1:0;crowIn=0;gone=0;hurt=0},
  hit(){hurt=1;tear(crow.position,18,['#161826','#2b3050','#3c4268'],5,1.5)},
  leave(){gone=1},
  frame(dt){const t=K.time,c=W.kit.cam;aim*=Math.exp(-.5*dt);tube.rotation.z+=(aim-tube.rotation.z)*(1-Math.exp(-14*dt));kick=Math.max(0,kick-dt*5);tube.position.set(Math.sin(tube.rotation.z)*kick*.28,-Math.cos(tube.rotation.z)*kick*.28,0);muzzle.material.opacity=Math.max(0,muzzle.material.opacity-dt*6);
    shake=Math.max(0,shake-dt*2.2);S.position.set(still?0:Math.sin(t*71)*shake*.13,still?0:Math.sin(t*57)*shake*.1,0);
    for(const l of letters)if(l.g.visible){const f=still?.3:.5+Math.sin(t*9+l.ph)*.45; /* always backwards: a wing never covers the next letter */l.wings[0].rotation.y=-f;l.wings[1].rotation.y=f;l.wings[0].rotation.z=-(f-.4)*.45;l.wings[1].rotation.z=(f-.4)*.45}
    bits.forEach((b,i)=>{if(b.life<=0)return;b.life-=dt;b.v.y-=7*dt;b.v.multiplyScalar(Math.exp(-1.6*dt));b.p.addScaledVector(b.v,dt);b.r+=b.w*dt;tmp.position.copy(b.p);tmp.rotation.set(b.r,b.r*.7,b.r*.4);tmp.scale.setScalar(Math.max(0,Math.min(1,b.life*2))*b.s);tmp.updateMatrix();scraps.setMatrixAt(i,tmp.matrix)});scraps.instanceMatrix.needsUpdate=true;
    wet+=(wetTo-wet)*(1-Math.exp(-1.5*dt));rain.visible=wet>.02;if(rain.visible){rain.material.opacity=wet*.5;const H=K.Vh*1.5,X=H*c.aspect*1.4;drops.forEach((d,i)=>{d[1]-=dt*(1.5+d[2]*.6);if(d[1]<0)d[1]+=1;tmp.position.set((d[0]-.5)*X+d[1]*1.6+c.position.x,c.position.y+(d[1]-.5)*H,c.position.z-K.DZ-d[2]*7);tmp.rotation.set(0,0,-.1);tmp.scale.setScalar(1);tmp.updateMatrix();rain.setMatrixAt(i,tmp.matrix)});rain.instanceMatrix.needsUpdate=true;
      bolt-=dt;if(bolt<0&&wetTo){bolt=5+Math.random()*6;if(!still)W.flash(.9);api.onBolt&&api.onBolt()}}
    if(crow.visible){crowIn+=(crowTo-crowIn)*(1-Math.exp(-.9*dt));if(gone)gone+=dt*(.6+gone);hurt=Math.max(0,hurt-dt*1.4);const s=K.Vh*.085;cp.set(Math.sin(t*.6)*K.Vh*.13*Math.min(1.6,Math.max(.6,c.aspect*1.4))+Math.sin(t*40)*hurt*.3,K.BOT+K.Vh*(.66+(1-crowIn)*.7)+Math.sin(t*1.7)*.35+hurt*.8,-9);if(gone){cp.x+=gone*gone*3;cp.y+=gone*gone*1.6;cp.z-=gone*6}
      crow.position.copy(cp);crow.scale.setScalar(s);const f=Math.sin(t*(5+hurt*16));cws[0].rotation.z=-f*.5;cws[1].rotation.z=f*.5;cws[0].rotation.y=-.25;cws[1].rotation.y=.25;crow.rotation.z=Math.sin(t*.6+1.5)*-.14+hurt*Math.sin(t*30)*.2;crow.rotation.y=gone?.8:Math.sin(t*.4)*.3;bag.rotation.z=Math.sin(t*2)*.12;bag.visible=!gone;if(gone>9)crow.visible=false}}};
return api};
