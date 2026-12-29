/* 经典版开发起点。提供数据访问、确定性随机工具和第一天的示例状态。 */
(function(root, build) {
  if (typeof module === 'object' && module.exports) {
    module.exports = build(require('./cards.js'), require('./classic-data.js'));
  } else root.HarborRules = build(root.HarborData, root.HarborClassic);
})(globalThis, function(D, C) {
'use strict';
const clone = value => JSON.parse(JSON.stringify(value));
const TODO = task => ({ok:false, code:'TODO', message:'待实现：' + task});
const cardFor = (state, id) => C.byId[id];

function hash(value) {
  let h = 2166136261;
  for (const ch of String(value)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return (h >>> 0) || 0x6d2b79f5;
}
function next(seed) {
  let x = (seed >>> 0) || 0x6d2b79f5;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return (x >>> 0) || 0x6d2b79f5;
}
function randomize(list, seed) {
  const array = list.slice();
  let rng = seed;
  for (let i = array.length - 1; i > 0; --i) {
    rng = next(rng);
    const j = rng % (i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return {array, rng};
}

// TODO 实现二十取十二、产出检查及新局换牌。样例只用于启动画布。
function classicOpening(seed) {
  return C.sample.slice();
}
function newGame(config = {}) {
  const {season = 0, route = 'service', difficulty = 'medium', campaign = false} = config;
  const seed = String(config.seed ?? '潮灯港');
  const deck = (config.deck ?? classicOpening(seed)).slice();
  const targets = (config.targets ?? D.ROUTES[route].targets).slice();
  const deadline = D.SEASONS[season].days;
  const values = {}, goals = {};
  D.METRICS.forEach((k, i) => {
    values[k] = C.medium[season][i] + C.shift[difficulty];
    if (targets.includes(k)) goals[k] = C.goals[season][i];
  });
  const deal = randomize(deck, hash(seed + '|' + season + '|deck'));
  const slots = Array(12).fill(null);
  slots[0] = {id:'buoy', dir:2, placed:-1, start:0, end:1, serial:1, renewed:false};
  slots[1] = {id:'tower', dir:1, placed:0, start:2, end:4, serial:2, renewed:false};
  // TODO 校验输入，生成天气，补齐跨季、回放和结局所需状态。
  return {
    ruleset:'standard', seed, season, route, difficulty, campaign, day:1, deadline,
    values, targets, goals, deck, hand:deal.array.slice(0,3), drawPile:deal.array.slice(3),
    deckRng:deal.rng, slots, serial:2, phase:'plan', supply:[], history:[], previousStarts:[],
    start:clone({seed, season, route, difficulty, campaign, targets, deck})
  };
}

function prepare(state, actions = []) { return TODO('一次校验整批安排并预留开日费用'); }
function preview(state, actions = []) { return TODO('按难度显示共用结算的预览'); }
function confirm(state, actions = []) { return TODO('代办余牌，结算本日并检查目标'); }
function replenish(state, newCard = null, oldCard = null) { return TODO('四日补给、换牌和重洗'); }
function nextSeason(state, config = {}) { return TODO('连续经营的换季与继承'); }
function restart(state, overrides = {}) { return newGame({...state.start, ...overrides}); }
function replay(config, operations) { return TODO('按初始配置和操作顺序复盘'); }

return {newGame, prepare, preview, confirm, replenish, nextSeason, restart, replay,
  clone, classicOpening, cardFor, hash, next, randomize};
});
