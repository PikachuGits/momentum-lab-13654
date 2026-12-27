import {spec,solution} from './analytic.mjs';
const cases=[];
for(let m=spec.mass.min;m<=spec.mass.max;m+=spec.mass.step){
  cases.push({m,frames:[0,37,38,60].map(step=>solution(m,step))});
}
console.log(JSON.stringify(cases,null,2));
