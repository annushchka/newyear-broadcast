/* ===== GAME: фейерверки, барабан, летящие баллы, снегопад, комета ===== */

/* фейерверки на canvas */
let FXCV=null,FXCT=null,FXP=[],FXRUN=false;
function fxCanvas(){
  if(!FXCV){
    FXCV=document.createElement('canvas');FXCV.id='fxCanvas';
    document.body.appendChild(FXCV);
    FXCT=FXCV.getContext('2d');
    window.addEventListener('resize',()=>{FXCV.width=innerWidth;FXCV.height=innerHeight;});
    FXCV.width=innerWidth;FXCV.height=innerHeight;
  }
  return FXCV;
}
function firework(nBursts=1){
  fxCanvas();
  if(!FXRUN){FXRUN=true;fxLoop();}
  for(let i=0;i<nBursts;i++)setTimeout(()=>{
    const x=Math.random()*FXCV.width, y=FXCV.height*(.15+Math.random()*.4);
    const cols=[['#ffd44d','#ffe98f'],['#ff5a5a','#ff9a9a'],['#57e6d0','#aefcf2'],['#c78bff','#e2c8ff'],['#fff','#cfe3ff']][Math.floor(Math.random()*5)];
    for(let p=0;p<46;p++){
      const a=Math.PI*2*p/46, v=2+Math.random()*4.5;
      FXP.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:1,c:cols[p%2]});
    }
  },i*380);
}
function fxLoop(){
  if(!FXCT)return;
  FXCT.clearRect(0,0,FXCV.width,FXCV.height);
  FXP=FXP.filter(p=>p.life>0);
  FXP.forEach(p=>{
    p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.life-=.016;
    FXCT.globalAlpha=Math.max(p.life,0);
    FXCT.fillStyle=p.c;
    FXCT.beginPath();FXCT.arc(p.x,p.y,2.4,0,7);FXCT.fill();
  });
  FXCT.globalAlpha=1;
  if(FXP.length)requestAnimationFrame(fxLoop);
  else{FXRUN=false;FXCT.clearRect(0,0,FXCV.width,FXCV.height);}
}

/* летящий балл к карточке команды */
function scorePop(i,txt){
  const card=document.getElementById('score-'+i);
  if(!card)return;
  const r=card.getBoundingClientRect();
  const el=document.createElement('div');el.className='scorepop';el.textContent=txt;
  el.style.left=(r.left+r.width/2-30)+'px';el.style.top=(r.top-10)+'px';
  document.body.appendChild(el);setTimeout(()=>el.remove(),1100);
}

/* снегопад */
function snowfall(){
  const hues=['#ffffff','#cfe3ff','#ffe98f'];
  for(let i=0;i<34;i++){
    const s=document.createElement('div');s.className='snow';
    s.textContent=Math.random()<.3?'✦':'❄';
    s.style.left=Math.random()*100+'vw';
    s.style.animationDuration=(8+Math.random()*10)+'s';
    s.style.animationDelay=(Math.random()*10)+'s';
    s.style.fontSize=(11+Math.random()*18)+'px';
    s.style.color=hues[i%3];
    s.style.opacity=.35+Math.random()*.5;
    document.body.appendChild(s);
  }
  const tr=document.createElement('div');tr.className='trees';
  const pts=[[2,60],[14,90],[30,70],[46,100],[62,80],[78,95],[92,65]];
  tr.innerHTML=pts.map((p,i)=>`<span style="left:${p[0]}vw;height:${p[1]}px;border-width:0 ${p[1]*0.55}px ${p[1]}px ${p[1]*0.55}px;opacity:${.3+i*.08}"></span>`).join('');
  document.body.appendChild(tr);
  const cm=document.createElement('div');cm.className='comet';
  document.body.appendChild(cm);
}

/* барабан «Поле чудес» */
const WHEEL=[{t:'1000',c:'#ffd44d',v:100},{t:'150',c:'#4a9fe8',v:15},{t:'ПРИЗ',c:'#c78bff',v:0,prize:1},
 {t:'300',c:'#ff5a5a',v:30},{t:'БАНКРОТ',c:'#444c5c',v:0,zero:1},{t:'500',c:'#57e6d0',v:50},
 {t:'200',c:'#e8862e',v:20},{t:'×2',c:'#1f9d55',v:0,x2:1}];
let WHEEL_AR=0,WHEEL_SPINNING=false;
function buildWheel(){
  const cv=document.getElementById('drum');
  if(!cv)return;
  const R=cv.width/2;
  const ctx=cv.getContext('2d');
  const a0=-Math.PI/2, step=Math.PI*2/WHEEL.length;
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.save();
  ctx.translate(R,R);ctx.rotate(WHEEL_AR);
  WHEEL.forEach((w,i)=>{
    const a1=a0+i*step,a2=a1+step;
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R-4,a1,a2);ctx.closePath();
    ctx.fillStyle=w.c;ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;ctx.stroke();
    ctx.save();
    ctx.translate(Math.cos(a1+step/2)*(R*.62),Math.sin(a1+step/2)*(R*.62));
    ctx.rotate(a1+step/2+Math.PI/2);
    ctx.fillStyle=(w.prize||w.x2)?'#fff':'#241200';
    ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(w.t,0,0);
    ctx.restore();
  });
  /* центр */
  ctx.beginPath();ctx.arc(0,0,R*.22,0,7);ctx.fillStyle='#1b3a6b';ctx.fill();
  ctx.strokeStyle='#ffd44d';ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle='#ffd44d';ctx.font='bold 20px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('СССР-1',0,0);
  ctx.restore();
}
function spinWheel(cb){
  if(WHEEL_SPINNING)return;
  WHEEL_SPINNING=true;
  SYNTH.fx('spin');
  const start=WHEEL_AR, turns=5+Math.random()*3;
  const target=WHEEL_AR+turns*Math.PI*2+Math.random()*Math.PI*2;
  const t0=performance.now(), dur=3200+Math.random()*900;
  const cv=document.getElementById('drum');
  function frame(now){
    const p=Math.min((now-t0)/dur,1);
    const ease=1-Math.pow(1-p,3);
    WHEEL_AR=start+(target-start)*ease;
    buildWheel();
    if(p<1)requestAnimationFrame(frame);
    else{
      WHEEL_SPINNING=false;
      /* какой сектор под стрелкой (сверху, −90°) */
      let ang=((-Math.PI/2)-WHEEL_AR)%(Math.PI*2);if(ang<0)ang+=Math.PI*2;
      const idx=Math.floor(ang/(Math.PI*2/WHEEL.length))%WHEEL.length;
      cb(WHEEL[idx]);
    }
  }
  requestAnimationFrame(frame);
}

