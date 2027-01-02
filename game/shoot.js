// The rules of the word shooter. One rule in all rounds: something is asked, and the one letter that answers it is hit. A word with a mistake comes once more at the end.
// Children catch the letters: nothing is fired, no storm and no crow, pictures instead of meanings, and the right letter flies into the bag.
window.start=o=>{
const{t,lang,dir,kids,all,touch,close,cheer}=o;document.title=kids?t.cname:t.sname;
const G=common(o),{$,card,say1,el,stacks,WORDS,wordOn,meanOn,alike,mix,deal,learn,speak,quiet,say,own,wake,tone,bell,noise,climb,button,stars,shout,paces,again,mute}=G;
const pics=!!kids&&WORDS.every(w=>w.p),what=f=>f.replace(/^.*?[:：]\s*/,'');
const ROUNDS=kids?[{name:t.s1,how:t.k1},{name:t.s2,how:t.c2},{name:t.cr3,how:t.c3}]:[{name:t.s1,how:t.g1},{name:t.s2,how:t.g2},{name:t.s3,how:t.g3}];
// What is asked (word: the learned word is seen and heard, ear: only heard, mean: the meaning), and what stands on the letters
const ASK=kids?['word','ear','mean']:['mean','ear','mean'],ON=m=>m==='mean'?wordOn:pics?w=>({img:w.img}):meanOn;
const PACE={slow:17,mid:12,fast:8};
const looks=kids?[{top:'#2a3a78',mid:'#8a6a9a',low:'#f5b27a',fog:'#6b5a78',sun:'#ffc89a',amb:1.35,stars:.3,moon:0},{top:'#15306a',mid:'#3a68a8',low:'#9fc4dc',fog:'#33507c',sun:'#bcd6ff',amb:1.25,stars:.9,moon:1},{top:'#1c1c5a',mid:'#553a8c',low:'#d080a8',fog:'#40306a',sun:'#f0c0ff',amb:1.25,stars:1,moon:1},{top:'#5f8fd0',mid:'#f0b48a',low:'#ffe2a0',fog:'#c89a80',sun:'#ffd090',amb:1.7,stars:0,moon:0}]
 :[{top:'#0d1a44',mid:'#2b4a86',low:'#8aa0c8',fog:'#2a3d66',sun:'#b4c8ff',amb:1.1,stars:.8,moon:1},{top:'#160f3c',mid:'#4a2a78',low:'#c0709a',fog:'#3a2a5c',sun:'#e6b0ff',amb:1.1,stars:1,moon:1},{top:'#101c28',mid:'#2f4a58',low:'#7f9a98',fog:'#2c414c',sun:'#a8c8d0',amb:.95,stars:0,moon:0},{top:'#5f8fd0',mid:'#f0b48a',low:'#ffe2a0',fog:'#c89a80',sun:'#ffd090',amb:1.7,stars:0,moon:0}];
let W=null,A=null;try{W=makeScene($('stage'),{kids,looks,bags:kids?1:0});A=skyLetters(W,kids)}catch(e){console.error(e)}
if(!A)return G.no3d(close);
const K=W.kit,STAR=new Path2D('M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z');
if(kids)W.bags[1].t.draw((x,w,h)=>{x.fillStyle='#ffd267';x.save();x.translate(w/2-170,h/2-170);x.scale(14.2,14.2);x.fill(STAR);x.restore()});
W.onBoom=()=>noise(.7,520,kids?.1:.2);A.onBolt=()=>W.wait(.5).then(()=>noise(2.2,170,.5));
// A quick little reel of our own, for the moments between the rounds
let reel=0;const TUNE=[[0,[12,16,19,16]],[9,[21,19,16,12]],[5,[17,21,24,21]],[7,[23,21,19,14]],[0,[12,16,19,24]],[5,[21,17,21,24]],[7,[23,19,14,19]],[0,[24,19,12,0]]];
const hush=()=>clearInterval(reel),play=()=>{hush();let b=0;const bar=()=>{if(W.paused||document.hidden)return;const[r,m]=TUNE[b++%8];bell(r-12,0,.07);bell(r,.44,.04);m.forEach((n,i)=>n&&bell(n,i*.22,.05))};bar();reel=setInterval(bar,880)};
const leave=()=>{quiet();hush();W.end();close()};

let round=0,queue=[],total=1,right=0,streak=0,missed=new Set(),redo=new Set(),seen=[],wave=null,pace='slow',practice=false,party=0,pick=-1,sets=null,taught=false;
const mode=()=>practice||wave&&wave.demo&&!kids?'mean':ASK[round];
const hud=()=>{$('round').textContent=practice?t.practise:what(ROUNDS[round].name);$('count').textContent=right+' / '+total;$('bar').style.width=right/total*100+'%'};
const screen=p=>{const q=p.clone().project(K.cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]};
const shown=w=>{const e=el('span',{textContent:w.say.show,dir:'auto'});e.style.fontFamily=stacks[w.n].m;return e};
const pop=(p,w)=>{const[x,y]=screen(p),d=el('div',{className:'pop'},learn(w,'b'),shown(w));$('pops').append(d);d.style.left=Math.max(8,Math.min(innerWidth-d.offsetWidth-8,x-d.offsetWidth/2))+'px';d.style.top=y-20+'px';setTimeout(()=>d.remove(),1500)};
const WAVES='<path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6"/>',icon=(c,d)=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// The question, on top of the sky. how: ask, good (hit) or bad (missed), the last two show the whole answer
const prompt=(w,how)=>{const p=$('prompt'),m=mode(),ask=how==='ask',hide=ask&&m==='ear'&&!G.muted,b=el('b'),box=el('div'),small=s=>el('small',{textContent:s,dir:'auto'}),pic=w.p&&!(ask&&m!=='mean')?w.p:'';
  p.className=(ask?'':how)+(pic||hide?'':' plain');p.replaceChildren();
  if(pic)p.append(el('img',{src:pic,alt:''}));if(hide)p.insertAdjacentHTML('beforeend',icon('ear',WAVES));
  const word=()=>{b.textContent=w.w;b.lang=o.learns;b.dir=o.ldir;b.style.fontFamily=stacks[w.n].w};
  if(hide){b.textContent=t.hear;b.className='longer';box.append(small(kids?t.cask:t.ear),b)}
  else if(ask&&m==='mean'){if(kids)box.append(small(t.cask),pic?'':b);else box.append(small(w.say.more&&!(wave&&wave.demo)?say1(t.also,{x:w.say.more}):t.ask),b);b.textContent=w.say.show;b.style.fontFamily=stacks[w.n].m}
  else{word();if(ask)box.append(small(kids?t.cask:t.ear));box.append(b);if(w.r)box.append(small(w.r));if(!ask)box.append(small(w.m))}
  if(!hide){const n=[...b.textContent].reduce((a,c)=>a+(/[\u3000-\u9fff\uac00-\ud7a3]/.test(c)?2:1),0);b.className=n>34?'longer':n>15?'long':''}
  p.append(box);if(ask&&!hide&&(m!=='mean'||w.say.f))p.insertAdjacentHTML('beforeend',icon('spk',WAVES));
  if(how==='bad'){p.classList.remove('bad');void p.offsetWidth;p.classList.add('bad')}};
// The question aloud: the meaning in the reader's language where there is a recording, or the learned word
const ask=w=>mode()==='mean'?w.say.f?speak(own(w)):bell(19,0,.08):say(w);
const answer=w=>{const m=mode();return m==='mean'?say(w):m==='ear'&&!kids?speak(w.s,own(w)):say(w)};

// The example before the first round: two letters that wait, and a hand. Nothing counts yet.
const fill=(l,v)=>{A.text(l,ON(mode())(v));l.g.visible=true;l.g.scale.setScalar(1);l.gl.material.opacity=0};
const example=()=>{const short=mix(WORDS).sort((a,b)=>(a.p?0:20)+a.w.length-(b.p?0:20)-b.w.length),w=short[0],v=short.find(v=>!alike(v,w))||short[1],me={w,live:true,demo:true,items:[]};wave=me;pick=-1;
  [v,w].forEach((v,i)=>{const l=A.letters[i],x=i?1.5:-1.5;fill(l,v);l.g.position.set(x,W.top+1,0);me.items.push({l,v,x,t:i*2,on:true,good:v===w})});
  $('prompt').hidden=false;prompt(w,'ask');W.wait(.6).then(()=>wave===me&&me.live&&ask(w));$('round').textContent=t.try;$('count').textContent=''};
const hand=()=>{const h=$('hand'),it=wave&&wave.demo&&wave.live&&wave.items.find(i=>i.good);if(!it||it.l.g.position.y>W.top*.62||!$('card').hidden){h.setAttribute('hidden','');return}h.removeAttribute('hidden');const[x,y]=screen(it.l.g.position);h.style.transform=`translate(${x-14}px,${y+14+(W.still?0:Math.abs(Math.sin(K.time*3.2))*16)}px)`};
const others=(w,n)=>{const out=[w],take=ok=>{for(const v of mix(WORDS))if(out.length<n&&!out.includes(v)&&ok(v))out.push(v)};take(v=>!out.some(a=>alike(a,v)));if(out.length<2)take(v=>!alike(v,w));if(out.length<2)take(v=>v.m!==w.m);return out};
const next=()=>{touch();if(!taught)return example();if(!queue.length)return finish();
  const w=queue.shift(),n=practice?3:kids?[right<2?2:3,3,right<4?3:4][round]:[right<3?2:3,right<7?3:4,right<6?4:5][round],hit=others(w,n),size=kids?2.3:2.05;
  for(const q of[w,...queue.slice(0,3)])if(mode()!=='word')own(q);
  const wide=K.Vh*K.cam.aspect,cols=Math.max(3,Math.min(5,Math.floor(wide/2.7))),full=kids?2.45:2.25,gap=Math.min(2.9,(wide-full)/(cols-1)),m=hit.length,used=Math.min(cols,m),off=mix([.2,.55,1.1,.3,.8]),slots=mix(hit.map((_,i)=>i)),me={w,live:true,items:[]};wave=me;pick=-1;if(used%2)off[(used-1)/2]=0;   // the middle one hangs lowest: the question is above it
  // A phone is too narrow for three side by side: two at the edges and the odd one between them, a little lower or higher, so that no letter lies over another
  const H=kids?1.95:1.5,narrow=m>2&&gap<(kids?2.25:2.4)&&[[[-1,H],[1,H],[0,0]],[[-1,0],[1,.2],[-1,size],[1,size+.2]],[[-1,0],[1,0],[0,H],[-1,2*H],[1,2*H]]][m-3],small=narrow?Math.min(1,2*gap/2.2):1;
  mix(hit).forEach((v,i)=>{const l=A.letters[i],s=slots[i],c=s%used,x=narrow?narrow[s][0]*gap:(c-(used-1)/2)*gap;fill(l,v);l.g.scale.setScalar(small);l.g.position.set(x,W.top+1+(narrow?narrow[s][1]:off[c]*.9+Math.floor(s/used)*size),0);me.items.push({l,v,x,t:Math.random()*6,on:true,good:v===w})});
  for(let i=m;i<5;i++)A.letters[i].g.visible=false;
  $('prompt').hidden=false;prompt(w,'ask');W.wait(.35).then(()=>wave===me&&me.live&&ask(w))};
const LAND=kids?2.6:.75;
W.onFrame=dt=>{A.frame(dt);hand();if(!wave)return;const me=wave,ys=me.items.filter(i=>i.on).map(i=>i.l.g.position.y);
  // They fly in quickly until all of them are below the question; only then does their time run
  if(!me.sky){const q=$('prompt').getBoundingClientRect();me.sky=W.top-(Math.max(q.bottom,$('hud').getBoundingClientRect().bottom)+6)*K.Vh/innerHeight-(kids?1.05:.85)}
  const low=Math.min(...ys),inn=!me.in&&Math.max(...ys)>me.sky&&low>LAND+1.4;if(!inn&&!me.in)me.in=low;
  const v=(inn?9:(me.in-LAND)/(kids?[22,21,20][round]:PACE[pace]*(round===2&&!practice?.86:1)))*dt;
  for(const it of me.items){const p=it.l.g.position;if(!it.on)continue;it.t+=dt;if(me.live&&!(me.demo&&p.y<=W.top*.58))p.y-=me.demo?dt*5:v;
    it.l.g.rotation.set(Math.sin(it.t*1.2)*.1,Math.sin(it.t*.8)*.2,Math.sin(it.t*1.5)*.06);p.x=it.x+(W.still?0:Math.sin(it.t*.9)*.1);it.l.gl.material.opacity=me.items[pick]===it?.8:0;
    if(me.live&&p.y<=LAND){if(it.good){late(me,it);break}it.on=false;const g=it.l.g,y=p.y;W.tween(.5,k=>{g.position.y=y-k*1.2;g.scale.setScalar(1-k*.99)}).then(()=>g.visible=false)}}
  if(streak>=5&&Math.random()<.3)K.spark((Math.random()-.5)*1.2,-.6,.8,0,2,0,K.HUES[Math.floor(Math.random()*5)],.6,.2)};
const clear=(me,keep)=>{for(const it of me.items)if(it.on&&it!==keep){it.on=false;const g=it.l.g,a=g.position.clone(),s=a.x<0?-1:1;W.tween(.6,k=>{g.position.set(a.x+s*k*9,a.y+k*3,a.z);g.rotation.z=-s*k}).then(()=>g.visible=false)}};
const note=w=>{streak=0;missed.add(w);if(!redo.has(w)){redo.add(w);return true}};
// Nobody hit it in time: show it, say it, and bring it back
const late=async(me,it)=>{me.live=false;note(me.w);if(!kids)tone(196,0,.35,.11,'triangle',150);clear(me,it);prompt(me.w,'bad');it.l.gl.material.opacity=1;answer(me.w);queue.splice(Math.min(3,queue.length),0,me.w);
  const g=it.l.g,y=g.position.y;await W.tween(.5,k=>g.position.y=y+k*2.6);await W.wait(1.3);if(wave!==me)return;it.on=false;K.burst(g.position,K.gold,16,2);g.visible=false;await W.wait(.3);if(wave===me)next()};
const shoot=async it=>{const me=wave;if(!me||!me.live||!it||!it.on||it.shot)return;touch();it.shot=true;if(it.good)me.live=false;const g=it.l.g;if(pick>=0&&me.items[pick]===it)pick=-1;
  if(!kids){noise(.18,1600,.16);tone(420,0,.16,.06,'square',1100);await A.fire(g.position,false,streak>=5);if(wave!==me||!it.on)return}
  if(it.good)return hit(me,it);
  // the wrong one: it only shows what it means and flies off; the right one is still there
  if(!kids)tone(196,0,.3,.1,'triangle',160);pop(g.position,it.v);if(kids)W.wait(.9).then(()=>wave===me&&me.live&&ask(me.w));else say(it.v);
  if(me.demo){const x=it.x;await W.tween(.5,k=>it.x=x+Math.sin(k*18)*.25*(1-k));it.shot=false;return}
  it.on=false;const a=g.position.clone(),s=a.x<0?-1:1;if(note(me.w)){total++;queue.push(me.w);hud()}
  $('prompt').classList.remove('bad');void $('prompt').offsetWidth;$('prompt').classList.add('bad');
  W.tween(.7,k=>{g.position.set(a.x+s*k*8,a.y+Math.sin(k*3)*1.5,a.z-k);g.rotation.z=-s*k*2}).then(()=>g.visible=false)};
const hit=async(me,it)=>{const g=it.l.g,p=g.position.clone();it.on=false;clear(me);prompt(me.w,'good');answer(me.w);
  if(kids){K.burst(p,K.gold,24,3,.34);const b=W.bags[1],m=W.mouth+1.2;b.to=1;W.tween(.55,k=>{g.position.set(p.x*(1-k),p.y+(m-p.y)*k+Math.sin(k*Math.PI)*.8,.02);g.rotation.z=Math.sin(k*Math.PI)*.4*(p.x<0?-1:1);g.scale.setScalar(1-.25*k)}).then(()=>W.tween(.2,k=>g.position.y=m-1.8*k)).then(()=>{g.visible=false;g.scale.setScalar(1);b.hop=.6;b.to=0;W.sparkle(1)})}
  else{g.visible=false;noise(.6,900,.28);A.explode(p);K.burst(p,K.HUES[2],24,5,.4);pop(p,it.v)}
  if(me.demo){bell(19,.1);bell(24,.25);shout(t.yes);taught=true;await W.wait(1.7);if(wave===me){hud();next()}return}
  streak++;climb(streak);const k=right++;hud();if(streak===5||streak%10===0)shout(say1(t.row,{n:streak}));await W.wait(.25);if(wave!==me)return;
  if(practice)W.rocket(.6);else if(kids||round<2)W.win(round,kids?1:p,k,total);
  else{const c=A.crowPos();noise(.3,700,.3);A.fire(c,true,true).then(()=>{A.hit();K.burst(c,K.HUES[k%5],40,9,.7);noise(.9,420,.4);tone(520,.05,.35,.05,'sawtooth',240);W.flash(.5)})}
  await W.wait(mode()==='ear'&&!kids?2:1.35);if(wave===me)next()};

const wipe=()=>{wave=null;for(const l of A.letters)l.g.visible=false;$('prompt').hidden=true;$('pops').textContent=''};
const begin=(r,words)=>{wake();hush();party++;practice=!!words;round=r;queue=mix(words||sets[r]);seen=[...queue];total=queue.length;right=streak=0;redo=new Set();wipe();touch();const storm=r===2&&!kids&&!practice,m=party;
  for(const w of queue.slice(0,4))if(mode()!=='word')own(w);
  if(!practice)W.set(r);W.look(r);A.storm(storm);A.crow(storm);W.pose('play');$('card').hidden=true;$('hud').hidden=false;hud();W.wait(W.still?.2:storm?2.2:1.3).then(()=>m===party&&next());if(storm)W.wait(.9).then(()=>{tone(620,0,.35,.07,'sawtooth',300);tone(600,.45,.4,.07,'sawtooth',280)})};
const show=()=>{$('card').hidden=false;$('card').scrollTop=0;$('hud').hidden=$('prompt').hidden=true};
const finish=async()=>{const over=++party,boss=round===2&&!practice;wipe();await W.wait(.6);if(party!==over)return;if(boss){if(!kids){A.leave();tone(560,0,.6,.07,'sawtooth',180);await W.wait(1.2);if(party!==over)return}W.look(3);A.storm(false)}
  W.pose('show');const n=seen.length,good=n-redo.size,s=good>=n*.93?3:good>=n*.7?2:1;show();play();
  const done=practice?t.e2:[t.d1,t.e2,kids?t.ce3:t.e3][round];card.replaceChildren(stars(s),el('h2',{textContent:cheer?cheer[good>=n?0:good>=n*.7?1:2]:done}),el('p',{textContent:say1(t.score,{n:good,t:n})}),...(cheer?[el('p',{textContent:done})]:[]));
  const c=practice?8:[3,5,14][round];(async()=>{for(let i=0;over===party;i++){W.rocket();await W.wait(i<c?.45:round===2?1.5:3.5)}})();
  if(round<2&&!practice){card.append(el('p',{className:'next'},el('b',{textContent:ROUNDS[round+1].name}),ROUNDS[round+1].how));button(t.next,()=>begin(round+1)).focus({preventScroll:true});if(s<3)button(t.again,()=>begin(round),'more');button(t.back,leave,'more')}
  else{const list=practice?[]:[...missed].slice(0,20);if(list.length){again(list);button(t.practise,()=>begin(0,list));button(t.again,home,'more');button(t.back,leave,'more')}else{button(t.back,leave);button(t.again,home,'more')}}};
const home=()=>{hush();party++;missed=new Set();practice=false;sets=deal();wipe();W.pose('title');W.look(0);W.set(0);A.storm(false);A.crow(false);show();
  card.replaceChildren(el('h1',{textContent:document.title}),el('p',{textContent:all?t.cardAll:kids?t.ccard:t.scard}));if(!kids)paces(pace,v=>{pace=v});
  card.append(el('p',{className:'next'},el('b',{textContent:ROUNDS[0].name}),ROUNDS[0].how));button(t.start,()=>begin(0)).focus({preventScroll:true});button(t.back,leave,'more')};

const pause=()=>{if(W.paused||!$('card').hidden)return;W.paused=true;quiet();$('card').hidden=false;card.replaceChildren(el('h2',{textContent:t.rest}),el('p',{textContent:practice?'':ROUNDS[round].how}));
  button(t.go,()=>{W.paused=false;$('card').hidden=true;repeat()}).focus({preventScroll:true});button(t.back,leave,'more')};
const repeat=()=>{touch();if(wave&&wave.live)ask(wave.w)};   // tap the question to hear it again
$('pause').onclick=pause;$('prompt').onclick=repeat;$('prompt').setAttribute('aria-live','polite');mute(()=>wave&&wave.live&&prompt(wave.w,'ask'));
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
$('stage').onpointerdown=e=>{touch();if(!wave||!wave.live)return;const u=innerHeight/K.Vh;let best=null,d=1;for(const it of wave.items){if(!it.on||it.shot)continue;const[x,y]=screen(it.l.g.position),q=Math.max(Math.abs(e.clientX-x)/(u*1.25),Math.abs(e.clientY-y)/(u*(kids?1.15:.95)));if(q<d){d=q;best=it}}if(best)shoot(best)};
addEventListener('keydown',e=>{touch();if($('card').hidden===false)return;const k=e.key;if(k==='p'||k==='Escape')return pause();if(!wave||!wave.live)return;
  if(k==='ArrowLeft'||k==='ArrowRight'){const s=wave.items.map((it,i)=>[it,i]).filter(([it])=>it.on&&!it.shot).sort((a,b)=>a[0].x-b[0].x||a[0].y-b[0].y);if(!s.length)return;const j=s.findIndex(([,i])=>i===pick);pick=s[j<0?0:(j+(k==='ArrowLeft'?-1:1)+s.length)%s.length][1]}
  else if((k===' '||k==='Enter'||k==='ArrowUp')&&pick>=0&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();shoot(wave.items[pick])}
  else if(k==='r')repeat()});
window.game={get now(){return wave&&wave.live?{w:wave.w.w,ask:wave.w.say.show,voice:!!wave.w.say.f,mode:mode(),demo:!!wave.demo,items:wave.items.map(i=>({w:i.v.w,m:i.v.m,on:i.on&&!i.shot,good:i.good,at:screen(i.l.g.position),size:[kids?1.95:2.06,kids?1.75:1.28].map(a=>a*i.l.g.scale.x*innerHeight/K.Vh)}))}:null},get state(){return{round,right,total,streak,words:WORDS.length,missed:[...missed].map(w=>w.w)}}};   // for tests
return G.ready().then(()=>{W.start();home()})};
