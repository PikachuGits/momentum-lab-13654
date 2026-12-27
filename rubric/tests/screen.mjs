import assert from 'node:assert/strict';
import {spec, solution} from './analytic.mjs';

// Inspect real raster output from a full-page Chromium PNG, not renderer-provided coordinates.
// Text measurement is supplementary. It observes native fillText calls without changing drawing.
export async function watchText(page){
  await page.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype;
    const draw=proto.fillText,clear=proto.clearRect;
    window.labelBounds={};
    proto.clearRect=function(...args) {
      if(this.canvas.id)window.labelBounds[this.canvas.id]=[];
      return clear.apply(this,args);
    };
    proto.fillText=function(s,x,y,...args){
      const id=this.canvas.id;
      if(id){
        const g=this.measureText(s), mat=this.getTransform();
        const rect=this.canvas.getBoundingClientRect();
        const a=new DOMPoint(x-g.actualBoundingBoxLeft,y-g.actualBoundingBoxAscent).matrixTransform(mat);
        const b=new DOMPoint(x+g.actualBoundingBoxRight,y+g.actualBoundingBoxDescent).matrixTransform(mat);
        const k=rect.width/this.canvas.width,l=rect.height/this.canvas.height;
        window.labelBounds[id].push({s:String(s),x:a.x*k,y:a.y*l,right:b.x*k,bottom:b.y*l});
      }
      return draw.call(this,s,x,y,...args);
    };
  });
}

export async function screen(page,screenshot,m,step,oldMass){
  const expected=solution(m,step);
  const data=await page.evaluate(async ({png,expected,render,oldMass,prior})=>{
    const buffer=Uint8Array.from(atob(png),s=>s.charCodeAt(0));
    const img=await createImageBitmap(new Blob([buffer],{type:'image/png'}));
    const c=new OffscreenCanvas(img.width,img.height).getContext('2d');
    c.drawImage(img,0,0);
    const pixels=c.getImageData(0,0,img.width,img.height).data;
    const scale=devicePixelRatio;
    const find=id=>document.getElementById(id);
    function box(id){
      const {width:w,height:h,x,y}=find(id).getBoundingClientRect();
      return {w,h,x:x+scrollX,y:y+scrollY};
    }
    function check(ok,msg){if(!ok)throw Error(msg);}
    check(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow');
    const rects={};
    for(const id of ['track','mass','probe','a0','a1','b0','b1','momentum','trial','time','tiles','totalP']){
      const r=rects[id]=box(id);
      check(r.w>0&&r.h>0&&r.x>=0&&r.x+r.w<=innerWidth+.01&&r.y>=0&&r.y+r.h<=innerHeight+.01,'viewport '+id);
    }
    let labels=0;
    const overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.x,b.x)+.5&&Math.min(a.bottom,b.bottom)>Math.max(a.y,b.y)+.5;
    for(const [id,list] of Object.entries(window.labelBounds)){
      const r=box(id);
      check(list.length>0,id+' missing labels');
      list.forEach((a,i)=>{
        labels++;
        check(a.x>=-1&&a.right<=r.w+1&&a.y>=-1&&a.bottom<=r.h+1,id+' clipped '+JSON.stringify(a));
        for(const b of list.slice(0,i))check(!overlap(a,b),id+' labels '+a.s+' and '+b.s);
      });
    }
    for(const parent of document.querySelectorAll('.buttons,.line,.sceneHead,.vectorRow,form,.heading,.tools,.options,.strip')){
      const list=[...parent.children].map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
      list.forEach((a,i)=>list.slice(0,i).forEach(b=>check(!overlap(a,b),'overlap '+parent.className)));
    }
    const metrics=[];
    function matches(id,color,yMin,yMax,tolerance=0,xMin=0,xMax=Infinity){
      const r=box(id),hits=[];
      for(let y=Math.ceil((r.y+yMin)*scale-.5);y<(r.y+yMax)*scale-.5;y++){
        for(let x=Math.ceil((r.x+xMin)*scale-.5);x<(r.x+Math.min(r.w,xMax))*scale-.5;x++){
          const k=(img.width*y+x)*4;
          if(Math.abs(pixels[k]-color[0])<=tolerance&&Math.abs(pixels[k+1]-color[1])<=tolerance&&Math.abs(pixels[k+2]-color[2])<=tolerance)
            hits.push([(x+.5)/scale-r.x,(y+.5)/scale-r.y]);
        }
      }
      return hits;
    }
    function mark(id,key,rgb,x,y){
      const hit=matches(id,rgb,y-8,y+8);
      check(hit.length>=6,key+' missing on '+id);
      const [cx,cy]=[0,1].map(i=>hit.reduce((s,p)=>s+p[i],0)/hit.length);
      const delta=Math.hypot(cx-x,cy-y);
      metrics.push({key,target:[x,y],png:[cx,cy],pixels:hit.length,delta});
    }
    const t=render.track, r=rects.track;
    const unit=r.w/(render.world[1]-render.world[0]);
    const y=Math.round(t.railRatio*r.h)+t.diamondOffset[r.h<260?1:0];
    const arrows=[];
    for(let i=0;i<2;i++){
      const id=i?'B':'A', x=(expected.x[i]-render.world[0])*unit;
      mark('track',id+'.x',i?[255,133,51]:[0,239,255],x,y);
      const row=Math.round(r.h*t.arrowRatio);
      const hit=matches('track',i?[255,180,82]:[71,225,255],row-6,row+6,10);
      check(hit.length>3,id+' missing arrow');
      const left=Math.min(...hit.map(p=>p[0]))-x,right=Math.max(...hit.map(p=>p[0]))-x;
      const v=expected.v[i];
      check(v===0?Math.abs(left+right)<2&&right<6:Math.sign(right+left)===Math.sign(v)&&Math.abs(right-left)>8,id+' arrow sign');
      arrows.push({id,left,right,v});
    }
    for(const [id,key] of [['momentum','p'],['energy','k']]){
      const r=box(id),g=render.bars;
      const w=r.w-g.left-g.right[r.w<g.breakpoint?1:0];
      const [lo,hi]=g[key];
      for(let i=0;i<2;i++){
        const x=g.left+(expected[key][i]-lo)*w/(hi-lo);
        const y=g.top+(.25+.5*i)*(r.h-g.top-g.bottom);
        mark(id,(i?'B':'A')+'.'+key,i?[169,72,4]:[0,95,134],x,y);
      }
    }
    let dashes=0;
    if(oldMass&&oldMass!==expected.m){
      const r=box('history'), y=9+(20-prior.p[0])*(r.h-35)/28;
      dashes=matches('history',[114,156,179],y-2,y+2,30,r.w*.67,r.w-35).length;
      check(dashes>4,'prior trace missing');
    }
    return {metrics,arrows,dashes,labels,rects,scale,viewport:[innerWidth,innerHeight]};
  },{png:screenshot.toString('base64'),expected,render:spec.render,oldMass,prior:oldMass?solution(oldMass,spec.last):null});
  for(const {delta,key} of data.metrics) assert.ok(delta<=spec.cssTolerance,key+' error='+delta);
  return {m,step,...data};
}
