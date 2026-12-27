import { Clock, experiment, validate } from './physics.js';
import { drawTrack, drawLedger, drawHistory, signed } from './paint.js';

const $ = id => document.getElementById(id);
const icons = {
  book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  download:'M12 3V15M7 10L12 15 17 10M4 15V20H20V15',
  play:'M6 4L20 12 6 20Z', pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
  next:'M5 5L15 12 5 19ZM19 5V19', prev:'M19 5L9 12 19 19ZM5 5V19',
  layers:'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17',
  reset:'M4 10A8.5 8.5 0 1 1 5 17M4 4V10H10',
  rewind:'M4 5V19M20 6L12 12 20 18ZM12 6L5 12 12 18Z',
  target:'M12 1V6M12 18V23M1 12H6M18 12H23M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
  check:'M4 12L9 17 20 6', close:'M5 5L19 19M5 19L19 5', right:'M1 12H22M16 6L22 12 16 18'
};
function icon(name) {
  const fill=['play','pause','prev','next'].includes(name)?'currentColor':'none';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
for (const el of document.querySelectorAll('[data-i]')) el.innerHTML=icon(el.dataset.i);
const cfg=await (await fetch('./experiment.json')).json();
const ctl=cfg.control, clock=new Clock(cfg.clock);
const pad=n=>String(n).padStart(2,'0');
const mass=$('mass'), range=$('range'), cursor=$('cursor');
let run, old=null, masked=false, targets=[];
const changes=[];
$('massName').textContent=ctl.name;
for(const el of [range,mass]) Object.assign(el,{min:ctl.min,max:ctl.max,step:ctl.step});
cursor.max=cfg.clock.steps;
$('end').textContent=(cfg.clock.steps*cfg.clock.dt).toFixed(2)+' s';

for(let m=ctl.min;m<=ctl.max;m++){
  const button=document.createElement('button');
  button.type='button';
  button.value=m;
  button.setAttribute('aria-label','总质量 '+m+' kg');
  button.title='底座 '+ctl.base+' kg + 配重 '+(m-ctl.base)+' kg';
  let plates='';
  for(let j=1;j<m;j++) plates+=`<rect x="4" y="${17-3*j}" width="20" height="2" rx="1"/>`;
  button.innerHTML=`<svg viewBox="0 0 28 23" aria-hidden="true" fill="currentColor"><rect x="1" y="17" width="26" height="6" rx="2"/>${plates}</svg>${m}`;
  button.onclick=()=>begin(m,'plate');
  $('tiles').append(button);
}
function fill(el) {
  el.style.setProperty('--fill',((el.value-el.min)/(el.max-el.min)*100)+'%');
}
function message(error) {
  $('error').textContent=error;
  mass.setAttribute('aria-invalid',String(Boolean(error)));
}
function vector(id,v) {
  const direction=v<0?-1:1, length=Math.max(10,Math.abs(v)*5);
  const arrow=v===0?'<circle cx="21" cy="7" r="3" fill="currentColor"/>':
    `<path d="M1 7H${length}M${length-5} 3L${length} 7L${length-5} 11" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.4" fill="none"/>`;
  const el=$(id);
  el.className=id[0];
  if(v===null){el.textContent='？';return;}
  el.innerHTML=`<svg viewBox="0 0 42 14" aria-hidden="true" style="transform:scaleX(${direction})">${arrow}</svg>${signed(v)}`;
}
function updateProbe() {
  const hit=run.events[0], v=run.probe;
  $('probe').textContent=masked?'?':signed(v);
  $('cover').textContent=masked?'看答案':'先预测';
  $('cover').setAttribute('aria-pressed',String(masked));
  $('sign').textContent=masked?'预测中':v>0?'向右 →':v<0?'← 反向':'静止';
  $('compare').textContent=old?
    `上次 #${pad(old.id)}　${old.initial.bodies[1].mass} kg　${signed(old.probe)} m/s`:
    '改变右车质量后，可对照上次读数';
  vector('a0',hit.incoming[0].v); vector('a1',masked?null:hit.outgoing[0].v);
  vector('b0',hit.incoming[1].v); vector('b1',masked?null:hit.outgoing[1].v);
  $('legend').innerHTML='<b class="a">A 车</b><b class="b">B 车</b> #'+pad(run.id)+
    (old?'<span></span> 上次 #'+pad(old.id):'');
}

function begin(m,source) {
  const error=validate(ctl,m);
  message(error);
  if(error)return;
  if(source==='reset'){
    clock.rate=cfg.clock.rate;
    $('rate').value=clock.rate;
    masked=false;
  }
  old=run??null;
  const id=(old?.id??0)+1;
  changes.push({id,source,fromStep:clock.step,fromMass:old?.initial.bodies[1].mass??null,mass:m});
  run=experiment(cfg,m,id,changes);
  clock.seek(0);
  mass.value=m;
  range.value=m;
  fill(range);
  for(const item of $('tiles').children) item.setAttribute('aria-pressed',String(Number(item.value)===m));
  $('trial').textContent='实验 '+pad(id);
  const t=run.events[0].time;
  $('contact').textContent='接触 '+t.toFixed(2)+' s';
  $('contact').title='跳至首个碰后步';
  const ratio=t/run.frames.at(-1).time;
  $('contact').style.left=`calc(${ratio*100}% + ${8-ratio*16}px)`;
  updateProbe();
  render();
}

function render() {
  const frame=run.frames[clock.step], hit=run.events[0];
  if(masked&&frame.eventCount){masked=false;updateProbe();}
  $('phase').textContent=frame.eventCount?'碰后':'碰前';
  $('time').textContent=frame.time.toFixed(2);
  $('step').textContent='步 '+pad(clock.step)+' / '+cfg.clock.steps;
  cursor.value=clock.step; fill(cursor);
  cursor.setAttribute('aria-valuetext',frame.time.toFixed(2)+' 秒，第 '+clock.step+' 步');
  const text=clock.playing?'暂停':clock.step===cfg.clock.steps?'重播':'播放';
  $('play').setAttribute('aria-label',text);
  $('play').innerHTML='<i>'+icon(clock.playing?'pause':'play')+'</i><span>'+text+'</span>';
  $('prev').disabled=clock.step===0;
  $('next').disabled=clock.step===cfg.clock.steps;
  for(const [id,total,error] of [['totalP',frame.momentum,frame.dP],['totalK',frame.energy,frame.dK]]){
    const pass=Math.abs(error)<=1e-6;
    $(id).textContent='合计 '+total.toFixed(2)+' · '+(pass?'守恒':'异常');
    $(id).classList.toggle('fail',!pass);
  }
  $('count').textContent=frame.eventCount+' 次';
  $('checks').innerHTML='Δp = '+frame.dP.toExponential(2)+' kg·m/s<br>ΔK = '+frame.dK.toExponential(2)+' J';
  const log=$('logBody');
  if(!frame.eventCount){
    log.innerHTML='<p>尚未接触。点时间轴上的「接触」查看碰后第一步。</p><p>向右为正，竖线标记碰前值。</p>';
  }else{
    log.innerHTML=`<button id="locate">${hit.time.toFixed(3)} s · ${hit.ids.join(' ↔ ')} · 第 ${hit.step} 步</button>
      <div>接触点 ${hit.x.toFixed(2)} m　冲量 ${hit.impulse.toFixed(2)} N·s</div>`+
      hit.ids.map((id,i)=>`<div>${id}　${signed(hit.incoming[i].v)} → ${signed(hit.outgoing[i].v)} m/s</div>`).join('');
    $('locate').onclick=()=>seek(hit.step);
  }
  paint();
}
function paint(){
  const frame=run.frames[clock.step];
  targets=drawTrack($('track'),cfg,frame);
  drawLedger($('momentum'),frame,run.frames[0],true);
  drawLedger($('energy'),frame,run.frames[0],false);
  drawHistory($('history'),run,old,clock.step,masked);
}
function cartAt(event) {
  return targets.findIndex(b=>Math.abs(event.offsetX-b.x)<=b.half&&event.offsetY>=b.top&&event.offsetY<=b.bottom);
}
$('track').onpointermove=event=>{$('track').style.cursor=cartAt(event)<0?'default':'pointer';};
$('track').onclick=event=>{
  const car=cartAt(event);
  if(car>=0) seek(run.events[0].step-1+car);
};
function seek(n){clock.seek(n);render();}
function toggle(){
  if(clock.playing) clock.playing=false;
  else clock.play(performance.now());
  render();
}
function animate(now){
  if(clock.playing){
    const before=clock.step;
    clock.tick(now);
    if(clock.step!==before)render();
  }
  requestAnimationFrame(animate);
}
$('play').onclick=toggle;
$('next').onclick=()=>seek(clock.step+1);
$('prev').onclick=()=>seek(clock.step-1);
$('contact').onclick=()=>seek(run.events[0].step);
$('rewind').onclick=()=>seek(0);
$('rate').onchange=e=>{clock.rate=Number(e.target.value);};
cursor.oninput=()=>seek(Number(cursor.value));
range.oninput=()=>begin(Number(range.value),'slider');
mass.onfocus=()=>{if(clock.playing)toggle();};
mass.oninput=()=>message(validate(ctl,mass.value));
mass.form.onsubmit=e=>{
  e.preventDefault();
  const error=validate(ctl,mass.value);
  if(error){message(error);mass.focus();return;}
  begin(Number(mass.value),'number');
};
$('cover').onclick=()=>{
  masked=!masked;
  if(masked) clock.seek(0);
  updateProbe();render();
};
$('reset').onclick=()=>begin(cfg.bodies[1].mass,'reset');
$('help').onclick=()=>{if(clock.playing)toggle();$('guide').showModal();};
$('close').onclick=()=>$('guide').close();
document.addEventListener('keydown',e=>{
  if($('guide').open||e.target.closest('input,select')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault(); seek(clock.step+(e.key==='ArrowRight'?1:-1));
  }else if(e.code==='Space'&&!e.target.closest('button')){
    e.preventDefault();toggle();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&clock.playing)toggle();});
$('save').onclick=()=>{
  const frame=run.frames[clock.step];
  const raw={schema:1,current:frame,elapsedEvents:run.events.slice(0,frame.eventCount),
    rate:clock.rate,playing:clock.playing,run,previous:old};
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(raw,null,2)],{type:'application/json'}));
  link.download='track-'+pad(run.id)+'-'+pad(clock.step)+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
begin(cfg.bodies[1].mass,'load');
new ResizeObserver(paint).observe(document.querySelector('.layout'));
window.addEventListener('resize',paint);
requestAnimationFrame(animate);
