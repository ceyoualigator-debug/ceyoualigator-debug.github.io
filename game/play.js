// The rules of the game. open.js calls start() from the chapter with the words, the texts and the fonts. A word that went into the wrong bag comes back three letters later, until it is right.
window.start=({t,lang,dir,learns,ldir,kids,all,packs,font,wfont,touch,close,speed})=>{
if(!window.THREE||!window.makeScene)throw Error('a file of the game is missing');   // open.js then offers another try
const $=i=>document.getElementById(i),card=$('card').firstElementChild,say1=(s,o)=>s.replace(/\{(\w)\}/g,(_,k)=>o[k]);
document.documentElement.lang=lang;document.documentElement.dir=dir;document.title=t.name;document.body.classList.toggle('kids',!!kids);
$('pause').setAttribute('aria-label',t.rest);$('again').setAttribute('aria-label',t.hear);$('mute').setAttribute('aria-label',t.sound);
const el=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(o))k in e?e[k]=v:e.setAttribute(k,v);e.append(...kids);return e};
// Each chapter brings its own letters, cut to what it needs: the fonts of chapter 3 are called "c3 Name"
const stacks={};let css='';const seenFace=new Set();
for(const p of packs){const own=new Set();for(const f of p.faces){const m=f.match(/font-family:\s*(["']?)([^;"'}]+)\1/);if(!m)continue;own.add(m[2].trim());css+=f.replace(m[0],`font-family:"c${p.n} ${m[2].trim()}"`)+'\n'}
  const named=s=>s.split(',').map(x=>x.trim()).map(x=>{const b=x.replace(/["']/g,'');return own.has(b)?`"c${p.n} ${b}"`:x}).join(',');stacks[p.n]={m:named(font),w:named(wfont)}}
document.head.append(el('style',{textContent:css}));
const split=m=>m.toLowerCase().split(/[,;，；、\/()（）]/).map(s=>s.trim()).filter(Boolean);
const WORDS=[];for(const p of packs)for(const w of p.words)if(!WORDS.some(v=>v.w===w.w))WORDS.push({...w,n:p.n,parts:split(w.m),near:new Set(w.near)});
WORDS.forEach((w,i)=>{w.i=i;if(w.p){w.img=new Image();w.img.src=w.p}});
const pics=!!kids&&WORDS.every(w=>w.p);
const wordOn=w=>({text:w.w,lang:learns,dir:ldir,font:stacks[w.n].w,weight:650,small:w.r?{text:w.r,lang:learns,dir:'ltr',font:stacks[w.n].w}:null});
const meanOn=w=>({text:w.m,lang,dir,font:stacks[w.n].m,weight:700,cut:true});
const alike=(a,b)=>a===b||a.near.has(b.k)||b.near.has(a.k)||a.parts.some(p=>b.parts.includes(p));   // too close in meaning to stand side by side
const ROUNDS=[0,1,2].map(i=>({name:t['r'+(i+1)],how:t[(kids?'k':'h')+(i+1)]}));
const PACE={slow:12,mid:8.5,fast:5.5};
let W=null;try{W=makeScene($('stage'),{kids})}catch(e){console.error(e)}
const leave=()=>{try{voice.pause()}catch{}hush();W&&W.end();close()};
let waltz=0;const hush=()=>clearInterval(waltz),voice=new Audio();
if(!W){card.replaceChildren(el('h1',{textContent:t.name}),el('p',{textContent:t.no3d}),el('button',{className:'go',textContent:t.back,onclick:close}));return}
// Sound: the recordings of the book, and small bells made here
let muted=false,AC=null,out=null;
const say=w=>{if(muted)return;voice.src=w.s;voice.play().catch(()=>{})};
// An iPhone lets a page speak only if its sound began inside a touch: a moment of silence, once, when the reader presses Start
let blessed=false;const bless=()=>{if(blessed)return;blessed=true;const n=400,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt());t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);voice.src='data:audio/wav;base64,'+btoa(String.fromCharCode(...b));voice.play().catch(()=>{})};
const wake=()=>{bless();try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.connect(AC.destination)}AC.resume()}catch{}};
const tone=(f,at=0,d=.5,v=.12,type='sine')=>{if(!AC||muted)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)};
const bell=(n,at,v=.1)=>{const f=261.63*2**(n/12);tone(f,at,.7,v);tone(f*2,at,.4,v*.35);tone(f*3,at,.2,v*.12)};
const LADDER=[12,14,16,19,21,24,26,28,31];
W.onBoom=()=>{if(!AC||muted)return;const n=AC.sampleRate*.7,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**4;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=520;g.gain.value=kids?.12:.22;s.connect(f).connect(g).connect(out);s.start()};
// A little waltz of our own, for the moments between the rounds
const TUNE=[[0,7,[16,,14]],[9,16,[12,,16]],[5,12,[21,,19]],[7,14,[19,17,14]],[0,7,[16,,19]],[9,16,[24,,21]],[5,14,[19,17,14]],[0,7,[12,,,]]];
const play=()=>{hush();let b=0;const bar=()=>{if(W.paused||document.hidden)return;const[r,c,m]=TUNE[b++%8];bell(r-12,0,.07);bell(c,.36,.03);bell(c+4-(r===9?1:0),.72,.03);m.forEach((n,i)=>n&&bell(n+12,i*.36,.06))};bar();waltz=setInterval(bar,1080)};

let round=0,queue=[],total=1,right=0,streak=0,missed=new Set(),redo=new Set(),cur=null,pace=speed in PACE?speed:'slow',live=false,practice=false,showing=0,party=0,sets=null;
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const deal=()=>{const a=mix(WORDS),n=Math.ceil(a.length/3);sets=all&&a.length>24?[0,1,2].map(i=>a.slice(i*n,i*n+n)):[a,a,a]};   // the full game spreads the words of the book over its three rounds
const hud=()=>{$('round').textContent=practice?t.practise:ROUNDS[round].name.replace(/^.*?[:：]\s*/,'').replace(/^第.关 /,'');$('count').textContent=right+' / '+total;$('bar').style.width=right/total*100+'%'};
const learn=(w,tag)=>{const e=el(tag,{textContent:w.w,lang:learns,dir:ldir});e.style.fontFamily=stacks[w.n].w;return e};
const chip=(w,s)=>{const c=$('chip'),off=w.p?'':'plain',box=el('div',{},learn(w,'b'));if(w.r)box.append(el('small',{textContent:w.r,dir:'auto'}));box.append(el('span',{textContent:w.m,dir:'auto'}));c.replaceChildren(...(w.p?[el('img',{src:w.p,alt:''})]:[]),box);c.className='on '+off;const n=++showing;W.wait(s).then(()=>n===showing&&(c.className=off))};
const shout=s=>{const e=$('streak');e.textContent=s;e.className='';void e.offsetWidth;e.className='on'};

const choices=w=>{const pick=[],take=ok=>{for(const v of mix(WORDS))if(pick.length<2&&!pick.includes(v)&&v!==w&&ok(v))pick.push(v)};take(v=>!alike(v,w)&&!pick.some(p=>alike(v,p)));take(v=>!alike(v,w));take(v=>v.m!==w.m);return mix([w,...pick])};
const next=()=>{if(!queue.length)return finish();
  const w=queue.shift(),opts=choices(w),L=W.letter,ears=!practice&&(round===1||pics&&round===2),back=!practice&&round===2&&!pics;
  W.front(back?meanOn(w):wordOn(w));
  const turn=++showing2;
  W.bags.forEach((b,i)=>{b.to=0;let done=false;W.tween(.32,k=>{b.p.scale.x=Math.abs(1-2*k)||.01;if(k>=.5&&!done&&turn===showing2){done=true;const o=opts[i];W.label(b,pics?{img:o.img}:back?wordOn(o):meanOn(o))}});$('bags').children[i].setAttribute('aria-label',back?opts[i].w:opts[i].m);$('bags').children[i].lang=back?learns:lang});
  L.visible=true;L.scale.setScalar(1);L.position.set(0,W.top+1.2,.02);W.env.rotation.set(0,ears&&!muted?Math.PI:0,0);
  cur={w,opts,lane:1,y:W.top+1.2,t:0,ears,back,spin:W.still?0:1};live=true;touch();
  if(!back)W.wait(.45).then(()=>{if(cur&&cur.w===w&&live){say(w);W.ring()}})};
let showing2=0;
const X=i=>(i-1)*W.LX,secs=()=>kids?[14,13,11][round]:PACE[pace];
W.onFrame=dt=>{if(!cur||!live)return;const c=cur,L=W.letter;c.t+=dt;c.spin=Math.max(0,c.spin-dt*1.25);
  const end=W.mouth+.5,far=W.top+1.2-end;c.y-=far/(secs()*(1-Math.min(streak,10)*(kids?0:.018)))*dt*(c.t<.5?2.2:1);
  L.position.x+=(X(c.lane)-L.position.x)*(1-Math.exp(-9*dt));L.position.y=c.y;
  const sway=W.still?0:1;L.rotation.set(Math.sin(c.t*1.3)*.1*sway,Math.sin(c.t*.9)*.16*sway,Math.sin(c.t*1.7)*.07*sway-(X(c.lane)-L.position.x)*.09);
  W.env.rotation.y=(c.ears&&!muted?Math.PI:0)+c.spin*c.spin*Math.PI*2;
  if(streak>=5&&Math.random()<.35)W.streak(L.position);
  W.bags.forEach((b,i)=>b.to=i===c.lane?1:0);if(c.y<=end)send(c.lane)};
// Flies over the bag and down into it
const into=async(i,d)=>{const L=W.letter,a=L.position.clone(),r=L.rotation.clone(),x=X(i),m=W.mouth+1.15;await W.tween(d,k=>{L.position.set(a.x+(x-a.x)*k,a.y+(m-a.y)*k+Math.sin(k*Math.PI)*.35,.02);L.rotation.set(r.x*(1-k),r.y*(1-k),r.z*(1-k));L.scale.setScalar(1-.2*k)});
  await W.tween(.2,k=>{L.position.y=m-1.7*k})};
const send=async i=>{if(!cur||!live)return;live=false;const c=cur,w=c.w,ok=c.opts.indexOf(w);W.bags.forEach((b,j)=>b.to=j===i?1:0);
  await into(i,Math.min(.5,.18+Math.abs(c.y-W.mouth)*.05));
  if(cur!==c)return;
  if(i===ok){W.letter.visible=false;W.bags[i].hop=.5;W.sparkle(i);streak++;bell(LADDER[Math.min(streak,9)-1],0,.13);bell(LADDER[Math.min(streak,9)-1]+7,.09,.07);
    if(practice)W.rocket(.6);else W.win(round,i,right,total);
    right++;hud();if(c.back||c.ears)say(w);chip(w,1.7);if(streak===5||streak%10===0)shout(say1(t.row,{n:streak}));
    await W.wait(c.back||c.ears?1:.55)}
  else{streak=0;const L=W.letter;W.bags[i].shake=1;if(!kids){tone(196,0,.3,.1,'triangle');tone(165,.12,.4,.09,'triangle')}missed.add(w);redo.add(w);
    W.env.rotation.y=0;if(c.back||c.ears)W.front(wordOn(w));
    const a=L.position.clone();W.bags.forEach((b,j)=>b.to=j===ok?1:0);
    await W.tween(.55,k=>{L.position.set(a.x+(X(ok)-a.x)*k*.5,a.y+(W.mouth+3.1-a.y)*k,.02)});if(cur!==c)return;say(w);chip(w,2.6);W.bags[ok].hop=1;
    await W.wait(1);if(cur!==c)return;await into(ok,.5);if(cur!==c)return;L.visible=false;
    queue.splice(Math.min(3,queue.length),0,w);await W.wait(.5)}
  if(cur===c)next()};

const begin=(r,words)=>{wake();hush();party++;practice=!!words;round=r;queue=mix(words||sets[r]);total=queue.length;right=streak=0;redo=new Set();cur=null;live=false;
  if(!practice)W.set(r);W.look(r);W.pose('play');$('card').hidden=true;$('hud').hidden=$('bags').hidden=false;hud();touch();const m=party;W.wait(W.still?.2:1.3).then(()=>m===party&&next())};
const STAR='<path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z"/>';
const button=(s,f,c='go')=>{const b=el('button',{className:c,textContent:s,onclick:()=>{touch();f()}});card.append(b);return b};
const show=()=>{$('card').hidden=false;$('card').scrollTop=0;$('hud').hidden=$('bags').hidden=true;$('chip').className=''};
const finish=async()=>{cur=null;live=false;const m=++party;await W.wait(1);if(m!==party)return;W.pose('show');const good=total-redo.size,n=good>=total*.93?3:good>=total*.7?2:1,last=round===2||practice;
  show();play();const stars=el('div',{className:'stars'});stars.setAttribute('aria-hidden','true');stars.innerHTML=[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=n?'on':''}">${STAR}</svg>`).join('');
  card.replaceChildren(stars,el('h2',{textContent:t['d'+(practice?3:round+1)]}),el('p',{textContent:say1(t.score,{n:good,t:total})}));
  const c=practice?8:[3,5,14][round];(async()=>{await W.wait(.3);for(let i=0;m===party;i++){W.rocket();await W.wait(i<c?.45:round===2?1.5:3.5)}})();
  if(!last){card.append(el('p',{className:'next'},el('b',{textContent:ROUNDS[round+1].name}),ROUNDS[round+1].how));button(t.next,()=>begin(round+1)).focus({preventScroll:true});if(n<3)button(t.again,()=>begin(round),'more');button(t.back,leave,'more')}
  else{const list=practice?[]:[...missed].slice(0,20);if(list.length){card.append(el('p',{textContent:t.listen}));for(const w of list){const b=button('',()=>say(w),'say');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6"/></svg>';b.append(learn(w,'span'),el('small',{textContent:w.m.split(/[,;，；、]/)[0],dir:'auto'}))}
      button(t.practise,()=>begin(2,list));button(t.again,home,'more');button(t.back,leave,'more')}else{button(t.back,leave);button(t.again,home,'more')}}};
const home=()=>{hush();party++;missed=new Set();practice=false;cur=null;live=false;deal();W.letter.visible=false;W.pose('title');W.look(0);W.set(0);show();
  card.replaceChildren(el('h1',{textContent:t.name}),el('p',{textContent:all?t.cardAll:t.card}));
  if(!kids){const f=el('fieldset',{},el('legend',{textContent:t.speed}));for(const v of['slow','mid','fast']){const i=el('input',{type:'radio',name:'pace',value:v,checked:v===pace,onchange:()=>{pace=v}});f.append(el('label',{},i,el('span',{textContent:t[v]})))}card.append(f)}
  card.append(el('p',{className:'next'},el('b',{textContent:ROUNDS[0].name}),ROUNDS[0].how));
  button(t.start,()=>begin(0)).focus({preventScroll:true});button(t.back,leave,'more')};

const pause=()=>{if(W.paused||!$('card').hidden)return;W.paused=true;voice.pause();$('card').hidden=false;card.replaceChildren(el('h2',{textContent:t.rest}),el('p',{textContent:practice?'':ROUNDS[round].how}));
  button(t.go,()=>{W.paused=false;$('card').hidden=true;if(cur&&!cur.back&&live)say(cur.w)}).focus({preventScroll:true});button(t.back,leave,'more')};
$('pause').onclick=pause;$('again').onclick=()=>{touch();if(cur&&!cur.back){say(cur.w);W.ring()}};
$('mute').onclick=()=>{muted=!muted;if(muted)voice.pause();$('mute').setAttribute('aria-pressed',!muted);$('waves').toggleAttribute('hidden',muted);$('cross').toggleAttribute('hidden',!muted)};$('mute').setAttribute('aria-pressed',true);
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
[...$('bags').children].forEach((b,i)=>b.onclick=()=>{touch();if(cur&&live)cur.lane=i;send(i)});
W.onSize=(unit,w)=>{const b=$('bags').style;b.width=Math.min(w,unit*6.95)+'px';b.height=unit*2.75+'px'};
// Drag to steer, tap the letter to hear it again
let down=null;const s=$('stage'),steer=e=>{if(!cur||!live)return;const r=$('bags').getBoundingClientRect();cur.lane=Math.max(0,Math.min(2,Math.floor((e.clientX-r.left)/r.width*3)))};
s.onpointerdown=e=>{touch();down=[e.clientX,e.clientY,false]};s.onpointermove=e=>{if(!down)return;if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>10)down[2]=true;if(down[2])steer(e)};
s.onpointerup=()=>{if(down&&!down[2])$('again').onclick();down=null};s.onpointercancel=()=>down=null;
addEventListener('keydown',e=>{touch();if($('card').hidden===false)return;const k=e.key;if(k==='p'||k==='Escape')return pause();if(!cur||!live)return;
  if(k==='ArrowLeft')cur.lane=Math.max(0,cur.lane-1);else if(k==='ArrowRight')cur.lane=Math.min(2,cur.lane+1);else if(k==='ArrowDown'||k===' '&&document.activeElement===document.body){e.preventDefault();send(cur.lane)}else if('123'.includes(k)){cur.lane=k-1;send(k-1)}});
window.game={get now(){return cur&&live?{w:cur.w.w,right:cur.opts.indexOf(cur.w),opts:cur.opts.map(o=>o.m),ears:cur.ears,back:cur.back}:null},get state(){return{round,right,total,streak,words:WORDS.length,missed:[...missed].map(w=>w.w)}}};   // for tests
// The letters of the words must be there before they are drawn on paper
const load=packs.flatMap(p=>{const own=WORDS.filter(w=>w.n===p.n);return own.length?[document.fonts.load('650 40px '+stacks[p.n].w,own.map(w=>w.w+w.r).join('')),document.fonts.load('700 40px '+stacks[p.n].m,own.map(w=>w.m).join(''))]:[]});
return Promise.race([Promise.allSettled([...load,...WORDS.filter(w=>w.img).map(w=>w.img.decode())]),new Promise(r=>setTimeout(r,4000))]).then(()=>{W.start();home()})};
