// Standalone centre-of-mass reflection. No imports from the solver or renderer.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
export const spec=JSON.parse(readFileSync(new URL('../case.json',import.meta.url)));
const {A,B,stepSeconds:dt}=spec;
const contact=(B.x0-A.x0-(A.length+B.length)/2)/(A.u-B.u);
export function solution(m,step) {
  const t=step*dt;
  const com=(A.m*A.u+m*B.u)/(A.m+m);
  const vAfter=[2*com-A.u,2*com-B.u];
  const v=t<contact?[A.u,B.u]:vAfter;
  const at=[A,B].map(b=>b.x0+b.u*contact);
  const x=[A,B].map((b,i)=>t<contact?b.x0+b.u*t:at[i]+v[i]*(t-contact));
  const p=[v[0]*A.m,v[1]*m], k=p.map((q,i)=>q*v[i]/2);
  return {m,step,t,x,v,p,k,contact,at,vAfter,impulse:m*(vAfter[1]-B.u),
    momentum:A.u*A.m+B.u*m,energy:(A.u**2*A.m+B.u**2*m)/2};
}

export function checkRun(raw,m,row='extra'){
  let maxError=0, checks=0;
  function near(actual,expected,key){
    if(!Number.isFinite(actual)||Math.abs(actual-expected)>spec.probeTolerance)
      throw Error(`row=${row} field=${key} expected=${expected} actual=${actual}`);
    maxError=Math.max(maxError,Math.abs(actual-expected));checks++;
  }
  const {run,current,elapsedEvents}=raw, sample=solution(m,spec.sample);
  near(run.probe,sample.v[0],'run.probe');
  const init=run.initial;
  assert.deepEqual(init.bodies.map(b=>b.id),['A','B']);
  assert.deepEqual(init.bodies.map(b=>b.mass),[A.m,m]);
  assert.deepEqual(init.bodies.map(b=>b.x),[A.x0,B.x0]);
  assert.deepEqual(init.bodies.map(b=>b.v),[A.u,B.u]);
  assert.equal(init.clock.dt,dt);
  assert.equal(init.clock.steps,spec.last);
  assert.equal(init.restitution,1);
  assert.equal(run.changes.at(-1).id,run.id);
  assert.equal(run.changes.at(-1).mass,m);
  assert.equal(run.frames.length,spec.last+1);
  assert.equal(run.events.length,1);
  for(let j=0;j<=spec.last;j++) {
    const f=run.frames[j],s=solution(m,j);
    assert.equal(f.step,j);
    assert.equal(f.eventCount,Number(s.t>=s.contact));
    near(f.time,s.t,'time');
    assert.ok(f.bodies[1].x-f.bodies[0].x>=2-1e-10,'穿透');
    f.bodies.forEach((b,i)=>{
      assert.equal(b.id,i?'B':'A');
      assert.equal(b.mass,i?m:A.m);
      assert.deepEqual([b.y,b.angle,b.omega,b.length],[0,0,0,2]);
      for(const key of ['x','v','p','k']){
        near(key==='p'||key==='k'?f[key][i]:b[key],s[key][i],`${j}.${b.id}.${key}`);
      }
    });
    for(const key of ['momentum','energy','dP','dK']) near(f[key],s[key]??0,`${j}.${key}`);
  }
  assert.deepEqual(current,run.frames[current.step]);
  assert.deepEqual(elapsedEvents,run.events.slice(0,current.eventCount));
  const e=run.events[0];
  assert.deepEqual(e.ids,['A','B']);
  assert.equal(e.step,Math.ceil(contact/dt));
  near(e.time,contact,'time');near(e.offset,contact-dt*(e.step-1),'offset');
  near(e.remaining,e.step*dt-contact,'remaining');
  near(e.x,sample.at[0]+A.length/2,'contact x');
  near(e.impulse,sample.impulse,'impulse');assert.equal(e.n,1);
  for(const side of ['incoming','outgoing']){
    assert.equal(e[side].length,2);
    e[side].forEach((b,i)=>{
      assert.equal(b.id,i?'B':'A'); assert.equal(b.mass,i?m:A.m);
      near(b.x,sample.at[i],side+'.x');
      near(b.v,side==='incoming'?[A.u,B.u][i]:sample.vAfter[i],side+'.v');
    });
  }
  return {m,step:current.step,probe:run.probe,checks,maxError};
}
export function pairCheck(rows){
  assert.equal(rows.length,spec.rows.length);
  return rows.map((raw,i)=>{
    const test=spec.rows[i];
    const stats=checkRun(raw,test.m,i+1);
    const ref=solution(test.m,spec.sample);
    assert.deepEqual([...ref.v,...ref.p,...ref.k],[test.vA,test.vB,...test.p,...test.k]);
    return stats;
  });
}
