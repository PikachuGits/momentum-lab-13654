// Run from a fresh extraction with Node.js 22. Writes only inside reference/ and npm/browser caches.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('./reference/',import.meta.url));
const win=process.platform==='win32';
for(const [bin,...args] of [
  ['npm','ci'],['npx','playwright','install','chromium'],['npm','run','build'],
  ['npm','test'],['npm','run','replay'],['npm','run','audit:files']
]){
  console.log('> '+[bin,...args].join(' '));
  const p=spawnSync(bin,args,{stdio:'inherit',cwd,shell:win});
  if(p.error)throw p.error;
  if(p.status!==0)process.exit(p.status??1);
}
console.log('PASS clean verification');
