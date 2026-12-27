import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spec,pairCheck} from './analytic.mjs';
const base=process.env.RESULTS||fileURLToPath(new URL('../evidence',import.meta.url));
try{
  for(const {width} of spec.viewports){
    const rows=spec.rows.map(({name})=>JSON.parse(readFileSync(resolve(base,width+'-'+name+'.json'))));
    if(process.argv.includes('--fault')){
      rows[spec.fault.row-1].run.probe=spec.fault.value;
    }
    const stats=pairCheck(rows);
    console.log('PASS width='+width+' probes='+stats.map(r=>r.probe).join(',')+' maxError='+Math.max(...stats.map(r=>r.maxError)));
  }
}catch(error){
  console.error('FAIL '+error.message);
  process.exitCode=1;
}
