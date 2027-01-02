// The rules of the falling words. A word that went into the wrong bag comes back three letters later, until it is right.
window.start=o=>{
const{t,lang,learns,kids,all,touch,close,speed,cheer}=o;document.title=t.name;
const G=common(o),{$,card,say1,el,WORDS,wordOn,meanOn,alike,mix,deal,learn,quiet,say,wake,tone,bell,noise,climb,button,stars,shout,paces,again,mute}=G;
$('again').setAttribute('aria-label',t.hear);
const pics=!!kids&&WORDS.every(w=>w.p);
const ROUNDS=[0,1,2].map(i=>({name:t['r'+(i+1)],how:t[(kids?'k':'h')+(i+1)]}));
const PACE={slow:12,mid:8.5,fast:5.5};
let W=null;try{W=makeScene($('stage'),{kids})}catch(e){console.error(e)}
if(!W)return G.no3d(close);
let waltz=0;const hush=()=>clearInterval(waltz),leave=()=>{quiet();hush();W.end();close()};
W.onBoom=()=>noise(.7,520,kids?.12:.22,4);
// A little waltz of our own, for the moments between the rounds
const TUNE=[[0,7,[16,,14]],[9,16,[12,,16]],[5,12,[21,,19]],[7,14,[19,17,14]],[0,7,[16,,19]],[9,16,[24,,21]],[5,14,[19,17,14]],[0,7,[12,,,]]];
const play=()=>{hush();let b=0;const bar=()=>{if(W.paused||document.hidden)return;const[r,c,m]=TUNE[b++%8];bell(r-12,0,.07);bell(c,.36,.03);bell(c+4-(r===9?1:0),.72,.03);m.forEach((n,i)=>n&&bell(n+12,i*.36,.06))};bar();waltz=setInterval(bar,1080)};

let round=0,queue=[],total=1,right=0,streak=0,missed=new Set(),redo=new Set(),cur=null,pace=speed in PACE?speed:'slow',live=false,practice=false,showing=0,party=0,sets=null;
const hud=()=>{$('round').textContent=practice?t.practise:ROUNDS[round].name.replace(/^.*?[:：]\s*/,'').replace(/^第.关 /,'');$('count').textContent=right+' / '+total;$('bar').style.width=right/total*100+'%'};
const chip=(w,s)=>{const c=$('chip'),off=w.p?'':'plain',box=el('div',{},learn(w,'b'));if(w.r)box.append(el('small',{textContent:w.r,dir:'auto'}));box.append(el('span',{textContent:w.m,dir:'auto'}));c.replaceChildren(...(w.p?[el('img',{src:w.p,alt:''})]:[]),box);c.className='on '+off;const n=++showing;W.wait(s).then(()=>n===showing&&(c.className=off))};

const choices=w=>{const pick=[],take=ok=>{for(const v of mix(WORDS))if(pick.length<2&&!pick.includes(v)&&v!==w&&ok(v))pick.push(v)};take(v=>!alike(v,w)&&!pick.some(p=>alike(v,p)));take(v=>!alike(v,w));take(v=>v.m!==w.m);return mix([w,...pick])};
const next=()=>{if(!queue.length)return finish();
  const w=queue.shift(),opts=choices(w),L=W.letter,ears=!practice&&(round===1||pics&&round===2),back=!practice&&round===2&&!pics;
  W.front(back?meanOn(w):wordOn(w));
  const turn=++showing2;
  W.bags.forEach((b,i)=>{b.to=0;let done=false;W.tween(.32,k=>{b.p.scale.x=Math.abs(1-2*k)||.01;if(k>=.5&&!done&&turn===showing2){done=true;const o=opts[i];W.label(b,pics?{img:o.img}:back?wordOn(o):meanOn(o))}});$('bags').children[i].setAttribute('aria-label',back?opts[i].w:opts[i].m);$('bags').children[i].lang=back?learns:lang});
  L.visible=true;L.scale.setScalar(1);L.position.set(0,W.top+1.2,.02);W.env.rotation.set(0,ears&&!G.muted?Math.PI:0,0);
  cur={w,opts,lane:1,y:W.top+1.2,t:0,ears,back,spin:W.still?0:1};live=true;touch();
  if(!back)W.wait(.45).then(()=>{if(cur&&cur.w===w&&live){say(w);W.ring()}})};
let showing2=0;
const X=i=>(i-1)*W.LX,secs=()=>kids?[14,13,11][round]:PACE[pace];
W.onFrame=dt=>{if(!cur||!live)return;const c=cur,L=W.letter;c.t+=dt;c.spin=Math.max(0,c.spin-dt*1.25);
  const end=W.mouth+.5,sky=Math.max(end+2,W.top-.85-($('hud').getBoundingClientRect().bottom+4)*W.kit.Vh/innerHeight);   // the letter drops in quickly until all of it is below the top bar; only then does its time run
  c.y=c.y>sky?Math.max(sky,c.y-dt*9):c.y-(sky-end)/(secs()*(1-Math.min(streak,10)*(kids?0:.018)))*dt;
  L.position.x+=(X(c.lane)-L.position.x)*(1-Math.exp(-9*dt));L.position.y=c.y;
  const sway=W.still?0:1;L.rotation.set(Math.sin(c.t*1.3)*.1*sway,Math.sin(c.t*.9)*.16*sway,Math.sin(c.t*1.7)*.07*sway-(X(c.lane)-L.position.x)*.09);
  W.env.rotation.y=(c.ears&&!G.muted?Math.PI:0)+c.spin*c.spin*Math.PI*2;
  if(streak>=5&&Math.random()<.35)W.streak(L.position);
  W.bags.forEach((b,i)=>b.to=i===c.lane?1:0);if(c.y<=end)send(c.lane)};
// Flies over the bag and down into it
const into=async(i,d)=>{const L=W.letter,a=L.position.clone(),r=L.rotation.clone(),x=X(i),m=W.mouth+1.15;await W.tween(d,k=>{L.position.set(a.x+(x-a.x)*k,a.y+(m-a.y)*k+Math.sin(k*Math.PI)*.35,.02);L.rotation.set(r.x*(1-k),r.y*(1-k),r.z*(1-k));L.scale.setScalar(1-.2*k)});
  await W.tween(.2,k=>{L.position.y=m-1.7*k})};
const send=async i=>{if(!cur||!live)return;live=false;const c=cur,w=c.w,ok=c.opts.indexOf(w);W.bags.forEach((b,j)=>b.to=j===i?1:0);
  await into(i,Math.min(.5,.18+Math.abs(c.y-W.mouth)*.05));
  if(cur!==c)return;
  if(i===ok){W.letter.visible=false;W.bags[i].hop=.5;W.sparkle(i);streak++;climb(streak);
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
const show=()=>{$('card').hidden=false;$('card').scrollTop=0;$('hud').hidden=$('bags').hidden=true;$('chip').className=''};
const finish=async()=>{cur=null;live=false;const m=++party;await W.wait(1);if(m!==party)return;W.pose('show');const good=total-redo.size,n=good>=total*.93?3:good>=total*.7?2:1,last=round===2||practice;
  show();play();const done=t['d'+(practice?3:round+1)];card.replaceChildren(stars(n),el('h2',{textContent:cheer?cheer[good>=total?0:good>=total*.7?1:2]:done}),el('p',{textContent:say1(t.score,{n:good,t:total})}),...(cheer?[el('p',{textContent:done})]:[]));
  const c=practice?8:[3,5,14][round];(async()=>{await W.wait(.3);for(let i=0;m===party;i++){W.rocket();await W.wait(i<c?.45:round===2?1.5:3.5)}})();
  if(!last){card.append(el('p',{className:'next'},el('b',{textContent:ROUNDS[round+1].name}),ROUNDS[round+1].how));button(t.next,()=>begin(round+1)).focus({preventScroll:true});if(n<3)button(t.again,()=>begin(round),'more');button(t.back,leave,'more')}
  else{const list=practice?[]:[...missed].slice(0,20);if(list.length){again(list);button(t.practise,()=>begin(2,list));button(t.again,home,'more');button(t.back,leave,'more')}else{button(t.back,leave);button(t.again,home,'more')}}};
const home=()=>{hush();party++;missed=new Set();practice=false;cur=null;live=false;sets=deal();W.letter.visible=false;W.pose('title');W.look(0);W.set(0);show();
  card.replaceChildren(el('h1',{textContent:t.name}),el('p',{textContent:all?t.cardAll:t.card}));
  if(!kids)paces(pace,v=>{pace=v});
  card.append(el('p',{className:'next'},el('b',{textContent:ROUNDS[0].name}),ROUNDS[0].how));
  button(t.start,()=>begin(0)).focus({preventScroll:true});button(t.back,leave,'more')};

const pause=()=>{if(W.paused||!$('card').hidden)return;W.paused=true;quiet();$('card').hidden=false;card.replaceChildren(el('h2',{textContent:t.rest}),el('p',{textContent:practice?'':ROUNDS[round].how}));
  button(t.go,()=>{W.paused=false;$('card').hidden=true;if(cur&&!cur.back&&live)say(cur.w)}).focus({preventScroll:true});button(t.back,leave,'more')};
$('pause').onclick=pause;$('again').onclick=()=>{touch();if(cur&&!cur.back){say(cur.w);W.ring()}};
mute();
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
return G.ready().then(()=>{W.start();home()})};
