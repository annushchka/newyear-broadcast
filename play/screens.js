/* ===== рендер сегмента ===== */
function renderSeg(s){
 const box=`<div class="wrap"><div class="hdr"><span class="logo">СССР-1</span><span class="live">В ЭФИРЕ</span>
   <span class="clock mono">${s.tm}</span></div>${teamsBar(true)}`;
 switch(s.type){

 case 'intro': case 'choir': case 'ad': {
  h(box+segHeader(s)+`<div class="panel">
    <div class="timer-box"><span class="timer-digits">0:00</span><div class="bar"><div></div></div></div>
      <button class="btn gold" onclick="timer(${s.type==='ad'?300:(s.type==='choir'?30:10)},this.closest('.panel'))">⏱ Пуск</button>
      <button class="btn ghost" onclick="timer(${s.type==='ad'?300:(s.type==='choir'?30:10)},this.closest('.panel'))">Заново</button></div>
    ${s.type==='intro'?T().map((t,i)=>`<div class="row open"><span class="rn">${i+1}</span><span class="rv">${esc(t)}</span><span class="rpts">10 сек</span></div>`).join(''):''}
    ${s.type==='ad'?'<div class="foot-note">'+s.foot+'</div>':''}
    ${trackNote(s.track)}
  </div>`+navBar(s));
  if(s.type==='choir')bigWin();
  break;}

 case 'styles': case 'draw': case 'pant': {
  const list=s.type==='styles'?s.styles.map(x=>[x[0],x[1]]):s.type==='draw'?s.films.map(x=>[x,'']):s.themes.map(x=>[x,'']);
  const tsec=s.type==='styles'?120:s.type==='draw'?90:60;
  h(box+segHeader(s)+`<div class="panel">
    <div class="timer-box"><span class="timer-digits">0:00</span><div class="bar"><div></div></div></div>
      <button class="btn gold" onclick="timer(${tsec},this.closest('.panel'))">⏱ Пуск</button></div>
    <div class="rows" id="flashzone"></div>
    ${trackNote(s.track)}
  </div>`+navBar(s));
  window._flash=list; window._fi=0;
  showFlash();
  break;}

 case 'sto': {
  h(box+segHeader(s)+`<div class="panel" id="stobox"></div>`+navBar(s));
  window._sq=0;renderStoQ(s);
  break;}

 case 'melody': {
  h(box+segHeader(s)+`<div class="panel" id="melbox"></div>`+navBar(s));
  window._mc=0;renderMel(s);
  break;}

 case 'poem': {
  h(box+segHeader(s)+`<div class="panel">
    <div class="timer-box"><span class="timer-digits">2:00</span><div class="bar"><div></div></div></div>
      <button class="btn gold" onclick="timer(120,this.closest('.panel'))">⏱ Пуск 2:00</button></div>
    <div class="letters">${s.words.map(w=>`<div class="ltile gap">${esc(w)}</div>`).join('')}</div>
    ${trackNote(s.track)}
  </div>`+navBar(s));
  break;}

 case 'riddles': {
  h(box+segHeader(s)+`<div class="panel" id="ridbox"></div>`+navBar(s));
  window._ri=0;renderRid(s);
  break;}

 case 'terms': {
  h(box+segHeader(s)+`<div class="panel" id="terbox"></div>`+navBar(s));
  window._ti=0;renderTerm(s);
  break;}

 case 'field': {
  h(box+segHeader(s)+`<div class="panel" id="fw"></div>`+navBar(s));
  window._fwd=0;renderField(s);
  break;}

 case 'mil': {
  h(box+segHeader(s)+`<div class="panel million-frame" id="mb"></div>`+navBar(s));
  window._mq=0;renderMil(s);
  break;}

 case 'cinema': {
  h(box+segHeader(s)+`<div class="panel" id="cb"></div>`+navBar(s));
  window._ci=0;renderCinema(s);
  break;}

 case 'weak': {
  h(box+segHeader(s)+`<div class="panel" id="wb"></div>`+navBar(s));
  window._wk=0;renderWeak(s);
  break;}

 case 'morozko': {
  h(box+segHeader(s)+`<div class="panel" id="mz"></div>`+navBar(s));
  renderMorozko(s);
  break;}
 }
}

/* карточки-переворотыши */
function showFlash(){
  const z=document.getElementById('flashzone');const list=window._flash;
  if(window._fi>=list.length){
    z.innerHTML='<div class="foot-note">Все карточки сыграны. Жетон — лучшей команде!</div>';
    smallWin();return;}
  const [t,sub]=list[window._fi];
  z.innerHTML=`<div class="flash"><div class="fr">КАРТОЧКА ${window._fi+1} ИЗ ${list.length}</div>
    <div class="ft">${esc(t)}</div>${sub?`<div class="fs">${esc(sub)}</div>`:''}</div>
    <div style="display:flex;gap:10px;margin-top:12px">
      <button class="btn gold" onclick="window._fi++;showFlash()">Следующая карточка →</button></div>`;
  SYNTH.fx('tick');
}

/* сто к одному: открывающееся табло */
function renderStoQ(s){
  const b=document.getElementById('stobox');
  if(window._sq>=s.questions.length){b.innerHTML='<div class="foot-note">Блок пройден. Жетон — лучшей команде блока.</div>';return;}
  const q=s.questions[window._sq];
  b.innerHTML=`<div class="round-tab">ВОПРОС ${window._sq+1} ИЗ ${s.questions.length}</div>
   <div class="qline">${esc(q.q)}</div>
   <div class="rows">${q.a.map((a,i)=>`<div class="row mystery" onclick="openRow(this,${a[1]},${i===0})">
     <span class="rn">${i+1}</span><span class="rv">${esc(a[0])}</span><span class="rpts">${a[1]}</span></div>`).join('')}</div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">очки команде:</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},10)">${esc(t)} +10</button>`).join('')}</div>
   <div style="margin-top:12px"><button class="btn gold" onclick="window._sq++;renderStoQ()">Следующий вопрос →</button></div>`;
}
function openRow(el,pts,top){
  if(el.classList.contains('open'))return;
  el.classList.remove('mystery');el.classList.add('open');
  if(top){bigWin();toast(' ТОП-1! +'+pts);}
  else if(pts>=60){smallWin();}
  else SYNTH.fx('tick');
}

/* угадай мелодию: кнопка-нарезка */
function renderMel(s){
  const b=document.getElementById('melbox');
  if(window._mc>=s.cuts.length){b.innerHTML='<div class="foot-note">Мелодии сыграны. Жетон — команде с числом угаданных.</div>';return;}
  const c=s.cuts[window._mc],num=window._mc+1;
  b.innerHTML=`<div class="round-tab">НАРЕЗКА ${num} ИЗ ${s.cuts.length}${c.x2?' · ДВОЙНЫЕ ОЧКИ':''}</div>
   <div class="cutbar"><button class="btn gold big" id="melbtn${num}" onclick="playCut(${num});this.classList.add('playing')">▶ НАРЕЗКА ${num}</button>
     <span class="foot-note">мелодия глушит фон сама и возвращает его после</span></div>
   <div style="margin-top:14px"><button class="btn ghost" onclick="showMelAns(${window._mc},this)">Показать ответ</button></div>
   <div id="melans${window._mc}"></div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">${c.x2?'двойные очки команде:':'балл команде:'}</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},${c.x2?2:1})">${esc(t)}</button>`).join('')}</div>
   <div style="margin-top:12px"><button class="btn" onclick="window._mc++;renderMel()">Следующая мелодия →</button></div>`;
}
function showMelAns(i,btn){
  const c=SEG.find(x=>x.id==='s4').cuts[i];
  document.getElementById('melans'+i).innerHTML=`<div class="big-answer">${esc(c.t)}</div>`;
  btn.style.display='none';
  SYNTH.fx('tick');
}
/* загадки */
function renderRid(s){
  const b=document.getElementById('ridbox');
  if(window._ri>=s.rid.length){b.innerHTML='<div class="foot-note">НИИЧАВО закрыл смену. Жетон — за наибольшее число решений.</div>';return;}
  const r=s.rid[window._ri];
  b.innerHTML=`<div class="round-tab">ГОЛОВОЛОМКА ${window._ri+1} ИЗ ${s.rid.length}</div>
   <div class="qline">${esc(r.q)}</div>
   <div class="timer-box"><span class="timer-digits">2:00</span><div class="bar"><div></div></div></div>
     <button class="btn gold" onclick="timer(120,this.closest('.panel'))">⏱ Пуск 2:00</button></div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">балл команде:</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},1)">${esc(t)}</button>`).join('')}</div>
   <div style="margin-top:12px"><button class="btn ghost" onclick="showRid(${window._ri},this)">Показать решение</button></div>
   <div id="rida${window._ri}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._ri++;renderRid()">Следующая головоломка →</button></div>`;
}
function showRid(i,btn){
  const r=SEG.find(x=>x.id==='s7').rid[i];
  document.getElementById('rida'+i).innerHTML=`<div class="big-answer">${esc(r.a)}</div>`;
  btn.style.display='none';
}
/* термины */
function renderTerm(s){
  const b=document.getElementById('terbox');
  if(window._ti>=s.terms.length){b.innerHTML='<div class="foot-note">Все термины объяснены. Жетон — лучшему объяснению вечера.</div>';return;}
  const t=s.terms[window._ti];
  b.innerHTML=`<div class="round-tab">ТЕРМИН ${window._ti+1} ИЗ ${s.terms.length}</div>
   <div class="flash"><div class="ft">${esc(t.t)}</div>
     <div class="fs">Запрещено: ${t.b.map(esc).join(', ')}</div></div>
   <div class="timer-box"><span class="timer-digits">0:20</span><div class="bar"><div></div></div></div>
     <button class="btn gold" onclick="timer(20,this.closest('.panel'))">⏱ Пуск 20 сек</button></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap">
     <button class="btn red" onclick="SYNTH.fx('bad');const w=prompt('Кто сказал запретное? (номер команды 1–${T().length})');if(w)addPts(+w-1,-1)">🥬 Редиска! −1</button>
     <button class="btn ghost" onclick="showTermEx(${window._ti},this)">Показать образец</button>
   </div><div id="terex${window._ti}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._ti++;renderTerm()">Следующий термин →</button></div>`;
}
function showTermEx(i,btn){
  const t=SEG.find(x=>x.id==='s8').terms[i];
  document.getElementById('terex'+i).innerHTML=`<div class="foot-note">Образец: ${esc(t.ex)}</div>`;
  btn.style.display='none';
}
/* поле чудес: барабан + буквы */
function renderField(s){
  const b=document.getElementById('fw');
  if(window._fwd>=s.words.length){b.innerHTML='<div class="foot-note">Слова отгаданы. Жетон — за наибольшее число слов.</div>';return;}
  const w=s.words[window._fwd];
  window._hints=w.h; window._hi=0;
  b.innerHTML=`<div class="round-tab">СЛОВО ${window._fwd+1} ИЗ ${s.words.length} · ${w.w.length} БУКВ</div>
   <div class="drum-wrap">
     <canvas id="drum" width="280" height="280" onclick="doSpin(${window._fwd})" title="Крутить барабан!"></canvas>
     <div class="drum-side">
       <div class="lead" style="font-size:15px">Крути барабан — выйдет сектор, он и очки. «Банкрот» обнуляет очки команды, «Приз» даёт жетон, «×2» удваивает очки!</div>
       <div id="drumResult"></div>
       <div class="pickbar" id="drumteams">${T().map((t,i)=>`<button class="pick" onclick="drumTo(${i})">${esc(t)}</button>`).join('')}</div>
     </div>
   </div>
   <div class="letters" id="ltrs">${w.w.split('').map(ch=>`<div class="ltile" data-ch="${esc(ch)}" onclick="openLetter(this)">&nbsp;</div>`).join('')}</div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">подсказка (−1 балл):</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},-1);giveHint()">${esc(t)} —?</button>`).join('')}
   </div><div id="hintbox" class="foot-note"></div>
   <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
     <button class="btn green" onclick="openAllLetters()">Угадали слово! Открыть всё</button>
     <button class="btn" onclick="window._fwd++;renderField()">Следующее слово →</button></div>`;
  buildWheel();
  window._lastSector=null;
}
let DRUM_PTS=null;
function doSpin(fwd){
  spinWheel(sec=>{
    window._lastSector=sec;
    const r=document.getElementById('drumResult');
    if(sec.zero){r.innerHTML='💔 БАНКРОТ! Выбери команду — её очки обнулятся';r.style.color='#ff8080';}
    else if(sec.prize){r.innerHTML='🎁 ПРИЗ! Выбери команду — она получит жетон';}
    else if(sec.x2){r.innerHTML='✨ ×2! Выбери команду — очки удвоятся';}
    else r.innerHTML='🎯 Сектор «'+sec.t+'»! Выбери команду — получит +'+sec.v;
    SYNTH.fx(sec.zero?'bad':'win');
  });
}
function drumTo(i){
  const sec=window._lastSector;
  if(!sec){toast('Сначала крути барабан!');return;}
  if(sec.zero){S.scores[i]=0;save();refreshScores();scorePop(i,'0');SYNTH.fx('bad');toast('Банкрот: очки '+T()[i]+' обнулены');}
  else if(sec.prize){giveBadge(i);}
  else if(sec.x2){const v=(S.scores[i]||0);S.scores[i]=v*2;save();refreshScores();scorePop(i,'×2');SYNTH.fx('win');}
  else{addPts(i,sec.v);}
  window._lastSector=null;
  document.getElementById('drumResult').textContent='Крути снова!';
}
function openLetter(el){if(el.classList.contains('open'))return;el.classList.add('open');el.textContent=el.dataset.ch;SYNTH.fx('tick');}
function openAllLetters(){
  document.querySelectorAll('#ltrs .ltile').forEach(l=>openLetter(l));
  smallWin();
  const w=prompt('Какая команда угадала слово? (номер 1–'+T().length+')');
  if(w)addPts(+w-1,3);
}
function giveHint(){
  const hb=document.getElementById('hintbox');
  if(window._hi<window._hints.length){hb.textContent='Подсказка: '+window._hints[window._hi];window._hi++;}
  else hb.textContent='Подсказки кончились.';
  SYNTH.fx('tick');
}
/* миллионер */
function renderMil(s){
  const b=document.getElementById('mb');
  if(window._mq>=s.qs.length){b.innerHTML='<div class="foot-note">Пять вопросов отработаны. Жетон — за число верных ответов.</div>';return;}
  const q=s.qs[window._mq];
  b.innerHTML=`<div class="round-tab">ВОПРОС ${window._mq+1} ИЗ ${s.qs.length}${q.x2?' · ДВОЙНОЙ':''}</div>
   <div class="qline">${esc(q.q)}</div>
   <div class="opts">${q.o.map((o,i)=>`<div class="opt" onclick="pickOpt(this,${i===q.r},${q.x2?2:1})"><b>${'ABCD'[i]}:</b> ${esc(o)}</div>`).join('')}</div>
   <div class="timer-box"><span class="timer-digits">0:20</span><div class="bar"><div></div></div></div>
     <button class="btn gold" onclick="timer(20,this.closest('.panel'))">⏱ Пуск 20 сек</button></div>
   <div style="margin-top:10px"><button class="btn" onclick="window._mq++;renderMil()">Следующий вопрос →</button></div>`;
}
function pickOpt(el,right,pts){
  document.querySelectorAll('.opt').forEach(o=>o.classList.remove('right','wrong'));
  el.classList.add(right?'right':'wrong');
  if(right){SYNTH.fx('win');
    const w=prompt('Какая команда отвечает? (номер 1–'+T().length+')');
    if(w)addPts(+w-1,pts);
  } else SYNTH.fx('bad');
}
/* кинозал */
function renderCinema(s){
  const b=document.getElementById('cb');
  if(window._ci>=s.films.length){b.innerHTML='<div class="foot-note">Кинозал закрыт. Жетон — команде с наибольшим числом очков.</div>';return;}
  const f=s.films[window._ci];
  b.innerHTML=`<div class="round-tab">ОТРЫВОК ${window._ci+1} ИЗ ${s.films.length}</div>
   <div class="cutbar"><span class="foot-note">Отрывок играет ведущий с планшета — на сайте подсказки и таймер.</span></div>
   <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
     ${f.h.map((hh,i)=>`<button class="btn ghost" onclick="showHintC(this,${['5','3','1'][i]},'${esc(hh).replace(/'/g,"\\'")}')">💡 Подсказка ${i+1} (${['5','3','1'][i]} балл${['5','3','1'][i]==='5'?'':'а'})</button>`).join('')}
   </div><div id="cinhint${window._ci}" class="bonus-line"></div>
   <div class="timer-box"><span class="timer-digits">0:15</span><div class="bar"><div></div></div></div>
     <button class="btn gold" onclick="timer(15,this.closest('.panel'))">⏱ 15 сек на ответ</button></div>
   <div style="margin-top:8px"><button class="btn ghost" onclick="showFilm(${window._ci},this)">Показать фильм</button></div>
   <div id="cinans${window._ci}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._ci++;renderCinema()">Следующий отрывок →</button></div>`;
}
function showHintC(btn,pts,txt){
  document.getElementById('cinhint'+window._ci).textContent='💡 Подсказка: '+txt;
  const w=prompt('Команда, назвавшая фильм (номер 1–'+T().length+'), получает '+pts+' балл(а)');
  if(w)addPts(+w-1,+pts);
  btn.style.display='none';
}
function showFilm(i,btn){
  const f=SEG.find(x=>x.id==='s12').films[i];
  document.getElementById('cinans'+i).innerHTML=`<div class="big-answer">${esc(f.t)}</div><div class="foot-note" style="text-align:center">${esc(f.y)}</div>`;
  btn.style.display='none';
  smallWin();
}
/* слабое звено */
function renderWeak(s){
  const b=document.getElementById('wb');
  const flat=[];s.rounds.forEach(r=>r[1].forEach(q=>flat.push({cat:r[0],q:q[0],a:q[1]})));
  if(window._wk>=flat.length){b.innerHTML='<div class="foot-note">25 вопросов отработаны. Жетон — команде с наибольшим числом баллов.</div>';return;}
  const q=flat[window._wk];
  b.innerHTML=`<div class="round-tab">${q.cat} · ВОПРОС ${window._wk+1} ИЗ ${flat.length}</div>
   <div class="blitz-q">${esc(q.q)}</div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">ответил:</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},1);showWeakAns('${esc(q.a).replace(/'/g,"\\'")}')">${esc(t)}</button>`).join('')}
     <button class="pick" onclick="showWeakAns('${esc(q.a).replace(/'/g,"\\'")}')">показать ответ</button></div>
   <div id="wans"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._wk++;renderWeak()">Следующий вопрос →</button></div>`;
}
function showWeakAns(a){document.getElementById('wans').innerHTML=`<div class="big-answer">${esc(a)}</div>`;}

/* морозко: сугробы с дарами */
function renderMorozko(s){
  const slots=[...s.gifts];
  while(slots.length<8)slots.push(null);
  const order=slots.map((v,i)=>({v,i})).sort(()=>Math.random()-.5);
  const box=document.getElementById('mz');
  box.innerHTML=`<div class="lead" style="font-size:15px">Морозко спрятал дары в сугробах. Кликни сугроб — вывалится дар (или снег в лицо). Нашёл — выбери команду!</div>
   <div class="drum-wrap" style="gap:10px">
     <div class="timer-box" style="margin:0"><span class="timer-digits">1:30</span><div class="bar"><div></div></div></div>
       <button class="btn gold" onclick="timer(90,this.closest('.panel'))">⏱ Пуск 1:30</button></div>
   </div>
   <div class="menu-grid" id="snowgrid">
     ${order.map((o,i)=>`<div class="seg-card" style="min-height:80px;background:linear-gradient(140deg,#4a5c7a,#2a3a5c)" onclick="digSnow(this,${o.v?JSON.stringify(o.v).replace(/"/g,'&quot;'):'null'})">
       <div class="nm" style="font-size:34px;text-align:center">⛄</div></div>`).join('')}
   </div>${trackNote(s.track)}`;
}
function digSnow(el,gift){
  if(el.dataset.dug)return;
  el.dataset.dug='1';el.style.opacity='.6';
  if(gift){
    el.innerHTML=`<div class="nm" style="font-size:15px">🎁 ${esc(gift)}</div>`;
    SYNTH.fx('win');
    const w=prompt('Кто нашёл? (номер команды 1–'+T().length+')');
    if(w)addPts(+w-1,1);
  }else{
    el.innerHTML='<div class="nm" style="font-size:15px">❄ Сугроб пуст…</div>';
    SYNTH.fx('bad');
  }
}

/* ===== финал ===== */
function screenFinal(){
  stopTrack();playTrack(1);
  const bcnt=i=>Object.values(S.badges||{}).filter(v=>v===i).length;
  const sorted=T().map((t,i)=>({n:t,s:scr(i),b:bcnt(i)})).sort((a,b)=>b.b-a.b||b.s-a.s);
  const win=sorted[0];
  h(`<div class="wrap">
    <div class="rub">ЭФИР НЕ ПРЕРВАЛСЯ</div>
    <h1 class="k">В ЭФИРЕ — НОВЫЙ ГОД!</h1>
    <div class="lead">Сигнал восстановлен. Все 15 программ сняты. Канал «СССР-1» поздравляет телезрителей с наступающим 2027 годом! 🎆</div>
    <div class="podium">
      ${sorted.map((o,i)=>`<div class="prow ${i===0?'first':''}">
        <span class="place">${['🥇','🥈','🥉','4'][i]}</span><span class="pname">${esc(o.n)}</span>
        <span class="pscore">${o.b} жет. · ${o.s} очк.</span></div>`).join('')}
    </div>
    ${win?`<div class="panel" style="text-align:center"><div class="big-answer">ТЕЛЕГРУППА ГОДА<br>${esc(win.n)}</div>
      <div class="foot-note">Грамота и дипломы номинаций — из печатного комплекта.</div></div>`:''}
    <div class="navline">
      <button class="btn ghost" onclick="screenMenu()">← Сетка вещания</button>
      <button class="btn gold" onclick="bigWin()">🎆 Ещё салюта!</button>
    </div>
  </div>`);
  bigWin();
}

/* ===== init ===== */
function init(){
  snowfall();
  if(S.setup&&T().length===4)screenMenu();else screenSetup();
}
init();

