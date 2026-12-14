/* ===== рендер сегмента ===== */
function renderSeg(s){
 const box=`<div class="wrap"><div class="hdr"><span class="logo">СССР-1</span><span class="live">В ЭФИРЕ</span>
   <span class="clock mono">${s.tm}</span></div>${teamsBar(true)}`;
 switch(s.type){

 case 'intro': case 'choir': case 'ad': {
  h(box+segHeader(s)+`<div class="panel">
    <div class="timer-box"><span class="timer-digits">0:00</span><div class="bar"><div></div></div>
      <button class="btn" onclick="timer(${s.type==='ad'?300:(s.type==='choir'?30:10)},this.closest('.panel'))">Пуск</button>
      <button class="btn ghost" onclick="timer(${s.type==='ad'?300:(s.type==='choir'?30:10)},this.closest('.panel'))">Заново</button></div>
    ${s.type==='intro'?T().map((t,i)=>`<div class="row open"><span class="rn">${i+1}</span><span class="rv">${esc(t)}</span><span class="rpts">10 сек</span></div>`).join(''):''}
    ${s.type==='ad'?'<div class="foot-note">'+s.foot+'</div>':''}
    ${trackNote(s.track)}
  </div>`+navBar(s));
  if(s.type==='choir')confetti(60);
  break;}

 case 'styles': case 'draw': case 'pant': {
  const list=s.type==='styles'?s.styles.map(x=>[x[0],x[1]]):s.type==='draw'?s.films.map(x=>[x,'']):s.themes.map(x=>[x,'']);
  const tsec=s.type==='styles'?120:s.type==='draw'?90:60;
  h(box+segHeader(s)+`<div class="panel">
    <div class="timer-box"><span class="timer-digits">0:00</span><div class="bar"><div></div></div>
      <button class="btn" onclick="timer(${tsec},this.closest('.panel'))">Пуск</button></div>
    <div class="rows" id="flashzone"></div>
    ${trackNote(s.track)}
  </div>`+navBar(s));
  window._flash=list; window._fi=0;
  showFlash(s);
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
    <div class="timer-box"><span class="timer-digits">2:00</span><div class="bar"><div></div></div>
      <button class="btn" onclick="timer(120,this.closest('.panel'))">Пуск 2:00</button></div>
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
  h(box+segHeader(s)+`<div class="panel" id="mb"></div>`+navBar(s));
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
  h(box+segHeader(s)+`<div class="panel">
    <div class="timer-box"><span class="timer-digits">1:30</span><div class="bar"><div></div></div>
      <button class="btn" onclick="timer(90,this.closest('.panel'))">Пуск 1:30</button></div>
    <div class="rows">${s.gifts.map((g,i)=>`<div class="row hidden-ans" onclick="this.classList.add('open')">
      <span class="rn">${i+1}</span><span class="rv">${esc(g)}</span><span class="rpts">дар</span></div>`).join('')}</div>
    ${trackNote(s.track)}
  </div>`+navBar(s));
  break;}
 }
}

/* стили / рисование / пантомима — карточка за карточкой */
function showFlash(s){
  const z=document.getElementById('flashzone');const list=window._flash;
  if(window._fi>=list.length){
    z.innerHTML='<div class="foot-note">Все карточки сыграны.</div>';return;}
  const [t,sub]=list[window._fi];
  z.innerHTML=`<div class="flash"><div class="fr">КАРТОЧКА ${window._fi+1} ИЗ ${list.length}</div>
    <div class="ft">${esc(t)}</div>${sub?`<div class="fs">${esc(sub)}</div>`:''}</div>
    <div style="display:flex;gap:10px;margin-top:12px">
      <button class="btn" onclick="window._fi++;showFlash()">Следующая карточка →</button></div>`;
}

/* сто к одному */
function renderStoQ(s){
  const b=document.getElementById('stobox');
  if(window._sq>=s.questions.length){b.innerHTML='<div class="foot-note">Блок пройден. Жетон — лучшей команде блока.</div>';return;}
  const q=s.questions[window._sq];
  b.innerHTML=`<div class="round-tab">ВОПРОС ${window._sq+1} ИЗ ${s.questions.length}</div>
   <div class="qline">${esc(q.q)}</div>
   <div class="rows">${q.a.map((a,i)=>`<div class="row hidden-ans" onclick="this.classList.add('open')">
     <span class="rn">${i+1}</span><span class="rv">${esc(a[0])}</span><span class="rpts">${a[1]}</span></div>`).join('')}</div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">очки команде:</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},10);toast('+10 → '+(T()[${i}]||''))">${esc(t)} +10</button>`).join('')}</div>
   <div style="margin-top:12px"><button class="btn gold" onclick="window._sq++;renderStoQ()">Следующий вопрос →</button></div>`;
}
/* мелодии */
function renderMel(s){
  const b=document.getElementById('melbox');
  if(window._mc>=s.cuts.length){b.innerHTML='<div class="foot-note">Мелодии сыграны. Жетон — команде с числом угаданных.</div>';return;}
  const c=s.cuts[window._mc],num=window._mc+1;
  b.innerHTML=`<div class="round-tab">НАРЕЗКА ${num} ИЗ ${s.cuts.length}${c.x2?' · ДВОЙНЫЕ ОЧКИ':''}</div>
   <div class="cutbar"><button class="btn gold" onclick="playCut(${num})">▶ Нарезка ${num}</button>
     <span class="foot-note">15–20 сек, затем «стоп». Первым поднял руку — отвечает.</span></div>
   <div style="margin-top:14px"><button class="btn ghost" onclick="showMelAns(${window._mc},this)">Показать ответ</button></div>
   <div id="melans${window._mc}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._mc++;renderMel()">Следующая мелодия →</button></div>`;
}
function showMelAns(i,btn){
  const c=SEG.find(x=>x.id==='s4').cuts[i];
  document.getElementById('melans'+i).innerHTML=`<div class="big-answer">${esc(c.t)}</div>`;
  btn.style.display='none';
}
/* загадки */
function renderRid(s){
  const b=document.getElementById('ridbox');
  if(window._ri>=s.rid.length){b.innerHTML='<div class="foot-note">НИИЧАВО закрыл смену. Жетон — за наибольшее число решений.</div>';return;}
  const r=s.rid[window._ri];
  b.innerHTML=`<div class="round-tab">ГОЛОВОЛОМКА ${window._ri+1} ИЗ ${s.rid.length}</div>
   <div class="qline">${esc(r.q)}</div>
   <div class="timer-box"><span class="timer-digits">2:00</span><div class="bar"><div></div></div>
     <button class="btn" onclick="timer(120,this.closest('.panel'))">Пуск 2:00</button></div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">балл команде:</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},1);toast('+1 → '+(T()[${i}]||''))">${esc(t)}</button>`).join('')}</div>
   <div style="margin-top:12px"><button class="btn ghost" id="ridbtn${window._ri}" onclick="document.getElementById('rida${window._ri}').innerHTML='<div class=\\'big-answer\\'>${esc(r.a)}</div>';this.style.display='none'">Показать решение</button></div>
   <div id="rida${window._ri}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._ri++;renderRid()">Следующая головоломка →</button></div>`;
}
/* термины */
function renderTerm(s){
  const b=document.getElementById('terbox');
  if(window._ti>=s.terms.length){b.innerHTML='<div class="foot-note">Все термины объяснены. Жетон — лучшему объяснению вечера.</div>';return;}
  const t=s.terms[window._ti];
  b.innerHTML=`<div class="round-tab">ТЕРМИН ${window._ti+1} ИЗ ${s.terms.length}</div>
   <div class="flash"><div class="ft">${esc(t.t)}</div>
     <div class="fs">Запрещено: ${t.b.map(esc).join(', ')}</div></div>
   <div class="timer-box"><span class="timer-digits">0:20</span><div class="bar"><div></div></div>
     <button class="btn" onclick="timer(20,this.closest('.panel'))">Пуск 20 сек</button></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap">
     <button class="btn red" onclick="const w=prompt('Кто сказал запретное? (номер команды 1–${T().length})');if(w)addPts(+w-1,-1)">Редиска! −1</button>
     <button class="btn ghost" onclick="document.getElementById('terex${window._ti}').innerHTML='<div class=\\'foot-note\\'>Образец: ${esc(t.ex)}</div>';this.style.display='none'">Показать образец объяснения</button>
   </div><div id="terex${window._ti}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._ti++;renderTerm()">Следующий термин →</button></div>`;
}
/* поле чудес */
function renderField(s){
  const b=document.getElementById('fw');
  if(window._fwd>=s.words.length){b.innerHTML='<div class="foot-note">Слова отгаданы. Жетон — за наибольшее число слов.</div>';return;}
  const w=s.words[window._fwd];
  window._hints=w.h; window._hi=0;
  b.innerHTML=`<div class="round-tab">СЛОВО ${window._fwd+1} ИЗ ${s.words.length} · ${w.w.length} БУКВ</div>
   <div class="letters">${w.w.split('').map((ch,i)=>`<div class="ltile" data-ch="${esc(ch)}" onclick="openLetter(this)">&nbsp;</div>`).join('')}</div>
   <div class="pickbar"><span style="color:var(--dim);font-size:13px;align-self:center">подсказка (−1 балл):</span>
     ${T().map((t,i)=>`<button class="pick" onclick="addPts(${i},-1);giveHint()">${esc(t)}</button>`).join('')}
   </div><div id="hintbox" class="foot-note"></div>
   <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
     <button class="btn gold" onclick="document.querySelectorAll('#fw .ltile').forEach(l=>openLetter(l))">Открыть всё слово (+3?)</button>
     <button class="btn" onclick="window._fwd++;renderField()">Следующее слово →</button></div>`;
}
function openLetter(el){if(el.classList.contains('open'))return;el.classList.add('open');el.textContent=el.dataset.ch;}
function giveHint(){
  const hb=document.getElementById('hintbox');
  if(window._hi<window._hints.length){hb.textContent='Подсказка: '+window._hints[window._hi];window._hi++;}
  else hb.textContent='Подсказки кончились.';
}
/* миллионер */
function renderMil(s){
  const b=document.getElementById('mb');
  if(window._mq>=s.qs.length){b.innerHTML='<div class="foot-note">Пять вопросов отработаны. Жетон — за число верных ответов.</div>';return;}
  const q=s.qs[window._mq];
  b.innerHTML=`<div class="round-tab">ВОПРОС ${window._mq+1} ИЗ ${s.qs.length}${q.x2?' · ДВОЙНОЙ':''}</div>
   <div class="qline">${esc(q.q)}</div>
   <div class="opts">${q.o.map((o,i)=>`<div class="opt" onclick="pickOpt(this,${i===q.r},${q.x2?2:1})">${'ABCD'[i]} — ${esc(o)}</div>`).join('')}</div>
   <div class="timer-box"><span class="timer-digits">0:20</span><div class="bar"><div></div></div>
     <button class="btn" onclick="timer(20,this.closest('.panel'))">Пуск 20 сек</button></div>
   <div style="margin-top:10px"><button class="btn" onclick="window._mq++;renderMil()">Следующий вопрос →</button></div>`;
}
function pickOpt(el,right,pts){
  document.querySelectorAll('.opt').forEach(o=>o.classList.remove('right','wrong'));
  el.classList.add(right?'right':'wrong');
  if(right){const w=prompt('Какая команда отвечает? (номер 1–'+T().length+')');if(w)addPts(+w-1,pts);toast('+'+pts+' → верно!');}
}
/* кинозал */
function renderCinema(s){
  const b=document.getElementById('cb');
  if(window._ci>=s.films.length){b.innerHTML='<div class="foot-note">Кинозал закрыт. Жетон — команде с наибольшим числом очков.</div>';return;}
  const f=s.films[window._ci];
  b.innerHTML=`<div class="round-tab">ОТРЫВОК ${window._ci+1} ИЗ ${s.films.length}</div>
   <div class="cutbar"><button class="btn gold" onclick="playFilm(${window._ci+1})">▶ Отрывок ${window._ci+1}</button>
     <span class="foot-note">20–30 сек. Если зал молчит — открывай подсказки.</span></div>
   <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
     ${f.h.map((hh,i)=>`<button class="btn ghost" onclick="showHintC(this,${['5','3','1'][i]},'${esc(hh).replace(/'/g,"\\'")}')">Подсказка ${i+1} (${['5','3','1'][i]} балл${['5','3','1'][i]==='5'?'':'а'})</button>`).join('')}
   </div><div id="cinhint${window._ci}" class="bonus-line"></div>
   <div class="timer-box"><span class="timer-digits">0:15</span><div class="bar"><div></div></div>
     <button class="btn" onclick="timer(15,this.closest('.panel'))">15 сек на ответ</button></div>
   <div style="margin-top:8px"><button class="btn ghost" onclick="document.getElementById('cinans${window._ci}').innerHTML='<div class=\\'big-answer\\'>${esc(f.t)}</div><div class=\\'foot-note\\' style=\\'text-align:center\\'>${esc(f.y)}</div>';this.style.display='none'">Показать фильм</button></div>
   <div id="cinans${window._ci}"></div>
   <div style="margin-top:12px"><button class="btn" onclick="window._ci++;renderCinema()">Следующий отрывок →</button></div>`;
}
function showHintC(btn,pts,txt){
  document.getElementById('cinhint'+window._ci).textContent='Подсказка: '+txt;
  const w=prompt('Команда, назвавшая фильм (номер 1–'+T().length+'), получает '+pts+' балл(а)');if(w)addPts(+w-1,+pts);
  btn.style.display='none';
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

/* ===== финал ===== */
function screenFinal(){
  stopTrack();playTrack(1);
  const bcnt=i=>Object.values(S.badges||{}).filter(v=>v===i).length;
  const sorted=T().map((t,i)=>({n:t,s:scr(i),b:bcnt(i)})).sort((a,b)=>b.b-a.b||b.s-a.s);
  const win=sorted[0];
  h(`<div class="wrap">
    <div class="rub">ЭФИР НЕ ПРЕРВАЛСЯ</div>
    <h1 class="k">В ЭФИРЕ — НОВЫЙ ГОД</h1>
    <div class="lead">Сигнал восстановлен. Все 15 программ сняты. Канал «СССР-1» поздравляет телезрителей с наступающим 2027 годом!</div>
    <div class="podium">
      ${sorted.map((o,i)=>`<div class="prow ${i===0?'first':''}">
        <span class="place">${['1','2','3','4'][i]}</span><span class="pname">${esc(o.n)}</span>
        <span class="pscore">${o.b} жет. · ${o.s} очк.</span></div>`).join('')}
    </div>
    ${win?`<div class="panel" style="text-align:center"><div class="big-answer">ТЕЛЕГРУППА ГОДА<br>${esc(win.n)}</div>
      <div class="foot-note">Грамота и дипломы номинаций — из печатного комплекта.</div></div>`:''}
    <div class="navline">
      <button class="btn ghost" onclick="screenMenu()">← Сетка вещания</button>
      <button class="btn" onclick="confetti()">Ещё конфетти</button>
    </div>
  </div>`);
  confetti(120);
}

/* ===== init ===== */
function init(){
  for(let i=0;i<26;i++){const s=document.createElement('div');s.className='snow';
    s.textContent='❄';s.style.left=Math.random()*100+'vw';
    s.style.animationDuration=(7+Math.random()*9)+'s';
    s.style.animationDelay=(Math.random()*9)+'s';
    s.style.fontSize=(12+Math.random()*16)+'px';document.body.appendChild(s);}
  if(S.setup&&T().length===4)screenMenu();else screenSetup();
}
init();
