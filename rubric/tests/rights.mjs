import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>readFileSync(join(root,file));
const json=file=>JSON.parse(read(file));
const lock=json('reference/package-lock.json');
const list=read('SOURCES.md').toString();
const listed=new Map(Array.from(list.matchAll(/^\|\x60([^\x60]+)\x60\|[^|]+\|[^|]+\|[^|]+\|([^|]+)\|$/gm),m=>[m[1],m[2]]));
const digest=file=>createHash('sha256').update(read(file)).digest('hex');
function files(dir=''){
  const out=[];
  for(const e of readdirSync(join(root,dir),{withFileTypes:true})){
    const file=dir?dir+'/'+e.name:e.name;
    if(e.name==='.DS_Store'||['.git','reference/node_modules','reference/dist','reference/.checks'].includes(file))continue;
    assert.ok(!e.isSymbolicLink(),'symlink '+file);
    if(e.isDirectory())out.push(...files(file));
    else out.push(file);
  }
  return out;
}
const all=files();
assert.deepEqual([...listed.keys()].sort(),all.sort(),'来源表与文件不一致');
for(const file of all) {
  if(file!=='SOURCES.md')assert.equal(listed.get(file),digest(file),file+' 已变更');
}
for(const term of ['AI 模型训练','评测','改写加工'])assert.ok(list.includes(term));
const deps=Object.keys(lock.packages).filter(Boolean);
const direct=json('reference/package.json').devDependencies;
assert.deepEqual(deps.sort(),['node_modules/playwright','node_modules/playwright-core']);
let notices=0;
for(const key of deps){
  const name=key.slice('node_modules/'.length), entry=lock.packages[key];
  const from='reference/'+key;
  const pkg=json(from+'/package.json');
  assert.equal(pkg.name,name);
  assert.equal(pkg.version,entry.version);
  assert.equal(pkg.license,entry.license);
  assert.equal(pkg.license,'Apache-2.0');
  assert.equal(entry.version,'1.66.0');
  assert.ok(entry.integrity.startsWith('sha512-'));
  for(const [dep,version] of Object.entries(pkg.dependencies||{})){
    assert.equal(version,lock.packages['node_modules/'+dep].version);
  }
  const originals=files(from).filter(p=>/\/(LICENSE|NOTICE|ThirdPartyNotices\.txt)$|\.LICENSE$/.test(p));
  assert.equal(originals.length,6);
  for(const file of originals){
    const copy=file.replace(from,'licenses/'+name);
    assert.equal(digest(copy),digest(file),copy);
    notices++;
  }
  console.log('PASS '+(direct[name]?'direct':'transitive')+' '+name+'@'+pkg.version+' '+pkg.license+' texts='+originals.length);
}
assert.ok(all.includes('inputs/layout.svg')&&all.includes('brief/README.md')&&all.includes('reference/src/index.html')&&all.includes('rubric/README.md'));
assert.equal(all.filter(p=>p.endsWith('.png')).length,16);
console.log('PASS catalog=complete files='+all.length+' lock='+deps.length+' texts='+notices+' sections=4 PNG=16');
