/* ===== SYNTH v3: настоящие мелодии из архива + синтез-эффекты =====
   Фоны и нарезки — mp3/opus из открытых коллекций Internet Archive:
   • Известные mp3-хиты: Дискотека Авария, ABBA, Wham!, Bobby Helms,
     Пропаганда, Дэя, Стрелки, шлягеры детства и «В лесу родилась ёлочка»
   Эффекты интерфейса (фанфары, тик) — синтез Web Audio, файлы не нужны.
   Если архив недоступен — автоматический fallback на синтез. */

const AUD_SRC={
 metel:'https://archive.org/download/20191104_20191104_1712/',
 avaria:'https://archive.org/download/20210516_20210516_2025/',
 ngkm:'https://archive.org/download/noviy-god-knam-mchitsya/',
 abba:'https://archive.org/download/abba-happy-new-year_202301/',
 wham:'https://archive.org/download/WhamLastChristmas_0/',
 jbr:'https://archive.org/download/bobby-helms-jingle-bell-rock-1/',
 det100:'https://archive.org/download/100-2016/',
 vlesu:'https://archive.org/download/v_lesu_1/'};
const BGS={
 1:['metel','Замела метелица город мой.mp3'],
 2:['avaria','Дэя - С Новым Годом.mp3'],
 3:['avaria','Стрелки - С новым годом.mp3'],
 4:['avaria','Звезды Музыки Первого - Новый год с новой строчки.mp3']};
const CUTS={
 1:['avaria','Дискотека Авария - Новогодняя.mp3'],
 2:['ngkm','NoviyGodKNamMchitsya.mp3'],
 3:['abba','ABBA_-_Happy_New_Year.mp3'],
 4:['wham','Last_Christmas__Wham.mp3'],
 5:['jbr','Bobby Helms  Jingle Bell Rock (1).mp3'],
 6:['det100','100 лучших шлягеров детства (2016)/047. Расскажи Снегурочка.mp3'],
 7:['det100','100 лучших шлягеров детства (2016)/008. Снежинка.mp3'],
 8:['vlesu','v_lesu_1.mp3']};

const M2F=m=>440*Math.pow(2,(m-69)/12);
const CUT_LEN_MS=19000; /* максимальная длительность нарезки */

/* ---------- резервный синтез (если архив недоступен) ---------- */
const LOOP_NOTES={
 1:{bpm:132,inst:'bell',notes:[64,.5,64,.5,64,1,64,.5,64,.5,64,1,64,.5,67,.5,60,.5,62,.5,64,1.5,0,.5,
  65,.5,65,.5,65,.5,65,.5,65,.5,64,.5,64,.5,64,.25,64,.25,64,.5,62,.5,62,.5,64,.5,62,1,67,1.5,0,.5,
  67,.5,64,.5,62,.5,60,1,67,.5,64,.5,62,.5,60,1,
  69,.5,69,.5,65,.5,64,.5,62,1,71,.5,71,.5,62,.5,62,.5,64,.5,62,.5,60,1.5,0,.5,
  67,.5,64,.5,62,.5,60,1,67,.5,64,.5,62,.5,60,1,
  69,.5,69,.5,65,.5,64,.5,62,1,67,.5,67,.5,62,.5,62,.5,64,.5,62,.5,60,2,0,1]},
 2:{bpm:120,inst:'celesta',notes:[76,1,75,.5,73,.5,76,1,75,.5,73,.5,76,1.5,0,.5,
  68,1,73,.5,76,.5,80,1,76,.5,73,.5,68,1.5,0,.5,
  76,1,75,.5,73,.5,76,1,75,.5,73,.5,80,1.5,0,.5,
  68,.5,73,.5,76,.5,73,.5,80,.5,76,.5,73,.5,68,.5,69,1,68,1,0,2]},
 3:{bpm:96,inst:'bass',notes:[40,.5,0,.25,40,.25,0,.5,40,.5,0,.25,40,.25,0,.5,43,.5,0,.25,43,.25,0,.5,45,.5,47,.5,
  40,.5,0,.25,40,.25,0,.5,40,.5,0,.25,40,.25,0,.5,43,.5,45,.5,47,1,
  52,.5,0,.25,52,.25,0,.5,55,.5,0,.25,55,.25,0,.5,53,.5,52,.5,50,.5,48,.5,0,1]},
 4:{bpm:120,inst:'swing',notes:[62,.75,62,.25,62,.75,62,.25,62,.5,65,.5,67,.5,0,.5,
  62,.75,62,.25,62,.75,62,.25,62,.5,67,.5,69,.5,0,.5,
  62,.75,62,.25,62,.75,62,.25,62,.5,65,.5,67,.5,0,.5,
  70,.5,69,.5,67,.5,65,.5,62,1,0,1]}
};
const CUT_NOTES=[
 {bpm:112,inst:'bell',notes:[0,1,67,.5,67,.5,67,.5,67,.5,67,1,69,.5,67,.5,65,.5,64,.5,62,1.5,0,.5,
  67,.5,67,.5,67,.5,67,.5,67,1,69,.5,67,.5,65,.5,64,.5,62,1.5,0,.5,
  60,.5,60,.5,62,.5,64,.5,65,1,64,.5,62,.5,60,1,64,1,60,1.5,0,1]},
 {bpm:124,inst:'musicbox',notes:[64,.75,64,.25,64,.5,60,.5,62,.5,64,1,64,.75,64,.25,64,.5,60,.5,62,.5,64,1,
  65,.5,64,.5,65,.5,67,.5,69,1,67,.5,65,.5,64,.5,62,.5,60,1.5,0,.5,
  64,.75,64,.25,64,.5,60,.5,62,.5,64,1,65,.5,64,.5,65,.5,67,.5,69,1,71,.5,69,.5,67,.5,65,.5,64,2,0,1]},
 {bpm:150,inst:'musicbox',notes:[64,.5,65,.5,67,.5,67,.5,65,.5,64,.5,62,.5,62,.5,64,.5,65,.5,64,.5,62,.5,60,1,
  64,.5,65,.5,67,.5,67,.5,65,.5,64,.5,69,.5,67,.5,65,.5,64,.5,62,1.5,0,.5,
  64,.5,65,.5,67,.5,69,.5,71,.5,72,1,71,.5,69,.5,67,.5,64,.5,67,1,64,1.5,0,1]},
 {bpm:160,inst:'musicbox',notes:[64,.5,67,.5,72,1,71,.5,72,.5,74,.5,74,.5,72,.5,71,.5,72,1,
  64,.5,67,.5,72,1,71,.5,72,.5,74,.5,76,.5,74,.5,72,.5,71,1.5,0,.5,
  69,.5,67,.5,65,.5,64,.5,65,.5,67,.5,64,.5,62,.5,60,2,0,1]},
 {bpm:170,inst:'musicbox',notes:[64,.25,64,.25,64,.25,64,.25,65,.25,64,.25,62,.5,60,1,
  60,.25,60,.25,60,.25,60,.25,59,.25,59,.25,57,.5,60,1,
  60,.5,64,.5,67,.5,64,.5,60,.5,64,.5,67,.5,69,.5,67,.5,64,.5,62,.5,60,2,0,1]},
 {bpm:88,inst:'bell',notes:[62,1.5,65,.75,69,1.25,71,.75,69,.75,65,1.25,
  67,1.5,64,.75,62,1.25,64,.75,62,.75,60,1.25,62,2,0,1]},
 {bpm:130,inst:'musicbox',notes:[64,.5,64,.5,64,.5,64,.5,65,.5,65,.5,64,.5,62,.5,60,1,
  62,.5,62,.5,62,.5,62,.5,64,.5,64,.5,62,.5,60,.5,62,1,
  64,.5,64,.5,64,.5,64,.5,65,.5,65,.5,64,.5,62,.5,60,2,0,1]},
 {bpm:118,inst:'musicbox',notes:[64,.5,64,.5,67,.5,67,.5,64,.5,64,.5,67,.5,67,.5,
  69,.5,69,.5,72,.5,72,.5,69,.5,69,.5,72,.5,72,.5,
  71,.5,69,.5,67,.5,64,.5,67,.5,64,.5,62,.5,60,.5,64,2,0,1]}
];

/* ---------- синтез-движок (эффекты + резерв) ---------- */
const SYNTH={
 ctx:null,bgG:null,fxG:null,loopTimer:null,curLoop:0,
 init(){
   if(!this.ctx){
     const AC=window.AudioContext||window.webkitAudioContext;
     this.ctx=new AC();
     this.bgG=this.ctx.createGain();this.bgG.gain.value=.4;this.bgG.connect(this.ctx.destination);
     this.fxG=this.ctx.createGain();this.fxG.gain.value=.75;this.fxG.connect(this.ctx.destination);
     this.rev=this.ctx.createConvolver();
     const rate=this.ctx.sampleRate,len=Math.floor(rate*1.2),buf=this.ctx.createBuffer(2,len,rate);
     for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);
       for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.5);}
     this.rev.buffer=buf;this.revG=this.ctx.createGain();this.revG.gain.value=.25;
     this.rev.connect(this.revG);this.revG.connect(this.ctx.destination);
   }
   if(this.ctx.state==='suspended')this.ctx.resume();
   return this.ctx;
 },
 tone(m,t0,d,inst,bus){
   if(!m)return;
   const c=this.ctx,f=M2F(m),out=bus||this.fxG;
   const o=c.createOscillator(),g=c.createGain();
   let type='triangle',glow=.22,att=.02;
   if(inst==='celesta'){type='sine';glow=.3;att=.005;}
   if(inst==='bell'){type='sine';glow=.28;att=.004;}
   if(inst==='musicbox'){type='triangle';glow=.26;att=.005;}
   if(inst==='bass'){type='sawtooth';glow=.3;att=.01;}
   if(inst==='swing'){type='triangle';glow=.24;att=.01;}
   o.type=type;o.frequency.value=f;
   g.gain.setValueAtTime(0,t0);
   g.gain.linearRampToValueAtTime(glow,t0+att);
   g.gain.exponentialRampToValueAtTime(.0008,t0+Math.max(d,.15));
   o.connect(g);g.connect(out);g.connect(this.rev);
   o.start(t0);o.stop(t0+Math.max(d,.15)+.05);
   if(inst==='bell'||inst==='celesta'||inst==='musicbox'){
     const o2=c.createOscillator(),g2=c.createGain();
     o2.type='sine';o2.frequency.value=f*2.01;
     g2.gain.setValueAtTime(glow*.35,t0);g2.gain.exponentialRampToValueAtTime(.0008,t0+Math.max(d,.15));
     o2.connect(g2);g2.connect(out);g2.connect(this.rev);
     o2.start(t0);o2.stop(t0+Math.max(d,.15)+.05);
   }
 },
 playSeq(spec,onEnd,bus){
   const c=this.init();
   const spb=60/spec.bpm;let t=0;
   for(let i=0;i<spec.notes.length;i+=2){
     const m=spec.notes[i],d=spec.notes[i+1]*spb;
     this.tone(m,c.currentTime+t+.02,d*.92,spec.inst,bus);
     t+=d;
   }
   if(onEnd)this.loopTimer=setTimeout(onEnd,t*1000+300);
   return t*1000;
 },
 loop(n){
   this.init();this.stop();
   this.curLoop=n;
   const spec=LOOP_NOTES[n];if(!spec)return;
   const play=()=>this.playSeq(spec,play,this.bgG);
   play();
 },
 resume(){if(!this.curLoop)return;this.loop(this.curLoop);},
 stop(){if(this.loopTimer){clearTimeout(this.loopTimer);this.loopTimer=null;}},
 cut(i){
   const c=this.init(),spec=CUT_NOTES[i-1];
   if(!spec)return;
   this.stop();
   this.bgG.gain.cancelScheduledValues(c.currentTime);
   this.bgG.gain.setTargetAtTime(0,c.currentTime,.08);
   const ms=this.playSeq(spec,null,this.fxG);
   setTimeout(()=>{
     this.bgG.gain.setTargetAtTime(.4,c.currentTime,.15);
     this.loop(this.curLoop);
   },ms+600);
 },
 fx(type){
   const c=this.init(),t=c.currentTime;
   const blip=(m,tt,d,g)=>{const f=M2F(m);
     const o=c.createOscillator(),v=c.createGain();
     o.type='sine';o.frequency.value=f;
     v.gain.setValueAtTime(g||.3,tt);v.gain.exponentialRampToValueAtTime(.001,tt+d);
     o.connect(v);v.connect(this.fxG);v.connect(this.rev);o.start(tt);o.stop(tt+d+.03);};
   if(type==='win'){[72,76,79,84].forEach((m,i)=>blip(m,t+i*.09,.35,.32));}
   else if(type==='big'){[72,76,79,84,88].forEach((m,i)=>blip(m,t+i*.08,.4,.34));
     [84,88,91].forEach(m=>blip(m,t+.45,.6,.22));}
   else if(type==='bad'){[67,63].forEach((m,i)=>blip(m,t+i*.16,.3,.28));}
   else if(type==='tick'){blip(84,t,.08,.15);}
   else if(type==='spin'){for(let i=0;i<8;i++)blip(88+i%4*2,t+i*.07,.05,.1);}
 }
};

/* ---------- реальные файлы: фоны и нарезки ---------- */
let bgA=null,cutA=null,bgHeld=false;
function synURL(p){return AUD_SRC[p[0]]+p[1].split('/').map(encodeURIComponent).join('/');}
function fadeAout(a,back){
  if(!a){back();return;}
  const iv=setInterval(()=>{a.volume=Math.max(0,a.volume-.12);},120);
  setTimeout(()=>{clearInterval(iv);try{a.pause();}catch(e){}back();},1100);
}
function loop(n){
  SYNTH.init();
  SYNTH.stop();
  if(cutA){try{cutA.pause();}catch(e){}cutA=null;}
  const b=BGS[n];
  if(!b){SYNTH.loop(n);return;}
  if(bgA){try{bgA.pause();bgA.currentTime=0;}catch(e){}bgA=null;}
  const a=new Audio(synURL(b));
  a.loop=true;a.volume=.3;
  bgA=a;bgHeld=false;
  const p=a.play();
  if(p&&p.catch)p.catch(()=>{bgA=null;SYNTH.loop(n);});
}
function stop(){
  SYNTH.stop();
  if(cutA){try{cutA.pause();}catch(e){}cutA=null;}
  if(bgA){try{bgA.pause();bgA.currentTime=0;}catch(e){}bgA=null;}
  bgHeld=false;
}
function cut(i){
  SYNTH.init();
  const c=CUTS[i];
  if(!c){SYNTH.cut(i);return;}
  if(cutA){try{cutA.pause();}catch(e){}cutA=null;}
  if(bgA){bgA.pause();bgHeld=true;}
  const a=new Audio(synURL(c));
  cutA=a;
  const back=()=>{
    if(cutA!==a)return;
    cutA=null;
    if(bgA&&bgHeld){const p=bgA.play();if(p&&p.catch)p.catch(()=>{});bgHeld=false;}
  };
  a.onended=back;
  a.onerror=()=>{back();SYNTH.cut(i);};
  setTimeout(()=>{if(cutA===a)fadeAout(a,back);},CUT_LEN_MS);
  const p=a.play();
  if(p&&p.catch)p.catch(()=>{back();SYNTH.cut(i);});
}

