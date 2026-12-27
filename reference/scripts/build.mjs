import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { experiment } from '../src/physics.js';

const src = new URL('../src/', import.meta.url);
const out = new URL('../dist/', import.meta.url);
const config = JSON.parse(await readFile(new URL('../../inputs/experiment.json', import.meta.url)));
const check = experiment(config, config.bodies[1].mass, 1, []);
if (check.events.length !== 1 || !Number.isFinite(check.probe)) throw Error('输入不符合单次碰撞约束');
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'main.css', 'main.js', 'paint.js', 'physics.js']) {
  await copyFile(new URL(file, src), new URL(file, out));
}
await writeFile(new URL('experiment.json', out), JSON.stringify(config, null, 2));
console.log('Built dist/ • 5 local source files + experiment.json');
