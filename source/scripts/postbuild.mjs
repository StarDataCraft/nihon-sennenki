// 書き出したファイルの一覧を Service Worker に渡す
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
const files = walk('dist').map((f) => './' + path.relative('dist', f).split(path.sep).join('/')).filter((f) => !/sw\.js|OFL|nojekyll|\.map$/.test(f));
const id = crypto.createHash('sha1').update(files.map((f) => fs.readFileSync(path.join('dist', f))).join('')).digest('hex').slice(0, 10);
const p = 'dist/sw.js'; fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('__BUILD__', id).replace('/*FILES*/[]', JSON.stringify(files))); console.log('sw', id, files.length);
