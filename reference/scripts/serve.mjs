import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json' };
export async function serve(port = 0, dev = false) {
  const dir = new URL(dev ? '../src/' : '../dist/', import.meta.url);
  await readFile(new URL('index.html', dir)).catch(() => { throw Error('缺少网页，请先 npm run build'); });
  const server = http.createServer(async (req, res) => {
    const file = req.url.split('?')[0].slice(1) || 'index.html';
    try {
      if (!/^(index\.html|main\.css|main\.js|paint\.js|physics\.js|experiment\.json)$/.test(file)) throw Error();
      const data = await readFile(new URL(dev && file === 'experiment.json' ? '../../inputs/' + file : file, dir));
      res.writeHead(200, { 'Content-Type':types[extname(file)] + '; charset=utf-8', 'Cache-Control':'no-store' });
      res.end(data);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + server.address().port, server };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { url } = await serve(Number(process.env.PORT ?? 0), process.argv.includes('--dev'));
  console.log(url);
}
