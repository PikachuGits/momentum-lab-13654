import assert from 'node:assert/strict';
import { advance, Clock } from '../../reference/src/physics.js';
import {spec,solution} from './analytic.mjs';
export function edges(){
  const out=[];
  const close=(x,y)=>assert.ok(Math.abs(x-y)<=1e-10,x+' ≠ '+y);
  for(const [name,x,v,dt,collide] of [
    ['touching',2,0,.02,true],['separating',2,8,.02,false],['co-moving',2,6,.02,false],
    ['right-end',2.12,0,.02,true],['tunnel',5,-4,1,true],['outside',2.13,0,.02,false]
  ]){
    const pair=[{id:'A',x:0,length:2,mass:2,v:6},{id:'B',x,length:2,mass:3,v}];
    const e=advance(pair,0,dt);
    assert.equal(!!e,collide,name);
    if(e){
      const time=(x-2)/(6-v);
      close(e.time,time);
      const cm=(12+3*v)/5;
      close(pair[0].x,6*time+(dt-time)*(2*cm-6));
      close(pair[1].x,x+v*time+(dt-time)*(2*cm-v));
      assert.equal(advance(pair,dt,.02),null,'二次冲量');
    }else{
      close(pair[0].x,6*dt);close(pair[1].x,x+v*dt);
    }
    out.push({name,event:e?.time??null,pair});
  }
  assert.throws(()=>advance([{x:0,length:2},{x:1.99,length:2}],0,.02),RangeError);
  const clock=new Clock({steps:spec.last,dt:spec.stepSeconds,rate:1});
  clock.play(0);
  const steps=[19,20,30,749,761,1199,1700].map(t=>{clock.tick(t);return clock.step;});
  assert.deepEqual(steps,[0,1,1,37,38,59,60]);
  assert.equal(clock.playing,false);
  const m=4, wrongMomentum=Math.abs(solution(m,38).v[0])*2+solution(m,38).v[1]*m;
  assert.equal(wrongMomentum-12,8);
  return {out,overlap:'rejected',steps,wrongMomentum};
}
