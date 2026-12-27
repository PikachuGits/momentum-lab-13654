import { mkdirSync,readFileSync,writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { serve } from '../../reference/scripts/serve.mjs';
import {spec,solution,checkRun,pairCheck} from './analytic.mjs';
import {edges} from './edges.mjs';
import {screen,watchText} from './screen.mjs';
const require=createRequire(new URL('../../reference/package.json',import.meta.url));
const {chromium}=require('playwright');
const dir=fileURLToPath(new URL('../../reference/.checks/',import.meta.url));
mkdirSync(dir,{recursive:true});
const write=(name,data)=>writeFileSync(resolve(dir,name),Buffer.isBuffer(data)||typeof data==='string'?data:JSON.stringify(data,null,2)+'\n');
const cfg=JSON.parse(readFileSync(new URL('../../inputs/experiment.json',import.meta.url)));
const {server,url}=await serve();
const report={node:process.version,playwright:require('playwright/package.json').version,
  views:[],cases:[],screens:{},paths:{},errors:[]};
const lines=[];
const log=s=>{console.log(s);lines.push(s);};
const timeout=setTimeout(()=>{console.error('FAIL suite timeout');process.exit(2);},120000);
let browser;
try{
  assert.deepEqual(await (await fetch(url+'/experiment.json')).json(),cfg);
  assert.deepEqual([cfg.control.min,cfg.control.max,cfg.control.step],[spec.mass.min,spec.mass.max,spec.mass.step]);
  const expected=JSON.parse(readFileSync(new URL('../expected.json',import.meta.url)));
  assert.equal(expected.length,21);
  expected.forEach(({m,frames},i)=>{
    assert.equal(m,1+i*.25);
    assert.deepEqual(frames,[0,37,38,60].map(step=>solution(m,step)));
  });
  write('edges.json',edges());
  log('PASS edges=6 overlap=rejected clock=7 abs(v) momentum=20 expected=12');
  browser=await chromium.launch({headless:true});
  report.chromium=browser.version();
  log(`Node ${report.node} Playwright ${report.playwright} Chromium ${report.chromium}`);
  for(const viewport of spec.viewports)await inspect(viewport);
  assert.deepEqual(report.errors,[]);
  const maxNumeric=Math.max(...report.cases.map(r=>r.maxError));
  const markers=Object.values(report.screens).flatMap(v=>v.metrics);
  const maxScreen=Math.max(...markers.map(p=>p.delta));
  Object.assign(report,{maxNumeric,maxScreen});
  log(`PASS comparisons=${report.cases.reduce((sum,v)=>sum+v.checks,0)} maxAbs=${maxNumeric} markers=${markers.length} maxCSS=${maxScreen.toFixed(6)} px`);
  for(const fault of [false,true]){
    const p=spawnSync(process.execPath,[fileURLToPath(new URL('./replay.mjs',import.meta.url)),...fault?['--fault']:[]],
      {encoding:'utf8',env:{...process.env,RESULTS:dir},timeout:8000});
    assert.equal(p.status,fault?1:0,p.stderr);
    if(fault)assert.equal(p.stderr.trim(),'FAIL row=2 field=run.probe expected=-2 actual=2');
    const head=fault?'fault':'replay';
    write(head+'.log',p.stdout+p.stderr+'exit='+p.status+'\n');
    log(head+' exit='+p.status+' '+(p.stderr||p.stdout).trim());
  }
  const missing=spawnSync(process.execPath,[fileURLToPath(new URL('./replay.mjs',import.meta.url))],
    {env:{...process.env,RESULTS:resolve(dir,'absent')},encoding:'utf8',timeout:8000});
  assert.equal(missing.status,1);assert.match(missing.stderr,/ENOENT/);
  log('PASS missing sample ENOENT exit='+missing.status);
  write('report.json',report);
  log('PASS all checks');
  write('test.log',lines.join('\n')+'\n');
}finally{
  await browser?.close();
  server.close();
  clearTimeout(timeout);
}

async function inspect({width,height,dpr}){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:width<500,
    isMobile:width<500,locale:'zh-CN',acceptDownloads:true});
  const prefix=width+'-';
  const click=async selector=>width<500?page.tap(selector):page.click(selector);
  const field=id=>page.locator('#'+id);
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)report.errors.push('HTTP '+r.status());});
  await page.route('**/*',route=>{
    if(new URL(route.request().url()).origin===url)return route.continue();
    report.errors.push('external request');return route.abort();
  });
  page.setDefaultTimeout(6000);
  await watchText(page);
  await page.goto(url);
  await page.waitForSelector('#probe:not(:empty)');
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  const record={width,height,dpr,invalid:[],rows:[]};
  report.views.push(record);
  // Space genuine downloads below the browser's burst limit.
  let previousDownload=0;
  async function data(name){
    const wait=160-(Date.now()-previousDownload);
    if(wait>0) await page.waitForTimeout(wait);
    previousDownload=Date.now();
    const [dl]=await Promise.all([page.waitForEvent('download'),click('#save')]);
    const bytes=readFileSync(await dl.path());
    const raw=JSON.parse(bytes);
    if(name)write(prefix+name+'.json',bytes);
    await dl.delete();
    return raw;
  }
  async function snap(name,m,step,oldMass){
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.mouse.move(0,0);
    const bytes=await page.screenshot({fullPage:true});
    write(prefix+name+'.png',bytes);
    const res=await screen(page,bytes,m,step,oldMass);
    assert.deepEqual(res.viewport,[width,height]);
    assert.equal(res.scale,dpr);
    report.screens[prefix+name]=res;
  }
  async function measure(name,m,step,prior){
    const raw=await data(name);
    assert.equal(raw.current.step,step);
    assert.equal(raw.playing,false);
    assert.equal(await field('mass').inputValue(),String(m));
    assert.equal(await field('range').inputValue(),String(m));
    assert.equal(await field('trial').textContent(),'实验 '+String(raw.run.id).padStart(2,'0'));
    assert.equal(await field('time').textContent(),(spec.stepSeconds*step).toFixed(2));
    const probe=Number((await field('probe').textContent()).replace('−','-'));
    assert.equal(probe,Number(solution(m,spec.sample).v[0].toFixed(2)));
    for(const [i,k] of ['a0','a1','b0','b1'].entries()){
      const expected=solution(m,i%2===0?0:spec.sample).v[Math.floor(i/2)];
      assert.equal(Number((await field(k).textContent()).replace('−','-')),Number(expected.toFixed(2)));
      const flip=await field(k).locator('svg').evaluate(el=>getComputedStyle(el).transform);
      assert.equal(flip.startsWith('matrix(-1'),expected<0);
    }
    if(prior){
      assert.equal(raw.previous.initial.bodies[1].mass,prior);
      assert.ok((await field('compare').textContent()).includes(prior+' kg'));
    }
    report.cases.push({width,name,...checkRun(raw,m,name)});
    await snap(name,m,step,prior);
    return raw;
  }
  const first=await measure('load',1,0);
  assert.deepEqual(first.run.initial,cfg);
  await click('#help');assert.equal(await field('guide').isVisible(),true);await click('#close');
  await click('#cover');assert.equal(await field('probe').textContent(),'?');
  await click('#play');
  await page.waitForFunction(()=>Number(document.getElementById('cursor').value)>=2);
  await click('#play');
  const paused=await data();
  assert.equal(paused.playing,false);
  assert.ok(paused.current.step>0&&paused.current.step<spec.sample);
  await page.waitForTimeout(170);
  assert.deepEqual(await data(),paused);
  await click('#next');
  const single=await data();
  assert.equal(single.current.step,paused.current.step+1);
  assert.equal(single.playing,false);
  record.pause=[paused.current.step,paused.current.step,single.current.step];
  await click('#cover');
  await field('mass').fill('4');await click('form button');
  const changed=await measure('change',4,0,1);
  assert.deepEqual(changed.previous,first.run);
  assert.equal(changed.run.changes.at(-1).fromStep,single.current.step);
  await click('#contact');
  const hit=await measure('hit',4,38,1);
  assert.equal(hit.elapsedEvents.length,1);
  // Use the independently predicted centre of each chassis, on touch and mouse.
  const tapCar=async(i,step)=>{
    const box=await field('track').boundingBox();
    const x=box.width*(solution(4,step).x[i]+.5)/14;
    const pos={x,y:Math.round(box.height*.708)-box.width/14*.52};
    if(width<500)await field('track').tap({position:pos});
    else await field('track').click({position:pos});
  };
  await tapCar(0,38);
  const before=await measure('before',4,37,1);
  assert.equal(before.elapsedEvents.length,0);
  await tapCar(1,37);assert.deepEqual(await data(),hit);
  record.cartTaps=[before.current.step,hit.current.step];
  const fingerprint=()=>page.evaluate(()=>['track','momentum','energy','history'].map(id=>document.getElementById(id).toDataURL()));
  const validPixels=await fingerprint();
  for(const raw of ['','0.75','6.25','3.1']){
    await field('mass').fill(raw);await click('form button');
    const error=await field('error').textContent();
    assert.ok(error);assert.equal(await field('mass').getAttribute('aria-invalid'),'true');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'mass');
    assert.deepEqual(await data(),hit);
    assert.deepEqual(await fingerprint(),validPixels);
    record.invalid.push({raw,error,step:hit.current.step,unchanged:true});
  }
  await click('#reset');
  const reset=await measure('reset',1,0,4);
  assert.deepEqual(reset.current,first.current);
  assert.deepEqual(reset.run.frames,first.run.frames);
  assert.deepEqual(reset.run.initial,first.run.initial);
  record.rows=pairCheck([first,changed,reset]);
  await click('#reset');const again=await data();
  assert.deepEqual(reset.current,again.current);
  assert.deepEqual(reset.run.frames,again.run.frames);
  assert.deepEqual(reset.run.events,again.run.events);
  record.resetSteps=[reset.current.step,again.current.step];
  await field('cursor').press('End');
  await measure('end',1,60,1);
  await click('#tiles [value="2"]');await click('#contact');
  const stationary=await measure('equal',2,38,1);assert.equal(stationary.run.probe,0);
  await click('#tiles [value="6"]');await click('#contact');
  await measure('heavy',6,38,2);
  await field('range').press('ArrowLeft');
  const fraction=await data();
  assert.equal(fraction.current.step,0);
  assert.equal(fraction.run.initial.bodies[1].mass,5.75);
  assert.equal(fraction.previous.initial.bodies[1].mass,6);
  report.cases.push({width,name:'slider',...checkRun(fraction,5.75)});
  log(`PASS ${width}×${height} dpr=${dpr} pause=${record.pause} invalid=${record.invalid.length} probes=${record.rows.map(s=>s.probe)} resets=0,0`);
  if(width===1280){
    const sweep=[];
    for(let m=spec.mass.min;m<=spec.mass.max;m+=spec.mass.step){
      await field('mass').fill(String(m));await field('mass').press('Enter');
      await click('#contact');
      const raw=await data();
      const stats=checkRun(raw,m);
      assert.equal(stats.step,38);
      report.cases.push({width,name:'sweep',...stats});
      sweep.push({m,frame:raw.current,event:raw.elapsedEvents[0],stats});
    }
    write('sweep.json',sweep);
    log('PASS mass grid='+sweep.length+' samples [1,6] kg step=0.25');
  }
  await paths(page,click,data,field,width);
  await page.close();
}

async function paths(page,click,data,field,width){
  await click('#tiles [value="4"]');await field('rate').selectOption('1');
  const routes={};
  const state=()=>page.evaluate(()=>[Number(document.getElementById('cursor').value),document.getElementById('count').textContent]);
  const sequence=[await state()];
  for(let step=1;step<=spec.last;step++){
    await click('#next');
    const view=await state();
    assert.deepEqual(view,[step,(step<spec.sample?'0':'1')+' 次']);
    sequence.push(view);
  }
  const stepped=await data();
  checkRun(stepped,4);
  const extract=r=>({current:r.current,events:r.elapsedEvents});
  routes.stepped=extract(stepped);routes.sequence=sequence;
  assert.equal(stepped.current.step,60);
  await click('#rewind');
  const playEnd=async()=>{
    await click('#play');
    await page.waitForFunction(()=>document.getElementById('cursor').value==='60');
    const raw=await data();assert.equal(raw.playing,false);return raw;
  };
  const continuous=await playEnd();
  routes.continuous=extract(continuous);
  assert.deepEqual(continuous,stepped);
  await click('#contact');await click('#prev');
  const rolled=await data();
  assert.equal(rolled.current.step,37);assert.deepEqual(rolled.elapsedEvents,[]);
  routes.rolled=extract(rolled);
  const replayed=await playEnd();
  assert.deepEqual(replayed,stepped);
  routes.replayed=extract(replayed);
  write(width+'-paths.json',routes);
  report.paths[width]={events:stepped.elapsedEvents.length,step:stepped.current.step,equal:true};
  log(`PASS ${width} stepped=continuous=replayed events=${stepped.elapsedEvents.length} finalStep=${stepped.current.step}`);
}
