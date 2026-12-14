/* ===== состояние ===== */
const LS='sssr1_game_v1';
let S={teams:[],done:{},badges:{},scores:{},setup:false};
try{const r=localStorage.getItem(LS); if(r)S=Object.assign(S,JSON.parse(r));}catch(e){}
function save(){try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){}}
function T(){return S.teams||[]}
function scr(id){return S.scores&&S.scores[id]!=null?S.scores[id]:0}

/* ===== аудио: реальный синтез (SYNTH из synth.js) ===== */
function playTrack(n,loop=true){SYNTH.loop(n);}
function stopTrack(){SYNTH.stop();}
function playCut(i){SYNTH.cut(i);}

/* ===== таймер ===== */
let TIM=null;
function timer(sec,box){
  clearInterval(TIM);
  let left=sec;
  const digits=box.querySelector('.timer-digits'),bar=box.querySelector('.bar>div');
  function upd(){
    const m=Math.floor(left/60),s=left%60;
    digits.textContent=m+':'+String(s).padStart(2,'0');
    digits.classList.toggle('warn',left<=10);
    bar.style.width=(left/sec*100)+'%';
    if(left<=0){clearInterval(TIM);digits.textContent='0:00';digits.classList.remove('warn');
      SYNTH.fx('bad');
      digits.style.animation='none';setTimeout(()=>digits.style.animation='',50);}
    left--;
  }
  upd();TIM=setInterval(upd,1000);
  return()=>{clearInterval(TIM);};
}

/* ===== утилиты рендера ===== */
const app=document.getElementById('app');
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function h(html){app.innerHTML=html;window.scrollTo(0,0);}
function toast(msg){
  const t=document.createElement('div');t.className='toast';t.textContent=msg;
  document.body.appendChild(t);setTimeout(()=>t.remove(),2600);
}
function confetti(n=80){
  const colors=['#ffd44d','#ffe98f','#ff5a5a','#57e6d0','#c78bff','#fff','#ff7eb6'];
  for(let i=0;i<n;i++){
    const c=document.createElement('div');c.className='confetti';
    c.style.left=Math.random()*100+'vw';c.style.top='-5vh';
    c.style.background=colors[i%colors.length];
    c.style.borderRadius=Math.random()<.4?'50%':'2px';
    c.style.animationDuration=(2.5+Math.random()*2.8)+'s';
    c.style.animationDelay=(Math.random()*1.6)+'s';
    document.body.appendChild(c);setTimeout(()=>c.remove(),5600);
  }
}
function bigWin(){confetti(100);firework(4);SYNTH.fx('big');}
function smallWin(){confetti(26);firework(1);SYNTH.fx('win');}

/* ===== панель команд ===== */
function teamsBar(withBadge=false){
  if(!T().length)return'';
  const max=Math.max(...T().map((t,i)=>scr(i)));
  const badgeCnt=i=>Object.values(S.badges||{}).filter(v=>v===i).length;
  return '<div class="teams-bar">'+T().map((t,i)=>
   `<div class="team-card ${scr(i)===max&&max>0?'leader':''}">
     <div class="tname">${esc(t)}</div>
     <div class="tscore" id="score-${i}">${scr(i)}</div>
     <div class="tbadges">жетоны: ${badgeCnt(i)}</div>
     <div class="plus">
       <button class="btn-mini" onclick="addPts(${i},1)" title="+1 балл">+1</button>
       <button class="btn-mini" onclick="addPts(${i},-1)" title="−1 балл">−1</button>
       ${withBadge?`<button class="btn-mini warm" onclick="giveBadge(${i})" title="Жетон «СЕГМЕНТ СНЯТ»">жетон</button>`:''}
     </div>
   </div>`).join('')+'</div>';
}
function addPts(i,d){
  S.scores[i]=(S.scores[i]||0)+d;save();
  refreshScores();
  if(d>0){const el=document.getElementById('score-'+i);if(el)el.classList.add('bump');
    setTimeout(()=>{const e=document.getElementById('score-'+i);if(e)e.classList.remove('bump');},480);
    scorePop(i,'+'+d);}
  else scorePop(i,String(d));
}
function giveBadge(i){
  if(window._cur)S.badges[window._cur.id]=i;save();refreshScores();
  smallWin();
  toast('🏆 Жетон «СЕГМЕНТ СНЯТ» → '+T()[i]);
}
function refreshScores(){
  T().forEach((t,i)=>{const el=document.getElementById('score-'+i);if(el)el.textContent=scr(i);});
  document.querySelectorAll('.team-card').forEach(c=>c.classList.remove('leader'));
  const mx=Math.max(...T().map((_,i)=>scr(i)));
  if(mx>0)T().forEach((_,i)=>{if(scr(i)===mx){const c=document.getElementById('score-'+i);if(c)c.parentElement.classList.add('leader');}});
}

/* ===== Дед Мороз и Снегурочка ===== */
const DED_IMG='https://yaart-web-alice-images.s3.yandex.net/70d336aef7bd11f1a7a52abf93b3c2ab:1';
const SN_IMG='https://yaart-web-alice-images.s3.yandex.net/70d228aef7bd11f1a40406ab351e0fab:1';
const DED_SAY=[
 'Здравствуйте, детишки! Эфир идёт!',
 'С наступающим! Дед Мороз на связи.',
 'Мандарины перед эфиром вымыть!',
 'Кто первый ответил — тому первый мандарин!',
 'Жетоны не красть — они федеральная собственность!',
 'Эх, разговорился! Дальше по программе.',
 'Берегите ушки — сейчас фанфары!',
 'В Новый год даже коты добрые. Но ненадолго.',
 'Микрофон не воруют — одолживают!',
 'Дым из трубы? Значит, Новый год уже в пути!',
 'Записывайте, кто сколько баллов заработал!',
 'Ещё одно слово — и у меня уже настроение зимнее!'
];
const SEG_SAY={
 intro:'Команды на старт! Эфир начинается!',
 choir:'Встаньте — поём всем залом!',
 sto:'Топ-1 — как мандарин: съел — счастлив!',
 melody:'Ушки на макушке — сейчас зазвучит!',
 poem:'Рифмуем! Поэты — вперёд!',
 draw:'Художник, рисуй смелее!',
 riddles:'Мозги в плавках — и в бой!',
 terms:'Объясняй! Но без запретных слов!',
 pant:'Слов нет — только жесты!',
 field:'Крути барабан! Но помни про Банкрот!',
 mil:'Подумайте дважды — как перед подарком!',
 cinema:'Узнал фильм? Кричи громче!',
 weak:'Шесть секунд — не медлите!',
 morozko:'Дары спрятаны. Ищите честно!',
 ad:'Перерыв! Мандарины и чай всем!'};
let dedEl=null,dedSayT=null;
function dedInit(){
  if(document.querySelector('.dedmoroz'))return;
  const w=document.createElement('div');w.className='dedmoroz';
  w.innerHTML=`<div class="ded-say"></div>
   <img class="ded-pic" alt="Дед Мороз" src="${DED_IMG}" onerror="this.style.display='none'">
   <img class="snowmaiden" alt="Снегурочка" src="${SN_IMG}" onerror="this.style.display='none'">`;
  document.body.appendChild(w);
  dedEl=w;
  w.querySelector('.ded-pic').onclick=()=>dedSay(DED_SAY[Math.floor(Math.random()*DED_SAY.length)]);
  w.querySelector('.snowmaiden').onclick=()=>dedSay('Снегурочка: Здравствуйте! Желаю всем весёлого эфира!');
  setInterval(()=>{dedSay(DED_SAY[Math.floor(Math.random()*DED_SAY.length)]);},50000);
}
function dedSay(msg){
  if(!dedEl)return;
  const s=dedEl.querySelector('.ded-say');
  s.textContent=msg;s.classList.add('show');
  clearTimeout(dedSayT);dedSayT=setTimeout(()=>s.classList.remove('show'),6000);
}

/* ===== экран 1: регистрация ===== */
function screenSetup(){
  stopTrack();
  const names=['Команда 1','Команда 2','Команда 3','Команда 4'];
  h(`<div class="wrap setup">
    <div class="rub">РЕТРО-КАНАЛ «СССР-1» · ПРЕМЬЕРА ЭФИРА</div>
    <h1 class="k">Эфир не прервётся</h1>
    <div class="lead">31 декабря 1976 года. Сигнал праздничного эфира пропал. 15 программ должны выйти в эфир без сбоев — иначе Новый год откладывается!</div>
    <div class="panel">
      <div class="rub">РЕГИСТРАЦИЯ ТЕЛЕГРУПП</div>
      ${[0,1,2,3].map(i=>`<div class="tfield"><label>КОМАНДА ${i+1} ${['🎄','⭐','🔔','❄'][i]}</label>
        <input id="tn${i}" placeholder="${names[i]}" value="${esc(S.teams[i]||'')}" maxlength="24"></div>`).join('')}
      <div style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <button class="btn gold big" onclick="startGame()">🎬 Начать эфир</button>
        <span class="foot-note" style="margin:0">счёт сохранится в этом браузере</span>
      </div>
    </div>
    <div class="foot-note">Играется с одного экрана — проектора или ноутбука. Музыка и эффекты встроены в сайт.</div>
  </div>`);
  firework(2);
  setTimeout(()=>dedSay('Здравствуйте, детишки! Регистрируйтесь — эфир скоро!'),900);
}
function startGame(){
  S.teams=[0,1,2,3].map(i=>{const v=document.getElementById('tn'+i).value.trim();return v||'Команда '+(i+1);});
  S.setup=true;save();smallWin();
  dedSay('Команды зарегистрированы! Эфир начинается!');
  screenMenu();
}

/* ===== экран 2: сетка вещания ===== */
function screenMenu(){
  stopTrack();
  const doneCount=Object.keys(S.badges||{}).length;
  h(`<div class="wrap">
    <div class="hdr"><span class="logo">СССР-1</span><span class="live">В ЭФИРЕ</span>
      <span class="clock mono">сетка вещания · снято: ${doneCount}/15</span></div>
    ${teamsBar(true)}
    <div class="menu-grid">
      ${SEG.map(s=>{
        const isAd=s.id==='ad';
        return `<div class="seg-card ${isAd?'special':''} ${S.done[s.id]?'done':''}" onclick="openSeg('${s.id}')">
          <div class="num">${isAd?'':('ПРОГРАММА '+String(s.n).padStart(2,'0'))} · ${s.tm}</div>
          <div class="nm">${esc(s.nm)}</div>
          <div class="tm">${s.rub}</div>
        </div>`;}).join('')}
    </div>
    <div class="navline">
      <button class="btn ghost" onclick="screenFinal()">🏆 Итоги эфира</button>
      <button class="btn ghost" onclick="resetAll()">Сбросить эфир</button>
    </div>
  </div>`);
  if(Math.random()<.7)setTimeout(()=>dedSay(DED_SAY[Math.floor(Math.random()*DED_SAY.length)]),700);
}
function resetAll(){if(confirm('Обнулить счёт и названия команд?')){S={teams:[],done:{},badges:{},scores:{},setup:false};save();screenSetup();}}

function markDone(id){S.done[id]=1;save();}
function openSeg(id){
  const s=SEG.find(x=>x.id===id);window._cur=s;playTrack(s.track);renderSeg(s);
  dedSay(SEG_SAY[s.type]||DED_SAY[0]);
}
function segHeader(s,extra=''){
  return `<div class="rub">${s.rub}${s.n?(' · ПРОГРАММА '+String(s.n).padStart(2,'0')):''}</div>
   <h1 class="k">${esc(s.nm)}</h1>
   <div class="lead">${s.lead}</div>
   ${s.bonus?`<div class="bonus-line">★ ${s.bonus}</div>`:''}
   ${s.foot?`<div class="foot-note">${s.foot}</div>`:''}${extra}`;
}
function navBar(s,next=true){
  const idx=SEG.indexOf(s);
  return `<div class="navline">
    <button class="btn ghost" onclick="screenMenu()">← Сетка вещания</button>
    ${next&&idx<SEG.length-1?`<button class="btn" onclick="openSeg('${SEG[idx+1].id}')">Дальше: ${esc(SEG[idx+1].nm)} →</button>`:''}
    ${next&&idx===SEG.length-1?`<button class="btn gold" onclick="screenFinal()">Итоги эфира →</button>`:''}
  </div>`;
}
function segFooter(s){markDone(s.id);return '';}
function trackNote(n){return `<div class="foot-note mono">♪ фон: ${TRKN[n]}</div>`;}

/* ===== init ===== */
function init(){
  snowfall();
  comet();
  dedInit();
  if(S.setup&&T().length===4)screenTitle(true);else screenTitle(false);
}
init();

/* ---------- титульник ---------- */
function screenTitle(skipSetup){
  stopTrack();
  const tv=['19:00 «Доброе утро» (запись)','19:15 «Сто к одному»','19:37 «Угадай мелодию»','19:49 «Поле чудес»','20:10 «Морозко»','21:30 Финал · «Телегруппа года»'];
  h(`<div class="wrap title-wrap">
    <div class="ticker"><div class="ticker-in">ВНИМАНИЕ! ВНИМАНИЕ! ГОВОРИТ КАНАЛ СССР-1 · НОВОГОДНИЙ ЭФИР · 15 ПРОГРАММ · КУЛЬМИНАЦИЯ В 21:30 · ДЕД МОРОЗ УЖЕ В СТУДИИ · ВНИМАНИЕ!</div></div>
    <div class="title-main">
      <div class="rub">ТЕЛЕПЕРЕДАЧА · РЕТРО-КАНАЛ СССР-1</div>
      <h1 class="k title-big">Эфир не прервётся</h1>
      <div class="title-sub">31 декабря 1976 года · за минуты до Нового года сигнал пропал · 4 команды восстанавливают эфир</div>
      <div class="title-tv">
        <div class="tv-cap">ТЕЛЕПРОГРАММА НА СЕГОДНЯ</div>
        ${tv.map(x=>'<div class="tv-line">'+x+'</div>').join('')}
      </div>
      <button class="btn gold big" onclick="enterAir(${skipSetup})">▶ Войти в эфир</button>
      <div class="foot-note"><span class="rec-dot">●</span> В ЭФИРЕ · 4 КОМАНДЫ · 15 ПРОГРАММ · ДЕД МОРОЗ НА ЛИНИИ</div>
    </div>
    <div class="title-bars"><span></span><span></span><span></span><span></span><span></span><span></span></div>
  </div>`);
  if(window.firework)firework(2);
}
function enterAir(skip){
  SYNTH.fx('big');
  if(skip){screenMenu();}else{screenSetup();}
}

