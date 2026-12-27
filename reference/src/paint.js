const mono = 'Menlo,Consolas,monospace';
const colors = ['#078ba8','#e57521'];
const light = ['#47e1ff','#ffb452'];
const ticks = '#5b6f8b';
export const signed = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);

function setup(canvas) {
  const {width:w, height:h} = canvas.getBoundingClientRect();
  const x = Math.round(w * devicePixelRatio), y = Math.round(h * devicePixelRatio);
  if (canvas.width !== x || canvas.height !== y) { canvas.width = x; canvas.height = y; }
  const c = canvas.getContext('2d');
  c.setTransform(x / w, 0, 0, y / h, 0, 0);
  c.clearRect(0, 0, w, h);
  return [c, w, h];
}
function rect(c,x,y,w,h,fill,r=0) {
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle = fill; c.fill();
}
function line(c,x,y,xx,yy,color,width=1) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(xx,yy);
  c.lineWidth=width; c.strokeStyle=color; c.stroke();
}
function dot(c,x,y,r,fill) {
  c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fillStyle=fill; c.fill();
}
function polygon(c,points,fill) {
  c.beginPath();
  for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  c.closePath(); c.fillStyle=fill; c.fill();
}
function label(c,s,x,y,color,size,anchor='center',bold=false) {
  c.font=(bold?'600 ':'')+size+'px '+mono;
  c.textAlign=anchor; c.textBaseline='middle'; c.fillStyle=color;
  c.fillText(s,x,y);
}
function metal(c,y,h,...stops) {
  const g=c.createLinearGradient(0,y,0,y+h);
  stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
  return g;
}

// The outer edges of the two bumpers are the two physical faces, 120 drawing units apart.
function cart(c, x, y, width, body, i) {
  const hot = i === 1;
  const hi=hot?'#ffe6a9':'#bdf7ff', mid=hot?'#ffa52c':'#39d6f6';
  const lo=hot?'#c34b0a':'#007daa', ink=hot?'#733109':'#00425e';
  c.save(); c.translate(x,y); c.scale(width/120,Math.min(width/120,1.24));
  c.shadowColor='#020c1c99'; c.shadowBlur=7;
  rect(c,-48,-21,96,13,'#071326',4);
  c.shadowBlur=0;
  // Recessed plunger and rubber contact shoe
  for (const sign of [-1,1]) {
    c.save(); c.scale(sign,1);
    rect(c,48,-38,10,10,metal(c,-38,10,'#d8e6fa','#506786','#223958'));
    rect(c,55,-43,5,20,'#899fba',2);
    rect(c,57,-43,3,20,'#455975',1);
    c.restore();
  }
  rect(c,-51,-51,102,36,lo,7);
  rect(c,-51,-52,102,33,metal(c,-52,33,hi,mid,mid,mid),6);
  rect(c,-47,-51,94,2,hi,1);
  rect(c,-47,-46,24,22,ink,4);
  label(c,body.id,-35,-34,hi,17,'center',true);
  if(width>=80) {
    label(c,body.mass+' kg',7,-34,'#102138',Number.isInteger(body.mass)?14:12,'center',true);
    for(let j=0;j<3;j++) line(c,37,-40+5*j,44,-40+5*j,lo,2);
  } else {
    label(c,String(body.mass),11,-34,'#102138',Number.isInteger(body.mass)?21:17,'center',true);
  }
  rect(c,-40,-56,80,5,ink,2);
  for(let m=0;m<body.mass-1;m++) {
    const y0=-56-8*(m+1);
    const w=70*Math.min(1,body.mass-1-m);
    rect(c,-w/2,y0,w,8,metal(c,y0,8,hi,mid,lo),2);
    rect(c,-w/2+3,y0+1,w-6,1.5,hi);
    if(w>40) for(const s of [-1,1]) rect(c,s*24-2,y0+1,4,6,ink,1);
  }
  for (const p of [-32,32]) {
    dot(c,p,-13,13,'#071527'); dot(c,p,-13,10,metal(c,-23,20,'#deebff','#798eaa','#334965'));
    dot(c,p,-13,7.5,'#17283c'); dot(c,p,-13,4.8,mid); dot(c,p,-13,2.2,ink);
  }
  c.restore();
}

export function drawTrack(canvas, cfg, frame) {
  const [c,w,h]=setup(canvas), small=w<540||h<260;
  const {min,max,major,minor}=cfg.track, u=w/(max-min);
  const X=v=>(v-min)*u;
  const rail=Math.round(.708*h), row=Math.round(.32*h), strip=small?10:14;
  for(let j=0;j<=Math.round((max-min)/minor);j++){
    const x=X(min+j*minor);
    line(c,x,0,x,h,'#91c5ff09');
  }
  for(let y=rail;y>0;y-=u/2) line(c,0,y,w,y,'#a8cdff0c');
  for(let j=Math.ceil(min);j<=max;j+=major){
    const x=X(j);
    line(c,x,0,x,h,'#aacffe14');
    for(let y=rail-u;y>0;y-=u) {
      line(c,x-2,y,x+2,y,'#a2cdf62b');
      line(c,x,y-2,x,y+2,'#a2cdf62b');
    }
  }
  rect(c,0,rail,w,strip,metal(c,rail,strip,'#e0eefc','#92a8c3','#516780','#213959','#617894'));
  line(c,0,rail+.5,w,rail+.5,'#f0f8ff');
  line(c,0,rail+strip,w,rail+strip,'#091323',2);
  const baseline=rail+strip+(h<260?10:17);
  for(let j=Math.ceil(min);j<=max;j+=major){
    const x=X(j);
    dot(c,x,rail+strip*.55,small?1.4:2,'#1b3047');
    line(c,x,baseline,x,baseline+10,'#b1c4e0',1.4);
    for(let k=1;k<major/minor;k++) {
      const at=X(j+minor*k);
      line(c,at,baseline,at,baseline+5,'#7187a7');
    }
    if(!small||j%2===0) label(c,j,x,baseline+23,'#c4d5ef',small?11:13);
  }
  label(c,'x (m)   → +',w/2,h-(h<260?8:15),'#adc3de',small?10:12);
  const gap=(frame.bodies[1].x-frame.bodies[0].x)*u;
  const separate=Math.max(0,((small?85:112)-gap)/2);
  const targets=[];
  frame.bodies.forEach((b,i)=>{
    const x=X(b.x), color=light[i], dir=Math.sign(b.v);
    const dx=dir*Math.max(small?13:16,Math.abs(b.v)*u*.16);
    const top=rail-Math.min(b.length*u/120,1.24)*(56+Math.ceil(b.mass-1)*8);
    c.setLineDash([3,4]); line(c,x,row+6,x,top-3,color+'99'); c.setLineDash([]);
    if(dir!==0){
      const tip=x+dx, half=small?4:6;
      line(c,x,row,tip-dir*half,row,color,small?2:3);
      polygon(c,[tip,row,tip-dir*half*1.8,row-half,tip-dir*half*1.8,row+half],color);
      dot(c,x,row,small?2.5:3.5,color);
    }else{
      dot(c,x,row,5,color); dot(c,x,row,2,'#132641');
    }
    const textX=Math.min(w-(small?38:58),Math.max(small?38:58,x+(i?separate:-separate)));
    label(c,signed(b.v)+' m/s',textX,row-(small?16:22),color,small?12:17,'center',true);
    cart(c,x,rail,b.length*u,b,i);
    targets.push({x,half:b.length*u/2,top:Math.min(top,rail-40),bottom:rail+2});
    line(c,x,rail,x,baseline,color,2);
    const r=small?4:5;
    polygon(c,[x,baseline+r,x+r,baseline,x,baseline-r,x-r,baseline],i?'#ff8533':'#00efff');
    if(b.length*u<80) label(c,b.id+' '+b.mass+' kg',textX,top-11,color,11,'center',true);
  });
  return targets;
}

export function drawLedger(canvas, frame, initial, momentum) {
  const [c,w,h]=setup(canvas), compact=w<420;
  const left=27, right=w-(compact?66:86), top=8, bottom=h-27;
  const min=momentum?-8:0, max=momentum?20:36;
  const X=v=>left+(right-left)*(v-min)/(max-min);
  const delta=momentum?4:6;
  for(let v=min;v<=max;v+=delta) {
    const x=X(v);
    line(c,x,top-3,x,bottom+5,v===0?'#627793':'#e0e7ef',v===0?1.5:1);
    label(c,v<0?'−'+(-v):String(v),x,h-11,ticks,compact?10:11);
  }
  const key=momentum?'p':'k';
  frame[key].forEach((v,i)=>{
    const y=top+(bottom-top)*(.25+.5*i);
    const x=X(v), zero=X(0), prev=X(initial[key][i]);
    const thick=compact?13:16;
    label(c,i?'B':'A',7,y,colors[i],14,'center',true);
    rect(c,left,y-thick/2,right-left,thick,'#dae4f15c',3);
    rect(c,Math.min(zero,x),y-thick/2,Math.abs(x-zero),thick,colors[i],2);
    rect(c,prev-2.5,y-thick/2-2,5,thick+4,'#31445a',1);
    rect(c,prev-1.5,y-thick/2-1,3,thick+2,'#fff',1);
    // Endpoint of the live bar, including a negative or exactly zero value.
    dot(c,x,y,4,i?'#a94804':'#005f86');
    label(c,momentum?signed(v):v.toFixed(2),w-1,y,'#162943',compact?13:16,'right',true);
  });
}
export function drawHistory(canvas, run, old, step, hidden) {
  const [c,w,h]=setup(canvas), end=run.frames.at(-1).time;
  const X=t=>32+(w-62)*t/end, Y=p=>9+(20-p)*(h-35)/28;
  for(let p=-8;p<=20;p+=4){
    line(c,X(0),Y(p),X(end),Y(p),p?'#e1e8f2':'#98aac3');
    label(c,p,22,Y(p),ticks,11,'right');
  }
  for(let k=0;k<=6;k++){
    const t=k*end/6;
    label(c,t.toFixed(1)+(k===6?' s':''),X(t),h-9,ticks,11);
  }
  function trace(data, prior) {
    const t=data.events[0].time;
    data.frames[0].p.forEach((p,i)=>{
      const out=data.frames.at(-1).p[i];
      c.beginPath(); c.moveTo(X(0),Y(p)); c.lineTo(X(t),Y(p));
      if(!hidden){ c.lineTo(X(t),Y(out)); c.lineTo(X(end),Y(out)); }
      c.lineWidth=prior?1.8:2.4; c.strokeStyle=prior?['#729cb3','#b58561'][i]:colors[i];
      c.setLineDash(prior?[5,4]:[]); c.stroke(); c.setLineDash([]);
    });
  }
  if(old)trace(old,true);
  trace(run,false);
  const now=run.frames[step], x=X(now.time);
  line(c,x,4,x,h-23,'#223551',1.3);
  now.p.forEach((p,i)=>dot(c,x,Y(p),4,colors[i]));
}
