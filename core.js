/* ===== состояние ===== */
const LS='sssr1_game_v1';
let S={teams:[],done:{},badges:{},scores:{},setup:false};
try{const r=localStorage.getItem(LS); if(r)S=Object.assign(S,JSON.parse(r));}catch(e){}
function save(){try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){}}
function T(){return S.teams||[]}
function scr(id){return S.scores&&S.scores[id]!=null?S.scores[id]:0}
function bg(id){return S.badges&&S.badges[id]?S.badges[id]:-1}

/* ===== аудио ===== */
const AU={bg:null,fx:null};
function playTrack(n,loop=true){
  if(AU.bg){AU.bg.pause();AU.bg=null;}
  const src=TRACKS[n]; if(!src)return;
  const a=new Audio(src); a.loop=loop; a.volume=.45;
  a.play().catch(()=>{});
  AU.bg=a;
}
function stopTrack(){if(AU.bg){AU.bg.pause();AU.bg=null;}}
function playCut(i){
  const a=new Audio('audio/song'+String(i).padStart(2,'0')+'.mp3');
  a.volume=.85; a.play().catch(()=>toast('Файл audio/song'+String(i).padStart(2,'0')+'.mp3 не найден в папке — подложи нарезки рядом'));
}
function playFilm(i){
  const a=new Audio('audio/film'+String(i).padStart(2,'0')+'.mp4');
  a.volume=.85; a.play().catch(()=>toast('Файл audio/film'+String(i).padStart(2,'0')+'.mp4 не найден в папке — подложи отрывки рядом'));
}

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
  const colors=['#d8a93f','#f4d47c','#c0392b','#3fae6a','#4a7fd4','#fff'];
  for(let i=0;i<n;i++){
    const c=document.createElement('div');c.className='confetti';
    c.style.left=Math.random()*100+'vw';c.style.top='-5vh';
    c.style.background=colors[i%colors.length];
    c.style.animationDuration=(2.5+Math.random()*2.5)+'s';
    c.style.animationDelay=(Math.random()*1.5)+'s';
    document.body.appendChild(c);setTimeout(()=>c.remove(),5500);
  }
}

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
function addPts(i,d){S.scores[i]=(S.scores[i]||0)+d;save();refreshScores();}
function giveBadge(i){if(window._cur)S.badges[window._cur.id]=i;save();refreshScores();toast('Жетон «СЕГМЕНТ СНЯТ» → '+T()[i]);}
function refreshScores(){
  T().forEach((t,i)=>{const el=document.getElementById('score-'+i);if(el)el.textContent=scr(i);});
  document.querySelectorAll('.team-card').forEach(c=>c.classList.remove('leader'));
  const mx=Math.max(...T().map((_,i)=>scr(i)));
  if(mx>0)T().forEach((_,i)=>{if(scr(i)===mx){const c=document.getElementById('score-'+i);if(c)c.parentElement.classList.add('leader');}});
}

/* ===== экран 1: регистрация ===== */
function screenSetup(){
  stopTrack();
  const names=['Команда 1','Команда 2','Команда 3','Команда 4'];
  h(`<div class="wrap setup">
    <div class="rub">РЕТРО-КАНАЛ «СССР-1»</div>
    <h1 class="k">Эфир не прервётся</h1>
    <div class="lead">31 декабря 1976 года. Сигнал праздничного эфира пропал. 15 программ должны выйти в эфир без сбоев — иначе Новый год откладывается.</div>
    <div class="panel">
      <div class="rub">РЕГИСТРАЦИЯ ТЕЛЕГРУПП</div>
      ${[0,1,2,3].map(i=>`<div class="tfield"><label>КОМАНДА ${i+1}</label>
        <input id="tn${i}" placeholder="${names[i]}" value="${esc(S.teams[i]||'')}" maxlength="24"></div>`).join('')}
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn gold big" onclick="startGame()">Начать эфир</button>
        <span class="foot-note" style="align-self:center">счёт сохранится в этом браузере</span>
      </div>
    </div>
    <div class="foot-note">Дальше сайт ведёт сам: сетка вещания, таймеры, вопросы и счёт. Играется с одного экрана — проектора или ноутбука.</div>
  </div>`);
}
function startGame(){
  S.teams=[0,1,2,3].map(i=>{const v=document.getElementById('tn'+i).value.trim();return v||'Команда '+(i+1);});
  S.setup=true;save();screenMenu();
}

/* ===== экран 2: сетка вещания ===== */
function screenMenu(){
  stopTrack();
  const doneCount=Object.keys(S.badges||{}).length;
  h(`<div class="wrap">
    <div class="hdr"><span class="logo">СССР-1</span><span class="live">В ЭФИРЕ</span>
      <span class="clock mono">сетка вещания · снято программ: ${doneCount}/15</span></div>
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
      <button class="btn ghost" onclick="screenFinal()">Итоги эфира</button>
      <button class="btn ghost" onclick="resetAll()">Сбросить эфир</button>
    </div>
  </div>`);
}
function resetAll(){if(confirm('Обнулить счёт и названия команд?')){S={teams:[],done:{},badges:{},scores:{},setup:false};save();screenSetup();}}

function markDone(id){S.done[id]=1;save();}
function openSeg(id){const s=SEG.find(x=>x.id===id);window._cur=s;playTrack(s.track);renderSeg(s);}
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
function trackNote(n){return `<div class="foot-note mono">♪ фон: ${TRKN[n]} — играет лупом</div>`;}
