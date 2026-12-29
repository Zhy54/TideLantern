'use strict';
const fs = require('node:fs');
const path = require('node:path');
const src = path.join(__dirname, 'src');
const out = path.join(__dirname, 'dist');
const files = [
  "card-motion.js",
  "cards.js",
  "choice-story.js",
  "event-pool.js",
  "harbor-art.js",
  "harbor-build.js",
  "harbor-calendar.js",
  "harbor-card-canvas.js",
  "harbor-foley.js",
  "harbor-fonts.css",
  "harbor-fonts.js",
  "harbor-immediate.js",
  "harbor-library.js",
  "harbor-scene.js",
  "harbor-story.js",
  "harbor-timeline.js",
  "harbor-voices.js",
  "index.html",
  "lantern.svg",
  "locale.js",
  "play-log.js",
  "play-save.js",
  "rules.js",
  "setup-copy.js",
  "standard-art-goods.js",
  "standard-art-pier.js",
  "standard-art-sea.js",
  "standard-art-town.js",
  "standard-art.js",
  "standard-story-art.js",
  "style.css",
  "ui.js"
];
if (!fs.existsSync(out)) fs.mkdirSync(out);
if (!fs.lstatSync(out).isDirectory()) throw Error('dist 必须是普通目录。');
for (const name of files) {
  const file = path.join(src, name);
  if (!fs.lstatSync(file).isFile()) throw Error('需要源文件 ' + name);
  const data = fs.readFileSync(file, 'utf8').replaceAll('\r\n','\n');
  const dest = path.join(out, name);
  if (fs.existsSync(dest)) {
    if (!fs.lstatSync(dest).isFile() || fs.readFileSync(dest, 'utf8') !== data)
      throw Error('输出与当前源码不一致。请先将原 dist 目录另存，再重新构建。');
  } else {
    fs.writeFileSync(dest, data, {flag:'wx'});
  }
}
console.log('构建完成。双击 dist/index.html 即可离线游玩。');
