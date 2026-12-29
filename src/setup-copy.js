(function (root) {
  'use strict';

  // Season indices follow the game calendar. Only harbor offers spring.
  const seasons = [
    ["烛莓街开市了，趁晴夏这十二天，把湾外的白帆迎进港。","The market opens on Wickberry Row. You have 12 summer days to welcome the sails offshore.","ウィックベリー通りに市が立つ夏の12日間、沖の白い帆を港に迎えましょう。"],
    ["雾秋二十天，浓雾一遮住星冠岬，渡船就得听哨慢行。","Over 20 autumn days, ferries slow and follow the whistle when fog hides Starcrown Point.","秋の20日間、濃霧で星冠岬が隠れると、渡船は笛を頼りに徐行します。"],
    ["寒冬二十四天，强风寒潮会拖慢煤船，别让面包房断了炉火。","Keep the bakery warm through 24 winter days as gales and cold snaps delay coal ships.","冬の24日間、強風や寒波で石炭船が遅れても、パン屋の窯の火は絶やせません。"],
    ["接过抵债的旧港钥匙，在春雨里试着当三天港主，也可直接入夏。","An old port settles a debt. Take the keys for three rainy spring days or skip to summer.","借金のかたに受け取った港の鍵で始まる春の3日間は、飛ばして夏からでも遊べます。"]
  ];
  const copy = {
    easy: ['起步宽裕，目标所需增量较小。','Start with ample reserves and less ground to gain.','元手に余裕があり、目標までの上げ幅も小さめです。'],
    medium: ['起步储备适中，目标比简单更远。','Moderate reserves and a bigger climb than on Easy.','元手は標準で、目標までの上げ幅は簡単より大きめです。'],
    hard: ["储备最少，目标最远，每一步都要精打细算。","You start with the least and have the furthest to go.","元手は最少、目標までの道のりは最長です。"],
    harbor: ["三档起点和目标相同，上栏可见六项现值与双目标。","Same start and goals on all levels. All six readings and both targets stay visible.","初期値と目標は全難度共通。上部に6項目の現在値と2つの目標を表示。"],
    common: ["六项现值和双目标始终可见，确认过日前可撤销安排。","All six readings and both targets stay visible. Undo plans before ending the day.","6項目の現在値と目標は常に表示。日を終える前なら配置を取り消せます。"],
    exact: ['立即看净变化，每日看具体数值，牌面提示联动。','Cards show the net change now, exact daily effects and links between projects.','カードに即時の差引額、毎日の増減値、事業の連動を表示します。'],
    arrows: ['立即看净值，每日看升降箭头，牌面不提示联动。','See exact net changes now and arrows for daily effects. Cards give no link hints.','即時の差し引きは数値、毎日の増減は矢印で表示。カードに連動のヒントはありません。'],
    hidden: ['听清船家和街坊的难处，港口的命运在您手里。','Listen to the crews and townsfolk. The harbor’s fate is in your hands.','船乗りや住民の声に耳を傾けて。港の命運はあなたの手にかかっています。'],
    dates: ['牌面写明行动和日期，隐藏收支与联动，不能预览。','Cards show actions and dates. No amounts, link hints or preview.','カードに行動名と日程を表示。収支の表示や連動のヒント、予測はありません。'],
    draft: ['放下牌后，上栏会显示即时变化。','Place a card to see immediate changes in the top bar.','札を置くと即時の変化が画面上部に出ます。'],
    forecast: ["最多预览三天，逐项结算，日终可查明细和联动算式。","Preview up to three days. See each result, then check the ledger and link calculations.","最長3日分を予測。一件ずつ精算し、日末に明細と連動の計算式を確認できます。"],
    delegatePreview: ["最多预览三天，含今日代办，立即收支仍有数字。","Preview up to three days, including today’s automatic moves and exact upfront amounts.","最長3日分の予測に今日のおまかせ分と即時の収支額も出ます。"],
    trend: ["结算看箭头，过日后点日期可查商船联动来源，不列算式。","Results use arrows. After settlement, tap the date for merchant links, without formulas.","精算は矢印で表示。精算後に日付を押すと商船の連動元が分かります。計算式は出ません。"],
    blind: ['结算时最多四个项目一起播放，最后列出六项数值。','Watch up to four projects at once, then see all six totals.','最大4件の様子が同時に流れ、最後に6項目の数値が出ます。'],
    clear: ['过日清空未用手牌，不会替你安排。','Unused cards are discarded at day’s end. Nothing is played for you.','日末に未使用の手札は捨てられ、自動では使われません。'],
    duty: ["过日时，未用牌由系统随机选方向出牌、续期或撤换。","At day’s end, unused cards may be played in a random direction, extend a project or replace one.","日末に余った手札はランダムな向きでの配置、延長、入れ替えに使われます。"],
    unused: ["只看牌或转向仍算未用，放置或续期才算用掉。","Only placing a card or renewing uses it. Looking or turning doesn’t.","見る、回すだけでは未使用です。配置か延長に使いましょう。"],
    peek: ["每天可先看三次，不占取牌次数，放回不退查看次数。","Three peeks a day, separate from draws. Returning a card still costs a peek.","1日3回、取る枚数とは別に確認できます。戻しても確認回数は戻りません。"],
    noPeek: ['翻开就算取牌，不能先看再放回。','Revealing a card takes it. No peeking first.','めくった札は手札に入ります。先に見て戻すことはできません。'],
    take: ['不能先看再拿，也没有结算预览。','Take cards sight unseen. No settlement preview.','取る前の確認も、精算の予測もできません。'],
    risk: ['有空位也可能撤换旧项目，无可行安排才跳过。','Even with space, a project may be replaced. Only cards with no legal move are skipped.','空きがあっても事業を入れ替えることがあります。使い道がない時だけ見送ります。'],
    undo: ["确认过日前可撤销安排，未用牌过日清空，不代办。","Undo plans before ending the day. Unused cards are discarded without automatic play.","日を終える前なら配置を取り消せます。余った手札は自動で使わずに捨てます。"]
  };

  function describe(cfg = {}, lang = 'zh') {
    const harbor = cfg.ruleset === 'harbor';
    const i = lang === 'ja' ? 2 : lang === 'en' ? 1 : 0;
    const season = cfg.season ?? (harbor ? 3 : 0);
    const levels = {};
    for (const level of ['easy','medium','hard']) {
      const easy = level === 'easy', hard = level === 'hard';
      const keys = harbor ? ['harbor',easy ? 'peek' : hard ? 'noPeek' : 'take'] : [level,'common'];
      keys.push(easy ? 'exact' : hard ? 'hidden' : 'arrows');
      if (easy) keys.push('forecast');
      else if (hard) keys.push('dates','draft','blind');
      else {
        if (!harbor) keys.push('delegatePreview');
        keys.push('trend');
      }
      if (harbor) keys.push('undo');
      else if (easy) keys.push('clear');
      else keys.push('duty','risk','unused');
      levels[level] = keys.map(k => copy[k][i]);
    }
    const survival = [
      '日结后资金、库存同时为零即败，当天刚达标也不例外。',
      'If funds and stock both end the day at zero, you lose even if you just met both goals.',
      '精算後に資金と在庫が両方ゼロなら、その日に両目標を達成しても敗北です。'
    ][i] + (harbor ? [
      '含宽限期，初春教学和胜后探索除外。',
      ' This includes grace days, but not the spring tutorial or exploration after victory.',
      '猶予期間も対象です。春の練習と勝利後の探索は除きます。'
    ][i] : '');
    return {season: !harbor && season === 3 ? '' : (seasons[season]?.[i] || ''), levels, survival};
  }
  root.HarborSetupCopy = Object.freeze({describe});
  if (typeof module === 'object' && module.exports) module.exports = root.HarborSetupCopy;
})(globalThis);
