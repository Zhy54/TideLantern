/* 经典版数据。edits 按方向号覆盖对应字段，未列出的字段沿用 cards.js。 */
(function(root, build) {
  if (typeof module === 'object' && module.exports) module.exports = build(require('./cards.js'));
  else root.HarborClassic = build(root.HarborData);
})(globalThis, function(D) {
'use strict';
const settings = {
  tower: {"back":"community","edits":{"1":{"effect":{"works":2,"sail":1,"order":1},"support":{"metric":"works","amount":3,"dir":0,"sources":["dock"]}},"2":{"cost":{},"gains":{"sail":1}}}},
  pilot: {"back":"community","edits":{"1":{"effect":{"sail":2,"trust":1,"order":1}},"2":{"gains":{"order":2}},"3":{"effect":{"sail":2,"trust":-1,"order":2}}}},
  warehouse: {"back":"commerce","edits":{"1":{"effect":{"stock":3,"works":1,"order":1}},"2":{"gains":{"stock":1}},"3":{"effect":{"stock":2,"works":1,"order":-1}}}},
  merchant: {"back":"commerce","edits":{"2":{"gains":{"sail":2,"stock":1}}}},
  rescue: {"back":"commerce","edits":{"0":{"effect":{"trust":4,"sail":-1,"order":1}},"1":{"effect":{"trust":1,"sail":-1,"order":1},"support":{"metric":"trust","amount":3,"dir":0,"sources":["clinic"]}},"2":{"gains":{"sail":3}},"3":{"effect":{"trust":2,"sail":-2,"works":1},"support":{"metric":"trust","amount":2,"dir":0,"sources":["clinic"]}}}},
  market: {"back":"community","edits":{"1":{"effect":{"money":1,"trust":4,"order":-1}},"2":{"gains":{"trust":1}}}},
  breakwater: {"back":"community","edits":{"1":{"effect":{"works":1,"sail":1,"trust":1},"support":{"metric":"works","amount":2,"dir":0,"sources":["tower"]}},"2":{"gains":{"order":3}},"3":{"effect":{"works":2,"sail":2,"trust":1},"support":{"metric":"works","amount":2,"dir":0,"sources":["tower"]}}}},
  patrol: {"back":"community","edits":{"1":{"effect":{"order":2,"trust":2,"works":1}},"2":{"gains":{"order":2,"sail":1}}}},
  grain: {"back":"commerce","edits":{"2":{"gains":{"works":3}}}},
  clinic: {"back":"community","edits":{"1":{"effect":{"trust":3,"works":1,"order":1}},"2":{"gains":{"stock":2}}}},
  buoy: {"back":"commerce","edits":{"0":{"effect":{"sail":2,"order":2,"works":1}},"1":{"effect":{"sail":1,"trust":1,"works":1}},"2":{"gains":{"sail":2,"order":1}},"3":{"effect":{"sail":1,"order":2,"trust":1}}}},
  dock: {"back":"community","edits":{"0":{"effect":{"works":4,"sail":1,"trust":1}},"1":{"effect":{"works":1,"order":1,"sail":-1},"support":{"metric":"sail","amount":2,"dir":0,"sources":["pilot"]}},"2":{"gains":{"order":2}},"3":{"effect":{"works":2,"sail":-1,"order":1},"support":{"metric":"sail","amount":2,"dir":0,"sources":["pilot"]}}}},
  school: {"back":"community","edits":{"2":{"gains":{"trust":3}}}},
  tax: {"back":"commerce","edits":{"2":{"gains":{"trust":2}}}},
  coldstore: {"back":"commerce","edits":{"2":{"gains":{"money":2}}}},
  fire: {"back":"community","edits":{"2":{"gains":{"order":3}}}},
  fuel: {"back":"commerce","edits":{"2":{"gains":{"works":2}}}},
  ferry: {"back":"commerce","edits":{"2":{"gains":{"sail":2}}}},
  exchange: {"back":"commerce","edits":{"2":{"gains":{"stock":2}}}},
  ledger: {"back":"community","edits":{"2":{"gains":{"money":2,"trust":1}}}}
};

// 每项 effect 是该方向完整的每日基础值。gains 仅在落牌时兑现。
const cards = D.CARDS.map(card => {
  const {back, edits} = settings[card.id];
  const variants = card.variants.map((v, dir) => ({...v, gains: {}, ...edits[dir]}));
  return {...card, back, variants};
});
return {
  cards,
  byId: Object.fromEntries(cards.map(c => [c.id, c])),
  // 行按夏、秋、冬，列按 HarborData.METRICS。
  medium: [[19,19,13,13,13,13],[20,18,13,13,14,12],[18,20,12,13,14,13]],
  shift: { easy: 5, medium: 0, hard: -5 },
  goals: [[70,63,79,84,77,84],[105,94,128,136,124,136],[125,111,154,164,149,164]],
  // 只供初始化画布，取自“潮灯港”的未手换首组。
  sample: ["merchant","fire","fuel","rescue","exchange","warehouse","tower","ledger","market","ferry","clinic","buoy"]
};
});
