// The world in 3D: the house, the park, the sky, the letter and the three bags. No pictures are loaded; all is built here.
// looks: other skies, one for each round. bags: how many of the three bags stand there (the word shooter has none, or one for children).
window.makeScene=(canvas,{kids,looks,bags:stand=3}={})=>{
const T=THREE,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio||1,2);R.setPixelRatio(ratio);
const S=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,400);
S.fog=new T.FogExp2(0x2a2540,.008);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const col=h=>new T.Color(h),lam=(c,o)=>new T.MeshLambertMaterial({color:c,...o});
const mesh=(g,m,x=0,y=0,z=0,p)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p&&p.add(o);return o};
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const many=(g,m,list,p)=>{const o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D();list.forEach(([x,y,z,s=1,t=s,u=s,r=0],i)=>{d.position.set(x,y,z);d.scale.set(s,t,u);d.rotation.y=r;d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.frustumCulled=false;p.add(o);return o};
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.draw=g=>{x.clearRect(0,0,w,h);g(x,w,h);t.needsUpdate=true};if(f)t.draw(f);return t};
const glowTex=paint(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const glow=(c,s,x,y,z,p)=>{const o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0,fog:false}));o.scale.setScalar(s);o.position.set(x,y,z);p.add(o);return o};

// Sky. One look for each round; the page slides from one to the next.
const LOOK=(looks||[{top:'#1d2450',mid:'#7c4a70',low:'#f09a62',fog:'#6b4a5e',sun:'#ffb98a',amb:1.15,stars:.25,moon:0},
  {top:'#0b1434',mid:'#1f3a6e',low:'#5d7fae',fog:'#22345a',sun:'#9dbdff',amb:1,stars:.8,moon:1},
  {top:'#070a22',mid:'#1c1c52',low:'#5a3a78',fog:'#1f1b42',sun:'#b9b0ff',amb:.95,stars:1,moon:1}]).map(l=>({...l,top:col(l.top),mid:col(l.mid),low:col(l.low),fog:col(l.fog),sun:col(l.sun)}));
const U={top:{value:LOOK[0].top.clone()},mid:{value:LOOK[0].mid.clone()},low:{value:LOOK[0].low.clone()}};
const sky=mesh(new T.SphereGeometry(220,24,16),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,mid,low;varying vec3 v;void main(){float h=normalize(v).y;vec3 c=mix(low,mid,smoothstep(-.02,.16,h));c=mix(c,top,smoothstep(.12,.5,h));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}),0,0,0,S);

// Points of light: stars, fireflies, sparks and fireworks share one small shader.
const dots=n=>{const g=new T.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*3),Z=new Float32Array(n);
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('tint',new T.BufferAttribute(C,3));g.setAttribute('size',new T.BufferAttribute(Z,1));
  const m=new T.ShaderMaterial({uniforms:{k:{value:1},a:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'attribute vec3 tint;attribute float size;uniform float k;varying vec3 c;void main(){c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=max(size*k/-p.z,size>0.?1.5:0.);}',
    fragmentShader:'uniform float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float s=pow(1.-d,1.6);gl_FragColor=vec4(c*s*a+s*s*s*c*a,1.);}'});
  const o=new T.Points(g,m);o.frustumCulled=false;S.add(o);return {o,P,C,Z,m,n,push(){for(const k of['position','tint','size'])g.attributes[k].needsUpdate=true}}};
const stars=dots(260);for(let i=0;i<260;i++){const a=rnd()*6.283,h=.1+rnd()*.85,r=Math.sqrt(1-h*h);stars.P.set([Math.cos(a)*r*200,h*200,Math.sin(a)*r*200],i*3);const b=.5+rnd()*.5;stars.C.set([b,b*.95,b*.85],i*3);stars.Z[i]=.7+rnd()*rnd()*2}stars.push();
const moon=mesh(new T.CircleGeometry(5,40),new T.MeshBasicMaterial({color:0xfff1d0,fog:false,transparent:true}),0,0,0,S),halo=glow(0xffe6b0,46,0,0,0,S);

const hemi=new T.HemisphereLight(0xc2bfe0,0x3a3020,1.4),sun=new T.DirectionalLight(0xffb98a,1.9),near=new T.PointLight(0xffdca8,38,26,1.7);sun.position.set(-14,12,16);S.add(hemi,sun,near);

// The park
const G=-1.6,park=new T.Group();park.position.y=G;S.add(park);
mesh(new T.PlaneGeometry(500,300),lam(0x2f4a33),0,0,-90,park).rotation.x=-Math.PI/2;
const estate=new T.Group();park.add(estate);   // everything that stands at the distance of the house
const stone=paint(512,256,(x,w,h)=>{x.fillStyle=kids?'#98cda8':'#cdbb98';x.fillRect(0,0,w,h);for(let r=0;r<12;r++)for(let c=-1;c<13;c++){const v=Math.floor(rnd()*26);x.fillStyle=kids?`rgb(${142+v},${196+v},${158+v})`:`rgb(${192+v},${174+v},${140+v})`;x.fillRect(c*42+(r%2)*21+1,r*21.4+1,40,19.4)}});
const wall=lam(0xffffff,{map:stone}),trim=lam(0xe9dcc0),slate=lam(kids?0x1f6a4c:0x3a4358),dark=lam(0x2a2c36);
const H=new T.Group();estate.add(H);
box(16.6,7.4,6,wall,0,3.7,-3,H);box(5.4,7.8,7,wall,0,3.9,-2.9,H);
box(17,.34,6.4,trim,0,7.5,-3,H);box(16.8,.2,6.2,trim,0,3.75,-3,H);box(17,.5,6.5,trim,0,.25,-3,H);
const roof=new T.CylinderGeometry(.62,1,2.5,4,1);roof.rotateY(Math.PI/4);const rf=mesh(roof,slate,0,8.9,-3,H);rf.scale.set(12.1,1,4.7);
const tri=new T.Shape();tri.moveTo(-3.1,0);tri.lineTo(3.1,0);tri.lineTo(0,2.1);const ped=new T.ExtrudeGeometry(tri,{depth:3,bevelEnabled:false});mesh(ped,lam(kids?0x98cda8:0xcdbb98),0,7.8,-2.2,H);
for(const s of[-1,1]){const b=box(3.9,.24,3.5,trim,s*1.56,8.95,-.6,H);b.rotation.z=-s*.595}box(6.5,.28,3.5,trim,0,7.85,-.6,H);
for(const x of[-6.4,-2.9,2.9,6.4]){box(.95,2.4,.95,lam(0xa8876c),x,10.1,-3.4,H);box(1.15,.22,1.15,trim,x,11.3,-3.4,H);for(const q of[-.26,.26])mesh(new T.CylinderGeometry(.14,.18,.5,8),lam(0xb06a4a),x+q,11.6,-3.4,H)}
// the porch
many(new T.CylinderGeometry(.17,.2,3.1,10),trim,[-1.9,-.95,.95,1.9].map(x=>[x,1.95,2]),H);box(4.7,.4,1.7,trim,0,3.7,1.5,H);box(4.9,.14,1.9,trim,0,3.95,1.5,H);
for(let i=0;i<3;i++)box(5+i*.7,.15,2+i*.6,trim,0,.38-i*.14,1.6+i*.3,H);
// Fifteen lights: seven windows above, six below, the door and the round window. The door comes last.
const X=[-7,-4.8,-1.85,0,1.85,4.8,7],glass=paint(128,224,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff3cf');g.addColorStop(1,'#ffc56a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(160,60,30,.5)';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(34,90,0,190);x.moveTo(w,0);x.quadraticCurveTo(w-34,90,w,190);x.fill();x.fillStyle='#5b4a36';x.fillRect(w/2-4,0,8,h);for(const q of[.25,.5,.75])x.fillRect(0,h*q-4,w,8)});
const dance=paint(128,160,x=>{x.fillStyle='#2a0f14';const e=(a,b,r,s,t=0)=>{x.beginPath();x.ellipse(a,b,r,s,t,0,7);x.fill()};
  e(44,34,10,12);x.beginPath();x.moveTo(34,46);x.lineTo(56,46);x.lineTo(60,92);x.lineTo(56,158);x.lineTo(48,158);x.lineTo(45,100);x.lineTo(42,158);x.lineTo(33,158);x.lineTo(31,92);x.fill();
  e(84,40,9,11);e(90,32,7,6);x.beginPath();x.moveTo(76,52);x.lineTo(92,52);x.quadraticCurveTo(96,84,112,158);x.lineTo(62,158);x.quadraticCurveTo(76,90,76,52);x.fill();x.lineWidth=7;x.strokeStyle='#2a0f14';x.beginPath();x.moveTo(50,54);x.lineTo(68,64);x.lineTo(86,56);x.moveTo(36,52);x.lineTo(64,30);x.lineTo(78,54);x.stroke()});
const lights=[];const spot=(x,y,z,w,h)=>{const m=new T.MeshBasicMaterial({map:glass,color:0x1a2236}),round=w===h;
  if(!round){box(w+.34,h+.3,.14,trim,x,y,z-.02,H);box(w+.6,.16,.3,trim,x,y-h/2-.14,z+.08,H)}else mesh(new T.CircleGeometry(w/2+.16,28),trim,x,y,z+.04,H);
  mesh(round?new T.CircleGeometry(w/2,28):new T.PlaneGeometry(w,h),m,x,y,z+.08,H);
  const d=mesh(new T.PlaneGeometry(h*.62,h*.78),new T.MeshBasicMaterial({map:dance,transparent:true,opacity:0,depthWrite:false}),x,y-h*.1,z+.1,H);d.visible=!round;
  lights.push({m,g:glow(0xffb24d,Math.max(w,h)*2.5,x,y,z+.5,H),d,x0:x,on:0,to:0,pos:new T.Vector3(x,y,z),ph:rnd()*6})};
const row=(y,h,skip)=>X.forEach((x,i)=>{if(!(skip&&i===3))spot(x,y,Math.abs(x)<3?.62:.02,1.05,h)});
row(5.6,2);row(2,2.3,1);spot(0,8.75,.82,.95,.95);spot(0,1.7,.64,1.3,2.5);
const ORDER=[7,12,0,6,8,11,1,5,9,10,2,4,3,13,14];
const pool=mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({map:glowTex,color:0xffa94a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}),0,.05,5,estate);pool.rotation.x=-Math.PI/2;pool.scale.set(15,8,1);

// Trees and hills
const leaf=lam(0x2c4936,{flatShading:true}),leaf2=lam(0x223b3a,{flatShading:true}),bark=lam(0x3a2c26);
const A=[],B=[],K=[];for(let i=0;i<46;i++){const s=i%2?1:-1,x=s*(11+rnd()*9+Math.floor(i/10)*5),z=-9+rnd()*16-Math.floor(i/10)*2,h=2.6+rnd()*2.2;K.push([x,h*.5,z,.5,h,.5]);for(let j=0;j<3;j++)(i%3?A:B).push([x+(rnd()-.5)*h*.9,h*(1.05+j*.35),z+(rnd()-.5)*h*.8,h*(.72-j*.12),h*(.68-j*.1),h*(.72-j*.12),rnd()*6])}
for(let i=0;i<30;i++)B.push([(i-15)*5+rnd()*3,1,-16-rnd()*6,5+rnd()*2,5+rnd()*4,4,rnd()*6]);
const blob=new T.IcosahedronGeometry(1,1);many(blob,leaf,A,estate);many(blob,leaf2,B,estate);many(new T.CylinderGeometry(.3,.45,1,6),bark,K,estate);
many(new T.SphereGeometry(1,10,8),leaf,[-7.6,-6.3,-5,-3.8,3.8,5,6.3,7.6].map(x=>[x,.45,1.1,.72,.72,.6]),estate);
for(const[x,s]of[[-60,40],[55,48],[5,60]])mesh(new T.SphereGeometry(1,20,10),lam(0x25334a),x,-4,-90,park).scale.set(s,15,20);

// The drive with its fifteen lanterns. Their places follow the distance of the house.
const drive=mesh(new T.PlaneGeometry(1,1),lam(0x8d8068),0,.02,0,park);drive.rotation.x=-Math.PI/2;
const lamps=[];for(let i=0;i<15;i++){const g=new T.Group(),hot=new T.MeshBasicMaterial({color:0x2a3040});mesh(new T.CylinderGeometry(.05,.09,2,6),dark,0,1,0,g);box(.36,.06,.36,dark,0,2,0,g);box(.27,.42,.27,hot,0,2.25,0,g);const r=mesh(new T.ConeGeometry(.3,.26,4),dark,0,2.6,0,g);r.rotation.y=Math.PI/4;
  const f=mesh(new T.CircleGeometry(1.7,24),new T.MeshBasicMaterial({map:glowTex,color:0xffa040,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),0,.05,0,g);f.rotation.x=-Math.PI/2;park.add(g);lamps.push({g,hot,f,s:glow(0xffb04a,1.9,0,2.25,.1,g),on:0,to:0})}

// A carriage that brings guests in the second round
const wagon=()=>{const g=new T.Group(),red=lam(0x8a2630),gold=new T.MeshLambertMaterial({color:0xe0b050}),horse=lam(0xa8744c);box(1.9,1.2,1.1,red,0,1.35,0,g);box(2.1,.14,1.25,dark,0,2.02,0,g);box(.6,.5,1.12,new T.MeshBasicMaterial({color:0xffd58a}),0,1.55,.02,g);box(.9,.5,.9,dark,1.35,1,0,g);
  const W=[];for(const[x,r]of[[-.75,.55],[1.25,.42]])for(const z of[-.62,.62]){const w=new T.Group();w.position.set(x,r,z);mesh(new T.TorusGeometry(r,.06,6,18),gold,0,0,0,w);for(let k=0;k<3;k++)box(r*2,.05,.05,gold,0,0,0,w).rotation.z=k*Math.PI/3;g.add(w);W.push(w)}
  const b=mesh(new T.SphereGeometry(.5,10,8),horse,3.1,1.25,0,g);b.scale.set(1.35,.78,.7);const n=box(.36,.75,.28,horse,3.72,1.6,0,g);n.rotation.z=-.6;const hd=box(.6,.27,.24,horse,4.06,1.86,0,g);hd.rotation.z=-.45;box(.12,.7,.1,dark,3.56,1.72,0,g).rotation.z=-.6;box(1.5,.06,.06,dark,2.1,1.15,.3,g);
  const L=[];for(const x of[2.65,3.55])for(const z of[-.2,.2]){const l=new T.Group();l.position.set(x,1.1,z);box(.13,1.1,.13,horse,0,-.5,0,l);g.add(l);L.push(l)}
  const gl=glow(0xffc060,2.4,1.1,1.8,.7,g);gl.material.opacity=.9;g.visible=false;estate.add(g);return {g,W,L,x:0,v:0}};
const wagons=[wagon(),wagon(),wagon()];

// Sparks and fireworks
const N=still?260:760,F=dots(N),V=new Float32Array(N*3),life=new Float32Array(N),full=new Float32Array(N),base=new Float32Array(N*3),grav=new Float32Array(N);let at=0;
const spark=(x,y,z,vx,vy,vz,c,t,s,g=0)=>{const i=at;at=(at+1)%N;F.P.set([x,y,z],i*3);V.set([vx,vy,vz],i*3);base.set([c.r,c.g,c.b],i*3);life[i]=full[i]=t;F.Z[i]=s;grav[i]=g};
const gold=col('#ffcf6b'),HUES=['#ffcf6b','#ff7a8a','#8fd0ff','#c9a0ff','#9ff0c0'].map(col);
const burst=(p,c=gold,n=22,v=3.4,s=.28)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,u=Math.random()*v;spark(p.x,p.y,p.z,Math.cos(a)*u,Math.sin(a)*u+1.5,(Math.random()-.3)*v,c,.5+Math.random()*.6,s,5)}};
const rocket=(big=1)=>{const hz=estate.position.z,x=(Math.random()-.5)*16,y=14+Math.random()*7,z=hz-4,c=HUES[Math.floor(Math.random()*5)],c2=HUES[Math.floor(Math.random()*5)];
  tween(.7,k=>{if(Math.random()<.8)spark(x,G+9+(y-9)*k,z,0,-1,0,gold,.4,.5)},null).then(()=>{const n=still?24:Math.round(76*big);for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u),v=(i%3?6.2:3.4)*(.9+Math.random()*.2);spark(x,y,z,Math.cos(a)*r*v,u*v,Math.sin(a)*r*v,i%3?c:c2,1.3+Math.random()*.7,.62,2.2)}flash=Math.min(1,flash+.5);api.onBoom&&api.onBoom()})};
let flash=0;
const flies=dots(still?0:34),fl=[];for(let i=0;i<flies.n;i++){fl.push([(rnd()-.5)*16,-.8+rnd()*4,-3-rnd()*12,rnd()*6]);flies.Z[i]=.16}

// The letter
const face=paint(640,400),back=paint(640,400),paper=(x,w,h)=>{x.fillStyle='#fbf3e0';x.fillRect(0,0,w,h);x.strokeStyle='rgba(150,110,60,.35)';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10)};
// One text on paper: the largest size at which it fits, in as many lines as it needs. Languages without spaces are divided into words by the browser.
const TALL={ur:1.9,ar:1.4,fa:1.4,th:1.5,km:1.6,lo:1.5,my:1.7,hi:1.45,bn:1.45,vi:1.3},BARE=/^(zh|ja|yue|th|km|lo|my)/;
const pieces=(t,lang)=>{const out=[];for(const word of t.split(' ')){let p=[word];if(BARE.test(lang)&&word.length>1){try{p=[...new Intl.Segmenter(lang,{granularity:'word'}).segment(word)].map(s=>s.segment)}catch{p=/^(zh|ja|yue)/.test(lang)?[...word]:[word]}}
  p.forEach((s,i)=>{if(i&&/^[\p{P}\p{M}ーぁぃぅぇぉっゃゅょァィゥェォッャュョ]/u.test(s)||i&&/[（(「“]$/.test(out[out.length-1].s))out[out.length-1].s+=s;else out.push({s,gap:i?'':' '})})}return out};
const lay=(x,t,f,w,h,max)=>{const ps=pieces(t,f.lang),lh=TALL[f.lang.slice(0,2)]||1.2;let size=max,lines;for(;;size-=6){x.font=`${f.weight} ${size}px ${f.font}`;lines=[];for(const p of ps){const l=lines[lines.length-1];if(l!==undefined&&x.measureText(l+p.gap+p.s).width<=w)lines[lines.length-1]=l+p.gap+p.s;else lines.push(p.s)}
  const wide=Math.max(...lines.map(l=>x.measureText(l).width));if(wide<=w&&lines.length*size*lh<=h)return{lines,size,lh};if(size<=30)return{lines:[t],size:Math.max(12,Math.min(30,30*w/x.measureText(t).width)),lh}}};
// A long list of meanings is cut to its first ones before it gets too small to read.
const shorter=t=>{const q=t.replace(/\s*[（(][^）)]*[）)]/g,'').trim()||t,p=q.split(/[,;，；、\/]\s*/).filter(Boolean);return[...new Set([t,q,p.slice(0,2).join(/[，；、]/.test(q)?'，':', '),p[0]])]};
const write=(x,f,cx,cy,w,h,max,ink)=>{x.textAlign='center';x.textBaseline='middle';x.direction=f.dir;if('lang' in x)x.lang=f.lang;x.fillStyle=ink;const low=f.small?h*.3:0;let g;for(const t of f.cut?shorter(f.text):[f.text]){g=lay(x,t,f,w,h-low,max);if(g.size>=64)break}
  x.font=`${f.weight} ${g.size}px ${f.font}`;const y=cy-low/2;g.lines.forEach((l,i)=>x.fillText(l,cx,y+(i-(g.lines.length-1)/2)*g.size*g.lh+g.size*.04));
  if(low){const s={...f.small,weight:600},k=lay(x,s.text,s,w,low,Math.min(f.small.max||64,g.size*.62));x.direction=s.dir;x.font=`600 ${k.size}px ${s.font}`;x.fillStyle='#7a5c38';k.lines.forEach((l,i)=>x.fillText(l,cx,y+g.lines.length*g.size*g.lh/2+low*.5+(i-(k.lines.length-1)/2)*k.size*k.lh))}};
back.draw((x,w,h)=>{paper(x,w,h);x.strokeStyle='rgba(150,110,60,.55)';x.lineWidth=5;x.fillStyle='#f3e6c8';x.beginPath();x.moveTo(6,6);x.lineTo(w/2,h*.6);x.lineTo(w-6,6);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(6,h-6);x.lineTo(w*.4,h*.5);x.moveTo(w-6,h-6);x.lineTo(w*.6,h*.5);x.stroke()});
const L=new T.Group();S.add(L);L.visible=false;
const pm=t=>new T.MeshStandardMaterial({map:t,roughness:.85,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42}),edge=new T.MeshStandardMaterial({color:0xe8d8b4,roughness:.9}),LW=2.3,LH=1.44;
const env=new T.Mesh(new T.BoxGeometry(LW,LH,.07),[edge,edge,edge,edge,pm(face),pm(back)]);L.add(env);
const sealMat=new T.MeshStandardMaterial({color:0xb3202c,roughness:.35,emissive:0x5a0a10}),seal=mesh(new T.CylinderGeometry(.3,.33,.1,24),sealMat,0,-.1,-.07,env);seal.rotation.x=Math.PI/2;
const note=mesh(new T.PlaneGeometry(.4,.4),new T.MeshBasicMaterial({transparent:true,map:paint(64,64,x=>{x.strokeStyle='#ffe0c8';x.fillStyle='#ffe0c8';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(12,26);x.lineTo(20,26);x.lineTo(32,15);x.lineTo(32,49);x.lineTo(20,38);x.lineTo(12,38);x.fill();x.beginPath();x.arc(34,32,9,-.9,.9);x.stroke();x.beginPath();x.arc(34,32,18,-.9,.9);x.stroke()})}),0,-.1,-.13,env);note.rotation.y=Math.PI;
const aura=glow(0xffd88a,4.6,0,0,-.4,L);aura.material.opacity=.35;

// The three bags on the terrace wall
const LX=2.28,desk=new T.Group();S.add(desk);box(60,.5,2.6,lam(0x8d8474,{map:stone}),0,-1.55,-.1,desk);box(60,.16,2.9,lam(0xa89d88),0,-1.24,-.1,desk);
const hide=()=>new T.MeshStandardMaterial({color:0x8a3a2a,roughness:.6}),brass=new T.MeshStandardMaterial({color:0xf0c060,roughness:.35,emissive:0x5a3c08});
const plate=(w,h,r)=>{const s=new T.Shape(),a=w/2;s.moveTo(-a+r,0);s.lineTo(a-r,0);s.quadraticCurveTo(a,0,a,r);s.lineTo(a+.04,h);s.lineTo(-a-.04,h);s.lineTo(-a,r);s.quadraticCurveTo(-a,0,-a+r,0);return s};
const bags=[-1,0,1].map(i=>{const g=new T.Group(),m=hide();g.position.set(i*LX,-1.16,0);desk.add(g);
  mesh(new T.ExtrudeGeometry(plate(2,1.72,.32),{depth:.1,bevelSize:.05,bevelThickness:.05,bevelSegments:2}),m,0,.05,.38,g);
  mesh(new T.ExtrudeGeometry(plate(2,2.15,.32),{depth:.08,bevelSize:.05,bevelThickness:.05,bevelSegments:2}),m,0,.05,-.5,g);
  for(const s of[-1,1]){box(.1,1.55,.85,m,s*1,.9,0,g);const r=mesh(new T.TorusGeometry(.13,.035,6,16),brass,s*.72,1.72,.56,g)}box(1.8,.08,.8,m,0,.1,0,g);
  const t=paint(512,kids?448:320),p=mesh(new T.PlaneGeometry(1.84,kids?1.61:1.15),new T.MeshBasicMaterial({map:t,transparent:true}),0,kids?.92:.84,.56,g);
  return {g,m,t,p,hot:0,to:0,hop:0,shake:0,gl:glow(0xffc860,4.4,0,1,-.6,g)}});
const label=(b,f)=>b.t.draw((x,w,h)=>{x.fillStyle='#fdf4df';const card=(a,b,c,d,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,c,d,r):x.rect(a,b,c,d)};
  if(f.img){const q=h-24;x.save();card((w-q)/2,12,q,q,44);x.fill();x.clip();try{x.drawImage(f.img,(w-q)/2,12,q,q)}catch{}x.restore();card((w-q)/2,12,q,q,44);x.strokeStyle='#ffd267';x.lineWidth=12;x.stroke();return}
  card(8,8,w-16,h-16,46);x.fill();x.strokeStyle='#d9a441';x.lineWidth=9;x.stroke();write(x,f,w/2,h/2,w-54,h-44,150,'#241a10')});

// Movement
const tweens=[],tween=(d,f,ease=k=>k<.5?2*k*k:1-(2-2*k)**2/2)=>new Promise(done=>tweens.push({t:0,d,f,ease:ease||(k=>k),done}));
const wait=d=>tween(d,()=>{},null);
let pose='title',lookNo=0,time=0,DZ=18,HZ=-30,BOT=-1.95,Vh=9,top=8,deskY=-7;const cp=new T.Vector3(0,2,6),ct=new T.Vector3(0,0,-30),wp=new T.Vector3(),wt=new T.Vector3(),tan=Math.tan(Math.PI/8);
const aim=()=>{const as=cam.aspect;if(pose==='play'){wp.set(0,BOT+Vh/2,DZ);wt.set(0,BOT+Vh/2,HZ)}else{const side=as>1.25,d=Math.max(20,17/(2*tan*as)*(side?1:pose==='title'?.8:1.12)),s=still?0:Math.sin(time*.13)*.22,h=2*tan*d;wp.set(Math.sin(s)*d,G+4.4,HZ+Math.cos(s)*d);wt.set(side?-h*as*.19:0,side?5:G+5-h*.17,HZ)}};
const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  DZ=Math.max(7.05/(2*tan*cam.aspect),9.6/(2*tan));Vh=2*tan*DZ;top=BOT+Vh;const part=Math.min(.94,Math.max(.4,.94-(cam.aspect-.5)*.5)),D=Math.max(DZ+14,17/part/(2*tan*cam.aspect));HZ=DZ-D;
  estate.position.z=HZ;drive.scale.set(4.6,-HZ+3,1);drive.position.z=(HZ+5)/2;
  lamps.forEach((l,i)=>{const s=i%2?1:-1,k=Math.floor(i/2);l.g.position.set(s*2.75,0,-3.5+(HZ+7+3.5)*(k/7))});
  const k=R.domElement.height/(2*tan);F.m.uniforms.k.value=stars.m.uniforms.k.value=flies.m.uniforms.k.value=k;
  moon.position.set(Math.min(26,cam.aspect*30),48,-130);halo.position.copy(moon.position);halo.position.z-=1;near.position.set(0,BOT+Vh*.45,7);
  api.onSize&&api.onSize(w/(Vh*cam.aspect),w)};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const DARK=col('#18203a'),LIT=col('#ffffff'),COLD=col('#2a3040'),HOT=col('#ffe0a0');
let avg=16,frames=0;
const step=dt=>{time+=dt;
  for(let i=tweens.length-1;i>=0;i--){const t=tweens[i];t.t+=dt;const k=Math.min(1,t.t/t.d);t.f(t.ease(k));if(k>=1){tweens.splice(i,1);t.done()}}
  aim();const c=still?50:1.9;cp.lerp(wp,1-Math.exp(-c*dt));ct.lerp(wt,1-Math.exp(-c*dt));cam.position.copy(cp);if(!still)cam.position.x+=Math.sin(time*.5)*.06;cam.lookAt(ct);sky.position.copy(cam.position);stars.o.position.copy(cam.position);
  const l=LOOK[lookNo],q=1-Math.exp(-1.2*dt);for(const k of['top','mid','low'])U[k].value.lerp(l[k],q);S.fog.color.lerp(l.fog,q);sun.color.lerp(l.sun,q);flash=Math.max(0,flash-dt*1.6);hemi.intensity=damp(hemi.intensity,l.amb+flash,6,dt);
  stars.m.uniforms.a.value=damp(stars.m.uniforms.a.value,l.stars*(.9+Math.sin(time*2)*.1),2,dt);moon.material.opacity=damp(moon.material.opacity,l.moon,1.5,dt);halo.material.opacity=moon.material.opacity*.5;
  let sum=0;for(const w of lights){w.on=damp(w.on,w.to,5,dt);sum+=w.on;const f=w.on*(still?1:.94+Math.sin(time*5+w.ph)*.06);w.m.color.copy(DARK).lerp(LIT,f);w.g.material.opacity=f*.5;if(w.ball){w.d.material.opacity=damp(w.d.material.opacity,.92,3,dt);w.d.position.x=w.x0+Math.sin(time*1.7+w.ph)*.2;w.d.scale.x=Math.cos(time*1.7+w.ph)>0?1:-1}else w.d.material.opacity=0}
  pool.material.opacity=sum/15*.55;
  for(const w of lamps){w.on=damp(w.on,w.to,6,dt);w.hot.color.copy(COLD).lerp(HOT,w.on);w.s.material.opacity=w.on*.6;w.f.material.opacity=w.on*.4}
  for(const w of wagons)if(w.g.visible){w.x=damp(w.x,w.goal,.8,dt);const v=(w.g.position.x-w.x);w.g.position.x=w.x;for(const a of w.W)a.rotation.z+=v*2;w.L.forEach((a,i)=>a.rotation.z=Math.abs(v)>dt*.15?Math.sin(time*11+(i%3?0:3.1))*.45:0);w.g.position.y=Math.abs(v)>dt*.15?Math.abs(Math.sin(time*11))*.05:0}
  for(let i=0;i<N;i++){if(life[i]<=0){if(F.Z[i])F.Z[i]=0;continue}life[i]-=dt;V[i*3+1]-=grav[i]*dt;const dr=Math.exp(-1.3*dt),k=Math.max(0,life[i]/full[i]);for(let j=0;j<3;j++){V[i*3+j]*=dr;F.P[i*3+j]+=V[i*3+j]*dt;F.C[i*3+j]=base[i*3+j]*Math.min(1,k*1.6)}}F.push();
  fl.forEach((f,i)=>{flies.P.set([f[0]+Math.sin(time*.4+f[3])*1.2,f[1]+Math.sin(time*.7+f[3]*2)*.6,f[2]],i*3);const b=Math.max(0,Math.sin(time*1.1+f[3]*3))*.9;flies.C.set([b,b*.85,b*.35],i*3)});if(flies.n)flies.push();
  deskY=damp(deskY,pose==='play'?0:-7,4,dt);desk.position.y=deskY;
  bags.forEach((b,i)=>{b.hot=damp(b.hot,b.to,10,dt);b.hop=Math.max(0,b.hop-dt*2.4);b.shake=Math.max(0,b.shake-dt*2.2);b.g.position.y=-1.16+b.hot*.1+Math.abs(Math.sin(b.hop*Math.PI*2))*.35*b.hop;b.g.rotation.z=Math.sin(b.shake*26)*.09*b.shake;b.g.rotation.x=-.05;b.m.emissive.setRGB(.22*b.hot,.07*b.hot,.03*b.hot);b.gl.material.opacity=b.hot*.5});
  R.render(S,cam)};
let last=0;const loop=n=>{if(api.over)return;requestAnimationFrame(loop);const ms=n-last;last=n;if(document.hidden)return;
  avg+=(Math.min(ms,80)-avg)*.05;if(++frames>90&&avg>26&&ratio>1){ratio=Math.max(1,ratio-.4);R.setPixelRatio(ratio);size();frames=0;avg=16}
  const dt=Math.min(.05,ms/1000);if(api.paused)return;api.onFrame&&api.onFrame(dt);step(dt)};
const world=(o,v)=>(o.updateWorldMatrix(true,false),new T.Vector3(...v).applyMatrix4(o.matrixWorld));
// a spark of light flies from the bag to what it will light
const fly=(from,to,done)=>{const a=from.clone(),m=a.clone().lerp(to,.5);m.y+=4;tween(still?.05:.95,k=>{const i=1-k,p=new T.Vector3(a.x*i*i+2*m.x*i*k+to.x*k*k,a.y*i*i+2*m.y*i*k+to.y*k*k,a.z*i*i+2*m.z*i*k+to.z*k*k);for(let j=0;j<2;j++)spark(p.x,p.y,p.z,(Math.random()-.5)*.8,(Math.random()-.5)*.8,0,gold,.45,.3+k*.5)}).then(()=>{burst(to,gold,16,5,.6);done()})};
const api={bags,letter:L,env,LX,tween,wait,still,paused:false,get top(){return top},mouth:1.05,
  size,start(){size();aim();cp.copy(wp);ct.copy(wt);requestAnimationFrame(loop)},
  pose(p){pose=p},look(n){lookNo=n},label,
  front(f){face.draw((x,w,h)=>{paper(x,w,h);x.fillStyle=kids?'#1f7a4d':'#b3202c';x.fillRect(w-92,26,64,76);x.strokeStyle='#fbf3e0';x.lineWidth=4;x.setLineDash([6,5]);x.strokeRect(w-87,31,54,66);x.setLineDash([]);x.fillStyle='#ffe2b0';x.beginPath();x.arc(w-60,58,14,0,7);x.fill();x.fillRect(w-76,76,32,14);write(x,f,w/2,h*.57,w-70,h*.74,190,'#1f1710')})},
  ring(){aura.material.opacity=.9;tween(.6,k=>aura.material.opacity=.9-.55*k)},
  sparkle(i){burst(world(bags[i].g,[0,2,.5]),gold,26)},
  streak(p){spark(p.x+(Math.random()-.5)*2,p.y+.7,p.z-.2,0,.8,0,HUES[Math.floor(Math.random()*5)],.7,.26)},
  // Letter `k` of `n` was right: it lights its share of the fifteen lights of this round
  win(r,i,k,n){const from=Math.floor(k*15/n),to=Math.floor((k+1)*15/n),start=()=>i.isVector3?i:world(bags[i].g,[0,2,.5]);   // i: the bag, or the place where the letter was
    if(r===2){rocket();for(let q=from;q<to;q++){const w=lights[ORDER[q]];w.to=1;w.ball=1}return}
    for(let q=from;q<to;q++){if(r===0){const w=lights[ORDER[q]];fly(start(),world(H,w.pos.toArray()),()=>w.to=1)}
      else{fly(start(),world(lamps[q].g,[0,2.25,0]),()=>lamps[q].to=1);if(q%5===1){const e=(q-1)/5,w=wagons[e];w.g.visible=true;w.x=-30;w.g.position.set(-30,0,4.6+e*1.7);w.goal=[2.6,-3.6,-9.8][e]}}}},
  end(){api.over=true;R.dispose();R.forceContextLoss()},
  rocket,flash(v){flash=v},
  kit:{T,S,desk,mesh,box,paint,paper,write,glow,spark,burst,gold,HUES,lam,dark,brass,pm,edge,cam,get BOT(){return BOT},get DZ(){return DZ},get Vh(){return Vh},get time(){return time}},
  set(r){lights.forEach(w=>{w.to=r>0?1:0;w.ball=0});lamps.forEach(l=>l.to=r>1?1:0);wagons.forEach((w,i)=>{w.g.visible=r>1;w.goal=w.x=[2.6,-3.6,-9.8][i];w.g.position.set(w.x,0,4.6+i*1.7)})}};
bags.forEach((b,i)=>b.g.visible=stand===3||stand===1&&i===1);
addEventListener('resize',size);
return api};
