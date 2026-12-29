/* 起始工程只绘制第一天。补齐操作、预览和日结后再扩展 render。 */
(function() {
'use strict';
const D = HarborData, R = HarborRules;
const el = id => document.getElementById(id);
const ctx = el('scene').getContext('2d');
let state;

function text(value, x, y, size = 16, color = '#edf4f6', width = 1060) {
  ctx.fillStyle = color;
  ctx.font = size + 'px system-ui, sans-serif';
  ctx.fillText(value, x, y, width);
}
function panel(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function render() {
  panel(0, 0, 1120, 650, '#162b3c');
  panel(0, 0, 1120, 150, '#254d5d');
  text(D.SEASONS[state.season].name + ' · 第 ' + state.day + ' / ' + state.deadline + ' 天', 24, 39, 24);
  text('储备与季末目标', 24, 75, 16, '#bfdae2');
  D.METRICS.forEach((k, i) => {
    const goal = state.goals[k];
    text(D.NAMES[i] + '  ' + state.values[k] + (goal ? ' / ' + goal : ''),
      24 + i * 181, 118, 19, goal ? '#ffda93' : '#edf4f6');
  });
  state.slots.forEach((p, i) => {
    const x = 24 + (i % 6) * 181, y = 167 + Math.floor(i / 6) * 119;
    panel(x, y, 165, 104, p ? '#2c5961' : '#20384a');
    text('场位 ' + (i + 1), x + 12, y + 25, 15, '#bfdae2');
    if (!p) return;
    const v = R.cardFor(state, p.id).variants[p.dir];
    text(v.title, x + 12, y + 57, 18);
    text('第 ' + p.start + ' 至 ' + p.end + ' 天生效', x + 12, y + 88, 15, '#ffda93');
  });
  text('今日手牌', 24, 427, 17);
  state.hand.forEach((id, i) => {
    const card = R.cardFor(state, id), x = 24 + i * 362;
    panel(x, 445, 346, 180, '#234858');
    text(card.name, x + 16, 479, 21, '#ffda93');
    text(card.lore, x + 16, 512, 15, '#edf4f6', 314);
    text('待实现 · 选向与落位', x + 16, 593, 16, '#bfdae2');
  });
}
function init() {
  state = R.newGame({
    seed:el('seed').value, season:Number(el('season').value),
    route:el('route')?.value || 'service', difficulty:el('difficulty')?.value || 'medium'
  });
  el('status').textContent = '已初始化。选牌、放置和结算请从 rules.js 的待办接口开始。';
  render();
}
el('start').onclick = init;
el('step').onclick = () => {
  const res = R.confirm(state, []);
  el('status').textContent = res.message || (res.ok ? '已确认' : '未确认');
  if (res.ok) {
    state = res.state;
    render();
  }
};
init();
})();
