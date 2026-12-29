/* 潮灯港 · 按日编制候选席位。仅决定 ID 和入选原因。
 * 调用方维护牌背颜色、回合内移除、查看、项目和补给状态。 */
(function publish(scope) {
  'use strict';

  const metrics = new Set(['money', 'stock', 'works', 'trust', 'order', 'sail']);
  const milestones = new Set([...metrics, 'any', 'two', 'single', 'won']);
  const categories = new Set(['works', 'service', 'order', 'rescue', 'trade', 'storage']);
  const routes = new Set(['service', 'trade']);
  const TUNING = Object.freeze({base:1000, recent:0.5, route:1.5});

  // 回放格式规定以 UTF-16 码元混入 FNV-1a，末尾作 32 位 fmix。
  function seedWord(key) {
    let word = 2166136261;
    for (let i = 0; i < key.length; ++i) word = Math.imul(word ^ key.charCodeAt(i), 16777619);
    word = Math.imul(word ^ (word >>> 16), 0x85ebca6b);
    word = Math.imul(word ^ (word >>> 13), 0xc2b2ae35);
    return word ^ (word >>> 16);
  }

  // Mulberry32。调用者按自己的区间长度取整数，两条序列互不消耗。
  function sampler(dayKey, channel) {
    let state = seedWord(dayKey + '|' + channel);
    return size => {
      state = (state + 0x6d2b79f5) | 0;
      const a = Math.imul(state | 1, state ^ (state >>> 15));
      const b = a ^ (a + Math.imul(a | 61, a ^ (a >>> 7)));
      const unit = ((b ^ (b >>> 14)) >>> 0) / 4294967296;
      return Math.floor(unit * size);
    };
  }

  const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const keysOf = x => x ? [].concat(x) : [];
  const resident = card => !['once','min','max','enter','exit'].some(field => card[field]);

  function stageError(card, flags) {
    for (const key of keysOf(card.enter)) if (flags?.[key] !== true) return 'enter:' + key;
    for (const key of keysOf(card.exit)) if (flags?.[key] === true) return 'exit:' + key;
    return null;
  }

  function malformed(card) {
    if (!categories.has(card.tag)) return 'tag';
    if (card.route != null && !routes.has(card.route)) return 'route';
    if (card.once != null && typeof card.once !== 'boolean') return 'once';
    for (const field of ['enter','exit']) {
      if (card[field] == null) continue;
      const required = keysOf(card[field]);
      if (!required.length || required.some(key => !milestones.has(key))) return field;
    }
    for (const side of ['min','max']) {
      const bounds = card[side];
      if (bounds == null) continue;
      if (!record(bounds)) return side;
      for (const [key,value] of Object.entries(bounds)) {
        if (!metrics.has(key) || !Number.isInteger(value)) return side + ':' + key;
      }
    }
    return null;
  }

  function barrier(card, state, lists) {
    const problem = malformed(card);
    if (problem) return 'invalid:' + problem;
    for (const field of ['active','spent']) if (lists[field].has(card.id)) return field;
    const gate = stageError(card, state.stage);
    if (gate) return gate;
    for (const side of ['min','max']) {
      for (const [key,bound] of Object.entries(card[side] ?? {})) {
        const actual = state.values?.[key];
        if (!Number.isFinite(actual) || (side === 'min' ? actual < bound : actual > bound))
          return 'threshold:' + side + ':' + key;
      }
    }
    return null;
  }

  // 每个 ID 只占一片叶子。沿累计票数找中签叶，沿父链扣票，保持其余叶子的顺序。
  function extract(rows, count, roll) {
    if (count <= 0) return [];
    if (count >= rows.length) return rows;
    let base = 1;
    while (base < rows.length) base *= 2;
    const mass = new Float64Array(2 * base);
    rows.forEach((row,i) => { mass[base + i] = row.tickets; });
    for (let node = base - 1; node; --node) mass[node] = mass[2*node] + mass[2*node+1];
    return Array.from({length:count}, () => {
      let cursor = 1, ticket = roll(mass[1]);
      while (cursor < base) {
        cursor *= 2;
        if (ticket >= mass[cursor]) {
          ticket -= mass[cursor];
          ++cursor;
        }
      }
      const result = rows[cursor - base];
      while (cursor) {
        mass[cursor] -= result.tickets;
        cursor = Math.floor(cursor / 2);
      }
      return result;
    });
  }

  function offer(state) {
    const requireField = (ok, key) => {
      if (!ok) throw new TypeError('候选参数无效 · ' + key);
    };
    requireField(record(state), 'input');
    requireField(typeof state.seed === 'string', 'seed');
    requireField(Number.isInteger(state.day) && state.day > 0, 'day');
    requireField(routes.has(state.route), 'route');
    requireField(state.values == null || record(state.values), 'values');
    const capacity = state.limit ?? 20;
    const reserved = state.stageSlots ?? 0;
    for (const [key,n] of [['limit',capacity],['stageSlots',reserved]])
      requireField(Number.isInteger(n) && n >= 0, key);
    const array = key => {
      const items = state[key] ?? [];
      requireField(Array.isArray(items), key);
      return items;
    };
    const lists = {};
    for (const key of ['deck','active','spent','recent','avoid','fresh']) lists[key] = new Set(array(key));

    const reasons = new Map(), index = new Map();
    array('catalog').forEach((card,i) => {
      if (!record(card)) reasons.set('#' + i, 'invalid:entry');
      else if (typeof card.id !== 'string' || !card.id.trim()) reasons.set('#' + i, 'invalid:id');
      else index.set(card.id, index.has(card.id) ? null : card);
    });
    for (const id of lists.deck)
      if (typeof id === 'string' && !index.has(id)) reasons.set(id, 'deck-missing');

    const roster = [];
    for (const id of Array.from(index.keys()).sort()) {
      const card = index.get(id);
      const denied = card ? barrier(card,state,lists) : 'duplicate';
      if (denied) {
        reasons.set(id, denied);
        continue;
      }
      const owner = lists.deck.has(id) ? 'deck' : 'pool';
      const rate = card.route === state.route ? TUNING.route : 1;
      const tickets = TUNING.base * rate * (lists.recent.has(id) ? TUNING.recent : 1);
      const fresh = lists.fresh.has(id);
      roster.push({id,owner,tickets,fresh,focused:keysOf(card.enter).some(k=>metrics.has(k)),
                   rested:!lists.avoid.has(id)});
      reasons.set(id, owner + '-cut');
    }

    // 统一席位调度。只给真实可用的组外候选留位，刚换入的个人牌先占一席。
    const key = state.seed + '|' + state.day;
    const roll = sampler(key,'pick');
    const selected = new Set();
    const room = () => capacity - selected.size;
    function fill(owner, seats, qualifies) {
      if (seats <= 0) return 0;
      const options = roster.filter(r => r.owner === owner && !selected.has(r.id) && qualifies(r));
      const batch = extract(options, seats, roll);
      for (const {id} of batch) {
        selected.add(id);
        reasons.set(id,owner);
      }
      return batch.length;
    }
    fill('deck', Math.min(1, room()), r => r.id === state.swap);
    const publicSeats = Math.min(room(), reserved, roster.filter(r => r.owner === 'pool').length);
    const personalSeats = room() - publicSeats;
    const priority = fill('pool', publicSeats, r => r.fresh && r.focused);
    fill('pool', publicSeats - priority, r => r.fresh);
    for (const owner of ['deck','pool']) {
      const seats = owner === 'deck' ? personalSeats : room();
      const used = fill(owner, seats, r => r.rested);
      fill(owner, seats - used, r => !r.rested);
    }

    // 独立排位。逐个确定末席，用尚未排位的尾项填补空缺。
    const available = Array.from(selected).sort();
    const ids = new Array(available.length);
    const place = sampler(key,'order');
    while (available.length) {
      const at = place(available.length);
      const id = available[at], tail = available.pop();
      if (at < available.length) available[at] = tail;
      ids[available.length] = id;
    }
    return {ids, reasons:Object.fromEntries(reasons)};
  }

  const api = Object.freeze({offer, resident, stageError, TUNING});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else scope.HarborPool = api;
})(globalThis);
