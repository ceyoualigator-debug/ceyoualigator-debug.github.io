// What both games share: the words and their letters, the sounds, the buttons. open.js calls start() with the words, the texts and the fonts; play.js and shoot.js have the rules.
window.common=({t,lang,dir,learns,ldir,kids,all,packs,font,wfont,touch,says})=>{
if(!window.THREE||!window.makeScene)throw Error('a file of the game is missing');   // open.js then offers another try
const $=i=>document.getElementById(i),card=$('card').firstElementChild,say1=(s,o)=>s.replace(/\{(\w)\}/g,(_,k)=>o[k]);
document.documentElement.lang=lang;document.documentElement.dir=dir;document.body.classList.toggle('kids',!!kids);
$('pause').setAttribute('aria-label',t.rest);$('mute').setAttribute('aria-label',t.sound);
const el=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(o))k in e?e[k]=v:e.setAttribute(k,v);e.append(...kids);return e};
// Each chapter brings its own letters, cut to what it needs: the fonts of chapter 3 are called "c3 Name"
const stacks={};let css='';
for(const p of packs){const own=new Set();for(const f of p.faces){const m=f.match(/font-family:\s*(["']?)([^;"'}]+)\1/);if(!m)continue;own.add(m[2].trim());css+=f.replace(m[0],`font-family:"c${p.n} ${m[2].trim()}"`)+'\n'}
  const named=s=>s.split(',').map(x=>x.trim()).map(x=>{const b=x.replace(/["']/g,'');return own.has(b)?`"c${p.n} ${b}"`:x}).join(',');stacks[p.n]={m:named(font),w:named(wfont)}}
document.head.append(el('style',{textContent:css}));
const split=m=>m.toLowerCase().split(/[,;，；、،؛\/()（）]/).map(s=>s.trim()).filter(Boolean);
const WORDS=[];for(const p of packs)for(const w of p.words)if(!WORDS.some(v=>v.w===w.w))WORDS.push({...w,n:p.n,parts:split(w.m),near:new Set(w.near)});
WORDS.forEach((w,i)=>{w.i=i;if(w.p){w.img=new Image();w.img.src=w.p}});
const wordOn=w=>({text:w.w,lang:learns,dir:ldir,font:stacks[w.n].w,weight:650,small:w.r?{text:w.r,lang:learns,dir:'ltr',font:stacks[w.n].w}:null});
const meanOn=w=>({text:w.m,lang,dir,font:stacks[w.n].m,weight:700,cut:true});
const alike=(a,b)=>a===b||a.near.has(b.k)||b.near.has(a.k)||a.parts.some(p=>b.parts.includes(p));   // too close in meaning to stand side by side
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const deal=()=>{const a=mix(WORDS),n=Math.ceil(a.length/3);return all&&a.length>24?[0,1,2].map(i=>a.slice(i*n,i*n+n)):[a,a,a]};   // the full game spreads the words of the book over its three rounds
const learn=(w,tag)=>{const e=el(tag,{textContent:w.w,lang:learns,dir:ldir});e.style.fontFamily=stacks[w.n].w;return e};

// Sound: the recordings of the book, those of the reader's own language (game/say), and small bells made here
const voice=new Audio();let muted=false,AC=null,out=null,turn=0;
// One voice at a time: several recordings wait for each other. A recording may still be on its way; after a second and a half the game goes on without it
const speak=async(...list)=>{const me=++turn;voice.pause();if(muted)return;
  for(const s of list){const src=await Promise.race([s,new Promise(r=>setTimeout(r,1500))]);if(me!==turn||muted)return;if(!src)continue;
    const over=new Promise(r=>{voice.onended=voice.onerror=r;setTimeout(r,6000)});voice.src=src;try{await voice.play()}catch{continue}if(list.length>1){await over;await new Promise(r=>setTimeout(r,120))}if(me!==turn)return}};
const quiet=()=>{turn++;try{voice.pause()}catch{}};
const say=w=>speak(w.s);
const got=new Map(),own=w=>{const f=w.say&&w.say.f;if(!f)return null;if(!got.has(f))got.set(f,fetch(says+f+'.mp3').then(r=>r.ok?r.blob():null).then(b=>b&&URL.createObjectURL(b)).catch(()=>{got.delete(f);return null}));return got.get(f)};   // the meaning, spoken in the reader's language
// An iPhone lets a page speak only if its sound began inside a touch: a moment of silence, once, when the reader presses Start
let blessed=false;const bless=()=>{if(blessed)return;blessed=true;const n=400,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt());t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);voice.src='data:audio/wav;base64,'+btoa(String.fromCharCode(...b));voice.play().catch(()=>{})};
const wake=()=>{bless();try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.connect(AC.destination)}AC.resume()}catch{}};
const tone=(f,at=0,d=.5,v=.12,type='sine',to=f)=>{if(!AC||muted)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)};
const bell=(n,at,v=.1)=>{const f=261.63*2**(n/12);tone(f,at,.7,v);tone(f*2,at,.4,v*.35);tone(f*3,at,.2,v*.12)};
const noise=(d,cut,v,p=3)=>{if(!AC||muted)return;const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n)**p;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cut;g.gain.value=v;s.connect(f).connect(g).connect(out);s.start()};
const climb=n=>{const k=[12,14,16,19,21,24,26,28,31][Math.min(n,9)-1];bell(k,0,.13);bell(k+7,.09,.07)};   // higher with every letter in a row

const button=(s,f,c='go')=>{const b=el('button',{className:c,textContent:s,onclick:()=>{touch();f()}});card.append(b);return b};
const stars=n=>{const s=el('div',{className:'stars'});s.setAttribute('aria-hidden','true');s.innerHTML=[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=n?'on':''}"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z"/></svg>`).join('');return s};
const shout=s=>{const e=$('streak');e.textContent=s;e.className='';void e.offsetWidth;e.className='on'};
const paces=(pace,set)=>{const f=el('fieldset',{},el('legend',{textContent:t.speed}));for(const v of['slow','mid','fast']){const i=el('input',{type:'radio',name:'pace',value:v,checked:v===pace,onchange:()=>set(v)});f.append(el('label',{},i,el('span',{textContent:t[v]})))}card.append(f)};
const again=list=>{card.append(el('p',{textContent:t.listen}));for(const w of list){const b=button('',()=>say(w),'say');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6"/></svg>';b.append(learn(w,'span'),el('small',{textContent:w.m.split(/[,;，；、،؛]/)[0],dir:'auto'}))}};   // the words to hear once more
const no3d=close=>card.replaceChildren(el('h1',{textContent:document.title}),el('p',{textContent:t.no3d}),el('button',{className:'go',textContent:t.back,onclick:close}));
const mute=then=>{$('mute').onclick=()=>{muted=!muted;if(muted)quiet();$('mute').setAttribute('aria-pressed',!muted);$('waves').toggleAttribute('hidden',muted);$('cross').toggleAttribute('hidden',!muted);then&&then()};$('mute').setAttribute('aria-pressed',true)};
// The letters of the words must be there before they are drawn on paper
const ready=()=>{const load=packs.flatMap(p=>{const own=WORDS.filter(w=>w.n===p.n);return own.length?[document.fonts.load('650 40px '+stacks[p.n].w,own.map(w=>w.w+w.r).join('')),document.fonts.load('700 40px '+stacks[p.n].m,own.map(w=>w.m).join(''))]:[]});
  return Promise.race([Promise.allSettled([...load,...WORDS.filter(w=>w.img).map(w=>w.img.decode())]),new Promise(r=>setTimeout(r,4000))])};
return{$,card,say1,el,stacks,WORDS,wordOn,meanOn,alike,mix,deal,learn,speak,quiet,say,own,wake,tone,bell,noise,climb,button,stars,shout,paces,again,no3d,mute,ready,get muted(){return muted}}};
