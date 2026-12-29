'use strict';
// 原生网页直接运行。仅处理本版本的五个运行文件。
const fs = require('node:fs');
const path = require('node:path');
const names = ['index.html', 'style.css', 'cards.js', 'rules.js', 'ui.js'];
const src = path.join(__dirname, 'src');
const out = path.join(__dirname, 'dist');

function checkDirectory(dir) {
  if (!fs.lstatSync(dir).isDirectory()) throw Error('需要普通目录：' + dir);
}
checkDirectory(src);
const files = names.map(name => {
  const file = path.join(src, name);
  if (!fs.lstatSync(file).isFile()) throw Error('需要普通源文件：' + name);
  return [name, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')];
});
if (!fs.existsSync(out)) fs.mkdirSync(out);
checkDirectory(out);
for (const name of fs.readdirSync(out)) {
  const file = path.join(out, name);
  if (!names.includes(name) || !fs.lstatSync(file).isFile() || fs.lstatSync(file).nlink !== 1)
    throw Error('输出目录含其他内容，请换用干净的快照目录。');
}
for (const [name, data] of files) fs.writeFileSync(path.join(out, name), data, 'utf8');
console.log('构建完成，请双击 dist/index.html。');
