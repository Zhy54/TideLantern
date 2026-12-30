'use strict';
// 只读核对。使用文件本身的字节，清单自身仅替换其摘要字段。
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const manifest = 'SOURCES.csv';
const rightsHash = 'b8582c184e059a3b9bbfde5066c1cb303be259d9895118c9fc9b34bd16347f05';
const referenceHash = 'eae33a5775c8a92838d2d1cf62e3b7b74696935e1988cdce58002284397b17ea';
const grant = '有权授予的部分按 RIGHTS.md#project 正式交付条件许可。涉及 OpenAI 输出的部分不得用于开发与 OpenAI 竞争的模型。';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const check = (ok, why) => { if (!ok) throw Error(why); };
const read = rel => fs.readFileSync(path.join(root, rel));
const text = rel => new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(read(rel));

function rows(input, header) {
  const result = [];
  let row = [], value = '', quoted = false, closed = false;
  const src = input.replace(/^\uFEFF/, '');
  for (let i = 0; i <= src.length; i++) {
    const c = src[i];
    if (quoted) {
      check(c !== undefined, 'CSV 引号未闭合');
      if (c !== '"') value += c;
      else if (src[i+1] === '"') { value += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (c === undefined || c === ',' || c === '\r' || c === '\n') {
      if (c === undefined && !row.length && !value && !closed) break;
      if (c === '\r') check(src[++i] === '\n', 'CSV 换行错误');
      row.push(value); value = ''; closed = false;
      if (c !== ',') { result.push(row); row = []; }
    } else {
      check(!closed, 'CSV 引号后有多余字符');
      if (c === '"') { check(!value, 'CSV 字段内引号错误'); quoted = true; }
      else value += c;
    }
  }
  const names = result.shift();
  check(names && JSON.stringify(names) === JSON.stringify(header.split(',')), 'CSV 列名应为 ' + header);
  for (const [i, fields] of result.entries()) {
    check(fields.length === names.length && fields.every(x => x.trim()), header + ' 数据行缺列或空值 ' + (i+1));
  }
  return result;
}

function safe(rel) {
  check(!/[\\:\x00-\x1f]/.test(rel) && rel.split('/').every(x =>
    x && !x.startsWith('.') && !/[. ]$/.test(x)), '无效路径 ' + rel);
}
function files(dir = '', out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes:true})) {
    const name = dir ? dir + '/' + entry.name : entry.name;
    check(!entry.isSymbolicLink(), '不允许链接 ' + name);
    if (name === '.git' && entry.isDirectory()) continue;
    safe(name);
    if (entry.isDirectory()) files(name, out);
    else {
      check(entry.isFile(), '非常规文件 ' + name);
      check(/\.(?:md|js|css|html|json|csv|txt)$/.test(name) || name === 'reference/lantern.svg' ||
        /^evidence\/screens\/[\w-]+\.png$/.test(name), '范围外的文件类型 ' + name);
      out.push(name);
    }
  }
  return out.sort();
}

function inventory(actual) {
  const src = text(manifest), map = new Map(), folded = new Set();
  for (const [rel, source, method, summary, hash, auth] of rows(src, 'path,source,method,summary,sha256,authorization')) {
    safe(rel);
    check(!folded.has(rel.toLowerCase()), '重复路径 ' + rel);
    folded.add(rel.toLowerCase());
    check(/^[a-f0-9]{64}$/.test(hash), '摘要格式错误 ' + rel);
    check(auth === grant && source.includes('项目') && method.trim() && summary.trim(), '来源或授权依据不符 ' + rel);
    map.set(rel, hash);
  }
  for (const rel of actual) check(map.has(rel), '清单漏列 ' + rel);
  const present = new Set(actual);
  for (const [rel, hash] of map) {
    check(present.has(rel), '缺文件 ' + rel);
    let bytes = read(rel);
    check(bytes.length, '文件为空 ' + rel);
    if (rel === manifest) {
      check(src.split(hash).length === 2, '清单自摘要不唯一');
      bytes = Buffer.from(src.replace(hash, '0'.repeat(64)), 'utf8');
    }
    const calculated = sha(bytes);
    check(calculated === hash, rel + ' 预期 ' + hash + ' 实际 ' + calculated);
  }
  return map;
}

function delivery(actual, map) {
  const needed = [
    'README.md','brief.md','trace.csv','rubric.md','index.html','PLAYTEST.html','RIGHTS.md','CHANGES.md',manifest,
    'starter/index.html','starter/cards.js','starter/classic-data.js','starter/rules.js','starter/starter.js','starter/README.md',
    'reference/index.html','reference/harbor-build.js','reference/rules.js','reference/cards.js','reference/ui.js',
    'tests/run.js','tests/balance.js','tests/audit.js','tests/strategies.js','tests/make-replays.js','tests/ui-smoke.js',
    'evidence/replays-beta5.json','evidence/decision-comparisons.json','evidence/test-output.txt','evidence/balance-output.txt',
    'evidence/balance-games.csv','evidence/balance-summary.csv','evidence/balance-seeds.csv','evidence/策略对照.md',
    'evidence/operations.md','evidence/browser-status.md','engineering/开发轨迹.md',
    ...['service','trade','loss'].map(x => 'evidence/ui/' + x + '.json'),
    ...['service-end','trade-end','loss-end','loss-restart'].map(x => 'evidence/screens/' + x + '.png')
  ];
  for (const rel of needed) check(map.has(rel), '缺少必需文件 ' + rel);
  check(!map.has('tests/event-pool.test.js') && !actual.some(x => /^(?:design|internal|work|tmp)\//.test(x)), '含范围外资料');
  check(map.get('RIGHTS.md') === rightsHash, '授权说明与核定文本不符');
  const reference = actual.filter(x => x.startsWith('reference/'));
  const digest = sha(reference.map(x => x + ' ' + map.get(x) + '\n').join(''));
  check(digest === referenceHash, '参考实现文件或内容变化 ' + digest);
  for (const page of actual.filter(x => x.endsWith('.html') || x.endsWith('.md'))) {
    const html = page.endsWith('.html');
    const links = html ? /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi : /\]\(([^()\s]+)\)/g;
    for (const [,target] of text(page).matchAll(links)) {
      const ref = decodeURIComponent(target.split(/[?#]/)[0]);
      if (!ref) continue;
      check(!/^[\\/]|[:\\]/.test(ref), page + ' 非本地相对路径 ' + target);
      const resolved = path.posix.join(path.posix.dirname(page), ref);
      const found = resolved.endsWith('/') ? actual.some(x => x.startsWith(resolved)) : map.has(resolved);
      check(found, page + ' 链接缺件 ' + target);
      if (page === 'starter/index.html') check(resolved.startsWith('starter/'), '起始工程不独立 ' + ref);
    }
  }
  check(text('index.html').includes("const target='reference/index.html';") && text('index.html').includes('location.replace(target);'), '根入口未指向参考实现');
  check(text('reference/ui.js').includes('../PLAYTEST.html?from=game'), '说明页入口缺失');
}

function trace(map) {
  const expected = new Set(Array.from({length:18}, (_,i) => 'R' + String(i+1).padStart(2,'0')));
  const ids = [...text('brief.md').matchAll(/^\|\s*(R\d+)\s*\|/gm)].map(m => m[1]);
  check(ids.length === expected.size && [...expected].every(x => ids.includes(x)), '题面须逐项列出 R01–R18');
  const table = rows(text('trace.csv'), 'requirement,precondition,action,expected,verification,rubric,evidence');
  const scoring = [...text('rubric.md').matchAll(/^\|\s*(B\d+)\s+[^|]+\|\s*(\d+)\s*\|/gm)];
  const points = new Map(scoring.map(m => [m[1], Number(m[2])]));
  check(scoring.length === 5 && [25,20,25,20,10].every((score,i) => points.get('B'+(i+1)) === score),
    '评分表须包含 B1–B5 和对应分值');
  const tests = [...text('evidence/test-output.txt').matchAll(/^(?:PASS|FAIL)\s+(T\d+)\b/gm)].map(m => m[1]);
  check(tests.length === 15 && Array.from({length:15}, (_,i) => 'T'+String(i+1).padStart(2,'0')).every(x => tests.includes(x)),
    '测试输出须覆盖 T01–T15');
  for (const [id, , , , verification, rubric, evidence] of table) {
    check(expected.delete(id), '重复或未知需求 ' + id);
    const labels = rubric.split('/');
    check(rubric === '必验' || (new Set(labels).size === labels.length && labels.every(x => points.has(x))),
      id + ' 评分编号错误 ' + rubric);
    for (const [test] of verification.matchAll(/T\d+/g)) check(tests.includes(test), id + ' 无此测试 ' + test);
    if (id === 'R16') check(verification.split('/').includes('AUDIT'), 'R16 缺少清单审计');
    for (const rel of evidence.split(';')) check(map.has(rel), id + ' 缺证据 ' + rel);
  }
  check(!expected.size, '未覆盖需求 ' + [...expected].join(','));
}

function records() {
  const seeds = rows(text('evidence/balance-seeds.csv'), 'index,seed');
  check(seeds.length === 30 && new Set(seeds.map(r => r[1])).size === 30, '应有 30 个不同种子');
  const expected = new Set();
  for (const route of ['trade','service']) for (const strategy of ['random','greedy','planner']) {
    for (const [,seed] of seeds) expected.add(JSON.stringify([route,strategy,seed]));
  }
  const games = rows(text('evidence/balance-games.csv'),
    'route,strategy,seed,win,target_1,goal_1,final_1,margin_1,target_2,goal_2,final_2,margin_2,money,stock,works,trust,order,sail,days,supplies,operation_hash,end_reason,opening_deck');
  for (const game of games) check(expected.delete(JSON.stringify(game.slice(0,3))), '重复或未知策略记录 ' + game.slice(0,3));
  check(!expected.size, '缺策略记录 ' + [...expected][0]);
  const runs = JSON.parse(text('evidence/replays-beta5.json'));
  const names = ['service-clear','trade-clear','failure','failure-restart','service-decision-win',
    'service-decision-lose','trade-decision-win','trade-decision-lose'];
  check(Array.isArray(runs) && names.every(name => runs.some(r => r.name === name && r.initial && r.config &&
    Array.isArray(r.operations) && r.expected)), '固定回放缺件');
}

function audit() {
  const actual = files(), map = inventory(actual);
  delivery(actual, map);
  trace(map);
  records();
  console.log('PASS AUDIT R15/R16 | ' + actual.length + ' 个文件含清单自摘要，18 项需求，180 局策略记录。授权以实际交付和权利依据为准。');
}
if (require.main === module) {
  try { audit(); }
  catch (err) { console.error('FAIL AUDIT R15/R16 | ' + err.message); process.exitCode = 1; }
}
