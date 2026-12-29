(function (root) {
  'use strict';

  // A tilde separates phrases that can move together to the next line.
  const seasons = [
    "白帆进港，~烛莓街又开市了。|White sails dock. Wickberry Row stirs.|白い帆が岸に着き、~ウィックベリー通りに市が戻る。",
    "雾笼星冠岬，~渡船循着哨声慢行。|Fog veils Starcrown Point. Ferries follow the whistle.|霧に包まれた星冠岬。~渡し船が笛の音をたどる。",
    "寒潮拖慢了煤船，~面包房还等着生火。|Cold delays the coal ship. The bakery waits.|寒波で石炭船が遅れ、~パン屋は燃料を待っている。",
    "春雨里，~你接过了旧港的钥匙。|In spring rain, you take the keys to the port.|春の雨の中、~古い港の鍵を受け取る。"
  ];
  const names = ["晴夏|Summer|夏","雾秋|Autumn|秋","寒冬|Winter|冬","初春|Spring|春"];
  const copy = {
    menuAbout: "关于与致谢|About|概要・謝辞",
    hideMenu: "隐藏|Hide|隠す",
    showMenu: "显示菜单|Show menu|メニュー表示",
    standard: "经典版|Classic|クラシック版",
    harbor: "增强版|Enhanced|拡張版",
    standardIntro: "每天发 3 张，~四天打完一副牌。|Get 3 cards a day. ~One deck lasts 4 days.|毎日3枚ずつ配られ、~4日でデッキを一巡。",
    harborIntro: "每天摊开 10 张牌背，~由您挑 3 张。|Pick 3 of 10 ~face-down cards daily.|毎日、裏向きの10枚から~自分で3枚選ぶ。",
    standardGoals: "六项目标任选两项，~季末结算时都要达标。|Choose 2 of 6 goals. ~Meet both on the last day.|6項目から2つ選び、~最終日に両方を達成。",
    harborGoals: "每条路线三选二，~两项达标可提前获胜。|Pick 2 of 3 route goals. ~Meet both to win early.|方針ごとに3項目から2つ。~両方達成で早期勝利。",
    setup: "开局安排|Voyage setup|開始設定",
    rules: "玩法规则|How to play|遊び方",
    launch: "开始经营|Open port|経営開始",
    randomSeed: "随机|Random|ランダム",
    randomClassic: "随机生成种子，重新抽取 12 张牌|Random seed and a new draw of 12 cards|ランダムなシードで12枚を引き直す",
    randomHarbor: "随机生成种子|Random seed|ランダムなシードを生成",
    customize: "自选目标和牌组|Choose goals and cards|目標とデッキを選ぶ",
    adjustSeason: "调整下季目标|Change next season’s goals|次の季節の目標を変更",
    offerPlan: "改用民生|Use Community|暮らしに変更",
    swapLimit: "开港前最多换掉原来的 3 张牌。|Swap at most 3 of your starting cards.|交換できるのは最初の12枚のうち3枚まで。",
    standardPlan: "已抽好 12 张，开港前最多能换 3 张。|12 cards drawn. Swap up to 3 before opening.|12枚を抽選済み。開始前に3枚まで交換できる。",
    harborPlan: "所选的牌和公共委托都有机会出现在港口。|Your cards and public requests can both turn up.|選んだ札と港に届く依頼が候補になる。",
    springPlan: "初春使用教学牌组，先熟悉拿牌和安排。|Practise drawing and playing cards with the tutorial deck.|春は練習用デッキで札の取り方と使い方を覚える。",
    lockedSeason: "先完成上一季，再来这里开港。|Finish the previous season first.|先に前の季節をクリアしてください。",
    clear: "已通关|Completed|クリア済み",
    path: "关卡开放|Unlocking seasons|季節の開放",
    path0: "从晴夏开始，获胜后依次开放雾秋、寒冬。|Start in summer. Win to unlock autumn, then win autumn to unlock winter.|夏に勝つと秋、秋に勝つと冬が開放される。",
    path1: "先完成初春的三天教学，再从晴夏开始。晴夏获胜开放雾秋，雾秋获胜开放寒冬。|Complete 3 days of practice in spring to unlock summer. Win summer for autumn, then win autumn for winter.|春の3日間の練習で夏が開放される。夏に勝つと秋、秋に勝つと冬へ進める。",
    replaySeason: "单季获胜也能开放下一季。已开放的季节可以重玩，当前玩法的通关进度在各难度间共用。|A one-season win also unlocks the next season. Replay any open season. All difficulties share progress for this mode.|単季でも勝てば次の季節が開く。開放した季節は何度でも遊べる。この遊び方での進行状況は全難易度で共通。",
    deckCheck: "发牌前会检查整副牌里能带来资金、库存和民生收益的项目。实际收支取决于拿到的牌和您的安排。|Before the deal, the whole deck is checked for sources of funds, stock and community benefits. Actual returns depend on what you draw and how you play.|配る前に、デッキ全体に資金、在庫、暮らしを支える札があるかを確認する。実際の収支は配られた札と使い方で変わる。",
    unlock0: "完成初春开放晴夏。|Finish spring to unlock summer.|春を終えると夏が開く。",
    unlock1: "晴夏获胜开放雾秋。|Win summer to unlock autumn.|夏に勝つと秋が開く。",
    unlock2: "雾秋获胜开放寒冬。|Win autumn to unlock winter.|秋に勝つと冬が開く。",
    setup0: "从 20 张牌里抽出 12 张。~每天依次发 3 张，四天一轮。|Start with 12 cards drawn from 20. You get 3 in order each day for 4 days.|20枚から無作為に12枚を引く。~毎日順に3枚ずつ配られ、4日で一巡する。",
    setup1: "每天从 10 张背牌里挑 3 张。~两张同色，一张异色。|Pick 3 of 10 face-down cards daily. Take 2 of one colour and 1 of the other.|毎日、裏向きの10枚から3枚選ぶ。~同じ色を2枚、別の色を1枚。",
    days: "{d} 天|{d} days|{d}日間",
    training: "教学 · 3 天|3-day tutorial|練習・3日間",
    next0: "获胜后可带牌组入秋，~路线和目标都能调整。|Carry your winning deck into autumn. You may change routes and goals.|勝った時のデッキで秋へ。~方針も目標も変更できる。",
    next1: "获胜后可带牌组入冬，~沿用路线，目标可调整。|Carry your winning deck and route into winter. You may change goals.|勝った時のデッキと方針で冬へ。~目標は変更できる。",
    only0: "只经营{s}，~分出胜负后结束本局。|Play {s} only. The game ends when you win or lose.|{s}だけを遊ぶ。~勝敗が決まると終了。",
    only1: "只经营{s}，~获胜后可留在港口自由经营。|Stay in {s}. You can keep playing after a win.|{s}だけを遊ぶ。~勝った後は自由経営もできる。",
    final0: "寒冬是最后一季。~本季分出胜负后结束。|Winter is the last season. The voyage ends with a win or loss.|冬が最後の季節。~勝敗が決まると終了。",
    final1: "寒冬是最后一季。~获胜后可留在港口，~自由经营至第 60 天。|Winter is the last season. After a win, you can stay through day 60.|冬が最後の季節。~勝った後は60日目まで自由に遊べる。",
    spring: "三天教学不计胜负。~之后可入夏，~也可留下熟悉港口。|Practise for 3 days without winning or losing. Then move on to summer or stay to explore.|3日間の練習に勝敗はない。~その後は夏へ進むか、~港に残って練習できる。",
    reserveRule: "开局时，六项储备的平均值在简单难度下为 20，中等为 15，硬核为 10。每季的分配各有不同。|The six starting values average 20 on Easy, 15 on Medium and 10 on Hard. The mix varies by season.|開始時の6項目の平均は、「簡単」で20、「普通」で15、「難しい」で10です。内訳は季節によって変わります。",
    win: "胜负与换季|Season & goals|勝敗と季節",
    play: "拿牌与安排|Cards & jobs|手札と配置",
    levelInfo: "三档难度|Difficulty|難易度",
    outcome: "本季目标|Season goals|今季の目標",
    judgment: "日结顺序|End of day|精算の順序",
    empty: "每天结算完，先看资金和库存。两项都为零就失败，即使同一天达成了目标。只耗尽一项，或结算途中一度归零，都不会因此判负。|Check funds and stock after all entries settle. If both are zero, you lose even if you met both goals that day. One empty reserve or a temporary zero is safe.|一日の精算後に資金と在庫を確認。両方がゼロなら、同日に目標を達成しても敗北。片方だけがゼロの場合や、精算途中の一時的なゼロでは敗北しない。",
    classicWin: "第 {d} 天日结时，两项都达到目标才算赢，差一项就失败。提前达到也要守到最后一天。没有宽限期或胜后自由经营。|Both goals must be met at the end of day {d} or you lose. Hold any early lead until then. No grace period or free play.|{d}日目の精算で両方の目標を達成すれば勝利。一つでも欠ければ敗北。早く達成しても最終日まで維持する。猶予期間も勝利後の自由経営もない。",
    harborWin: "日结后首次同时达到两项目标，本季就赢了。四日回顾的奖励让两项达标，也能获胜。|Win the first time both targets are met at settlement. A reward from the four-day review can also secure the win.|精算で初めて二つの目標を同時に達成した時点で勝利。4日ごとの振り返りの報酬で達成してもよい。",
    grace: "第 {d} 天还没达标时|If short on day {d}|{d}日目に未達なら",
    graceText: "场上没有跨期项目就失败。有项目跨期时，宽限到其中最晚的结束日。期限只定一次，不能续期。宽限期仍检查资金和库存，最后一晚仍未达标就失败。|Lose unless a project runs past the deadline. Grace lasts until the latest of those end dates. It cannot move, and jobs cannot be extended. The same reserve check applies. Miss either target on the final night and you lose.|期限を越える事業がなければ敗北。あれば最も遅い終了日まで猶予がつく。期限は固定で延長は不可。資金と在庫の判定も続く。最終夜に両方を達成していなければ敗北。",
    after: "获胜之后|After a win|勝利後",
    stay: "可选择自由经营，玩到本季第 {cap} 天。目标回落或钱货用尽都不影响胜果。选择留下后，要玩到期满。|You may stay through day {cap} of this season. A shortfall or empty reserves cannot reverse a win. Staying means playing to that day.|今季の{cap}日目まで自由経営を選べる。目標を下回ったり資金と在庫が尽きたりしても勝利は変わらない。続ける場合は期限まで遊ぶ。",
    carry: "下一季沿用获胜时的牌组、难度和种子，保留往季记录。可以重选目标。六项储备和场上项目按新一季重新安排。|Carry over your winning deck, difficulty, seed and history. Choose goals again. All six values and the board reset for the new season.|勝利時のデッキ、難易度、シードと記録を引き継ぐ。目標は選び直せる。六つの初期値と盤面は新しい季節に合わせてリセットされる。",
    routes0: "入秋可以改选路线，入冬沿用雾秋的路线。|You can switch routes in autumn. Winter keeps autumn’s route.|秋に方針を変えられる。冬は秋の方針を引き継ぐ。",
    routes1: "入冬沿用雾秋的路线。|Winter keeps your autumn route.|冬は秋の方針を引き継ぐ。",
    finish: "本季结束后不再换季。|There is no next season.|次の季節には進まない。",
    prologue: "初春没有达标要求。即使日结后资金和库存都用完，也不会判负。前三天依次练习取牌、代办和转向。|There are no goal or reserve checks in spring. Practise drawing, automatic moves and turning cards over three days.|春は目標も資金と在庫による敗北もない。3日間で札の取り方、代行、向きの変更を練習する。",
    toSummer: "从初春到晴夏|From spring to summer|春から夏へ",
    move: "完成三天教学后开放晴夏。可以直接入夏，也可先在初春自由经营到第 15 天。入夏默认走民生路线，可另选路线和目标。使用所选路线的初始牌组，初春的进度不带入。|Finish 3 days of practice to unlock summer. Move on now or stay through day 15 of spring. Summer defaults to Community. You may change routes and goals. Use the chosen route’s starting deck. Spring progress does not carry over.|3日間の練習で夏が開放される。すぐ夏に入るか、春の15日目まで自由に遊べる。夏は「暮らし」が初期設定。方針と目標は変更でき、選んだ方針の初期デッキを使用する。春の進行は引き継がない。",
    draw0: "新开局从 20 张牌里随机抽出 12 张，同一种子抽到的牌相同。开港前最多把其中 3 张换成余下的牌，换回原牌就退还名额。每天发 3 张，一起翻开后入手，四天一轮。若本季继续，可从两张补给中挑一张换掉旧牌，也可保留牌组。|A new game draws 12 of 20 cards. The same seed gives the same draw. Before starting, swap up to 3 for cards from the remaining 8. Restoring an original card frees a swap. Each day, 3 cards flip over together before entering your hand. Every 4 days, if play continues, swap an old card for one of two offers or keep your deck.|新しいゲームでは20枚から12枚を無作為に引く。同じシードなら同じ12枚になる。開始前に残り8枚と最大3枚まで交換でき、元の札を戻すと交換枠も戻る。毎日3枚の裏札が一斉にめくられ、手札に入る。4日ごとに補給の2枚から1枚を選んで交換するか、そのまま続ける。",
    draw1: "选 12 张可重复使用的牌，至少 3 张开局就能出现。港口还会送来公共委托，后续委托随经营情况变化。每四天回顾近况，领取奖励，也可换一张牌。|Choose 12 reusable cards, at least 3 available from the start. Public requests change with the port. Review every four days for rewards and an optional swap.|繰り返し使える12枚のうち、最初から出る札を3枚以上選ぶ。港の状況に応じて依頼も届く。4日ごとに振り返り、報酬を受け取り1枚交換できる。",
    fan: "每天摊开 10 张背牌。点选或下拉拿牌，原位留空，其余牌不动。点「结束本日」时若没拿满 3 张，系统从余下的背牌中随机补足。最终三张必须是两张同色、另一张异色。|Each day, tap or pull down to take cards from 10 face-down choices. Gaps stay empty. When you select “End day”, the game draws at random from the remaining cards until 3 have been taken, 2 of one colour and 1 of the other.|毎日10枚の裏札を並べる。タップか下に引いて取る。空きはそのまま。「日を終える」を選んだ時に3枚に足りなければ、残りの裏札からランダムに補う。最終的に同じ色が2枚、別の色が1枚になる。",
    take: "拿牌与补给|Cards and resupply|手札と補給",
    handle: "手里的牌|In your hand|手札の操作",
    how: "点方向或拧牌角，手牌可以反复转向。再点一次手牌或按 Esc 暂存，方向保留。拖动中按 Esc 取消。点空位、拖牌边或选自动放置都可以出牌。把牌拖到允许续期的项目上，可以用这张牌续一天。|Tap a direction or twist a corner. Tap the card again or press Esc to stow it without changing direction. Esc also cancels a drag. Tap an open berth, drag an edge or use Auto place. Drop on an eligible job to spend the card for an extra day.|向きの選択か角の回転で向きを変える。もう一度押すかEscで向きを保って戻す。ドラッグ中のEscは中止。空き枠の選択、縁のドラッグ、自動配置で札を置く。延長できる事業に重ねると手札1枚で1日延長する。",
    fees: "场上有 12 个位置。当日费用只能用开日储备支付，新收入不能垫付。点「结束本日」时，先算立即收支，再算当天生效的项目。|There are 12 berths. Pay from opening reserves only. Today’s income cannot cover costs. At day’s end, immediate changes settle before active jobs.|枠は12か所。費用は一日の開始時の蓄えで支払い、当日の収入は先に使えない。日を終えると、即時の収支、当日有効な事業の順で精算する。",
    jobs: "续期与终止|Extend or stop|延長と終了",
    renew: "用一张未安排的手牌，按原方向延长一天，每个项目限一次。续期不会重复获得立即收益。终止会停止今天及以后的效果，已付费用不退。|Spend an unused card to extend a job by one day in its current direction, once per job. Do not collect immediate gains again. Stopping cancels today’s and future effects without a refund.|未使用の手札1枚で、同じ向きのまま1日延長できる。各事業1回までで、即時収入は再発生しない。終了すると当日以降の効果が止まり、費用は戻らない。",
    job0: "仅在最后一个生效日可续期。终止旧项目后，当天就能使用腾出的场位。|Extend only on the final active day. A berth you clear can be used again that day.|延長できるのは有効期間の最終日のみ。事業を終了して空いた枠は当日から使える。",
    job1: "能否续期或终止，要看该项目的方向和进度。宽限期不能续期。|Direction and progress determine whether a job can be extended or stopped. No extensions during grace.|延長と終了の可否は向きと進行状況による。猶予中は延長不可。",
    common: "六项现值和本季目标始终可见。预览不会替未来几天出牌。|All levels show current values and goals. Forecasts assume no new moves on later days.|六つの現在値と目標をいつでも確認できる。予測に翌日以降の新しい行動は含まれない。",
    easy: "简单|Easy|簡単",
    medium: "中等|Medium|普通",
    hard: "硬核|Hard|難しい",
    helpEasy: "即时收支看净额，每日变化看数值。可查看联动来源和结算明细，最多预览 3 天。结束本日前可以撤销手牌的安排。|See net amounts now, daily figures, links and detailed results. Forecast up to 3 days. Undo a card play before ending the day.|即時の差額、毎日の数値、連携元と精算の詳細を表示。最大3日間予測できる。日末までは手札の使用を取り消せる。",
    three: "每天可先看 3 次，点选查看或向上拉。放回原位也消耗一次查看，不占拿牌次数。|Peek 3 times a day by tapping the peek option or pulling up. Returning a card costs a peek but no draw.|毎日3回、下見を選ぶか上に引いて確認できる。元に戻しても下見を1回使うが、取った枚数には含まれない。",
    helpMedium0: "立即收支看净额，每日变化看箭头。部分牌会提示同日联动加成的方向，不列来源和加成数值。结束本日前可以撤销手牌的安排。最多预览 3 天，含今天的代办。|See immediate net amounts and daily arrows. Some cards show the direction of a same-day bonus without naming its source or amount. Undo a card play before ending the day. Forecast up to 3 days, including today’s automatic moves.|即時の収支は差額、毎日の変化は矢印で表示。一部の札では同日の連携効果の向きも分かるが、連携元と加算値は表示されない。日末までは手札の使用を取り消せる。当日の代行を含め最大3日間予測できる。",
    helpMedium1: "立即收支看净额，每日变化看箭头。部分受益牌也会标出同日联动的加成方向。不能先看或预览。结束本日前可以撤销手牌的安排。|See immediate net amounts and daily arrows. Some cards also show the direction of same-day bonuses. No peeks or forecast. Undo a card play before ending the day.|即時は差額、毎日は矢印で表示。一部の札では同日の連携効果の向きも分かる。下見も予測もない。日末までは手札の使用を取り消せる。",
    trend: "日结看箭头，日结后可点日期查看商船联动来源，不列算式。|Results use arrows. Tap the date after settlement to see merchant links without formulas.|精算は矢印で表示。日末に日付を押すと商船の連携元を確認できる。計算式は出ない。",
    helpHard: "牌面保留行动和日期，隐藏收支与联动，不能预览。成功落牌后，上栏仍显示即时变化。结算时每组最多同时播放 4 个项目，最后可见六项数值。|Cards show actions and dates. No amounts, link hints or forecast. The top bar still updates after placement. Watch up to 4 jobs at once, then see all six totals.|カードに行動と日付を表示し、収支と連携は伏せる。予測はできない。配置後の即時変化は上部に反映される。精算は最大4件ずつ表示し、最後に6項目の数値を確認できる。",
    noPeek: "不能先看背牌。|No peeks.|下見はできない。",
    boundary: "没放成或中途取消都可以重选。手牌一旦用掉，这次安排就不能撤销。|Try again if a move fails or you cancel it. Once you use a card, that move is final.|配置に失敗したり途中でやめたりしたときは選び直せる。手札を一度使うと、その手は取り消せない。",
    undo: "结束本日前可撤销手牌安排。|Undo a card play before ending the day.|日末までは手札の使用を取り消せる。",
    auto: "手牌不能丢弃。只看牌或转向仍算未用，放置、续期或当场办结才算用掉。点「结束本日」时，系统会逐张随机安排未用手牌，可以放进空位、给项目续期，也可以撤换允许终止的旧项目。|No discards. Looking at a card or turning it leaves it unused. Place it, extend a job or settle it on the spot. At day’s end, unused cards are assigned at random to open berths, extensions or replacements for jobs you can stop.|手札は捨てられない。見たり回したりしただけの札は未使用で、配置、延長、またはその場での処理で手元を離れる。日末に残った札はランダムに空き枠への配置、延長、終了できる事業との入れ替えに使われる。",
    instant: "向下出牌无需花费，也有即时收益。只有满场且无法撤换或续期时，才能向下当场办结，也可留到日末代办。办结的牌只领一次即时收益，不占场位，没有后续效果。|Playing Down costs nothing and gives an immediate benefit. If all berths are full and no job can be replaced or extended, you can resolve the card facing Down now or let the game do it at day’s end. Only in this case does it pay once with no berth or ongoing effects.|下向きの札は費用がかからず、すぐに効果が得られる。満枠で入れ替えも延長もできないときだけ、下向きでその場で処理するか、日末の代行に任せられる。この場合、即時効果は1回限りで、枠を使わず、その後の効果もない。",
    risk: "代办会保留您今天亲自放置或续期的项目。结束本日时，可以查看每张牌的去向。|Automatic moves keep jobs you placed or extended today. Check the day’s report to see how each card was used.|当日に自分で配置または延長した事業は代行でも残る。日末に各札の使い道を確認できる。",
    previewH: "预览不会提前揭开还没拿的背牌。|Forecasts never reveal untaken cards.|予測で未取得の裏札が明かされることはない。",
    learn: "初春教学|Spring tutorial|春の練習",
    same: "难度不改变两项目标的达标值。|Difficulty does not change either target.|難易度を変えても目標値は同じです。",
    sameSpring: "入夏后，三档难度的目标值相同。|Summer targets are the same on all difficulties.|夏の目標値はどの難易度でも同じです。",
    current: "本季安排|This season|今季の予定"
  };
  // Label followed by the three alternatives, or one shared description.
  const comparison = [
    ["","书记员会辅佐您管理港口。|The clerk will guide you through each day.|書記が港の経営をお手伝いします。","书记员会标出收支的走向。|The clerk will point out daily trends.|書記が収支の動きをお知らせします。","港口的命运在您手里。|The port’s fate is in your hands.|港の運命はあなたの手に。"],
    ["开局储备|Reserves|蓄え","港里的储备很宽裕。|The port has ample reserves.|港の蓄えにはゆとりがあります。","港里的储备够周转。|Enough to keep the port running.|港を切り盛りするには十分です。","港里的储备有些紧。|The port has little to spare.|港の蓄えにあまり余裕はありません。"],
    ["拿牌|Draw|手札","每天可先看 3 次，~放回也计次。|3 peeks a day. Returns count.|毎日3回下見可。~戻しても1回。","直接拿牌，不能先看。|Take cards without peeking.|下見せずに取る。","直接拿牌，不能先看。|Take cards without peeking.|下見せずに取る。"],
    ["收支联动|Effects|収支と連携","立即和每日都列数值，~可查联动。|Exact amounts and link details.|即時も毎日も数値と連携を表示。","立即看净额，~每日及部分联动看箭头。|Net now. Daily arrows and some link hints.|即時は差額、~毎日と一部の連携は矢印。","牌面不列收支和联动。|No amounts or links on cards.|札に収支と連携は表示されない。"],
    ["收支联动|Effects|収支と連携","立即和每日都列数值，~可查联动。|Exact amounts and link details.|即時も毎日も数値と連携を表示。","立即看净额，~每日及部分联动看箭头。|Net now. Arrows for daily effects and some links.|即時は差額、~毎日と一部の連携は矢印。","牌面不列收支和联动。|No amounts or links on cards.|札に収支と連携は表示されない。"],
    ["预览|Forecast|予測","最多预览 3 天。|Up to 3 days.|最大3日間。","最多 3 天，~含今天的代办。|Up to 3 days, including today’s automatic moves.|最大3日間。~当日の代行も含む。","不能预览。|No forecast.|予測なし。"],
    ["预览|Forecast|予測","最多 3 天，~不揭开未拿的背牌。|Up to 3 days. Undrawn cards stay hidden.|最大3日間。~未取得の札は伏せたまま。","不能预览。|No forecast.|予測なし。","不能预览。|No forecast.|予測なし。"],
    ["撤销|Undo|取り消し","结束本日前可撤销手牌安排。|Undo a card play before ending the day.|日末までは手札の使用を取り消せる。","结束本日前可撤销手牌安排。|Undo a card play before ending the day.|日末までは手札の使用を取り消せる。","手牌可自由转向，~用掉后就不能撤销。|Turn freely in hand. Once used, a card is committed.|手札は回せるが、~使ったら取り消せない。"],
    ["日结|Report|精算","逐项结算，~可查收支和联动算式。|Itemised results and formulas.|1件ずつ表示。~明細と計算式あり。","看升降箭头，~可查商船联动来源。|Arrows and merchant link sources.|増減は矢印。~商船の連携元を確認可能。","最多 4 项同播，~最后列出六项数值。|Up to 4 jobs at once, then all six totals.|最大4件ずつ表示し、~最後に6項目の数値を確認。"]
  ];
  const local = (line, lang) => line.split('|')[lang === 'ja' ? 2 : lang === 'en' ? 1 : 0];
  const label = (key, lang) => local(copy[key], lang);

  function describe(cfg = {}, lang = 'zh') {
    const harbor = cfg.ruleset === 'harbor', type = harbor ? 1 : 0;
    const season = cfg.season ?? (harbor ? 3 : 0), spring = season === 3;
    const difficulty = cfg.difficulty || 'easy';
    const carry = cfg.campaign && season < 2;
    const text = key => label(key, lang)
      .replace('{s}', local(names[season], lang))
      .replace('{d}', [12, 20, 24, 3][season])
      .replace('{cap}', [30, 45, 60, 15][season]);
    const line = key => text(key).replaceAll('~', '');
    const lines = (...keys) => keys.filter(Boolean).map(line);
    const section = (heading, ...keys) => ({ heading: line(heading), lines: lines(...keys) });
    const duration = spring ? 'spring' : season === 2 ? 'final'+type :
      carry ? 'next'+season : 'only'+type;
    const levels = {
      easy: lines('helpEasy', harbor && 'three', harbor && 'previewH'),
      medium: lines('helpMedium'+type, 'trend'),
      hard: lines('helpHard', harbor && 'noPeek', 'boundary')
    };
    const win = spring ? [section('learn','prologue'), section('toSummer','move')] : [
      section('outcome', harbor ? 'harborWin' : 'classicWin'),
      section('judgment','empty')
    ];
    if (harbor && !spring) win.push(section('grace','graceText'));
    if (!spring) win.push(section('after', harbor && 'stay', carry ? 'carry' : 'finish', carry && 'routes'+season));
    win.push(section('path','path'+type,'replaySeason'));
    const play = [
      section('take', !spring && 'draw'+type, !harbor && 'deckCheck', harbor && 'fan', harbor && difficulty === 'easy' && 'three'),
      section('handle','how', difficulty === 'hard' ? 'boundary' : 'undo', 'auto','instant','risk','fees'),
      section('jobs','renew','job'+type)
    ];
    const level = [
      section('current', 'reserveRule', spring ? 'sameSpring' : 'same', !spring && 'common'),
      ...Object.keys(levels).map(key => ({heading: line(key), lines: levels[key]}))
    ];
    const mood = local(seasons[season], lang);
    return {
      season: mood.replaceAll('~',''), mood, days: text(spring ? 'training' : 'days'),
      title: text(harbor?'harbor':'standard')+' · '+text('setup'), rules: text('rules'), type: text('setup'+type),
      length: text(duration),
      layout: {
        lengthGuide: ['next0','next1','final'+type,...(harbor?['spring']:[])].map(text)
          .concat(names.slice(0,2).map(name=>label('only'+type,lang).replace('{s}',local(name,lang)))),
        moods: seasons.slice(0,harbor?4:3).map(s=>local(s,lang))
      },
      rows: (harbor ? [0,1,2,4,6,7,8] : [0,1,3,5,7,8]).map(i => comparison[i].map(col => local(col, lang))),
      levels, survival: spring ? '' : line('empty'),
      chapters: [ ['win',win], ['play',play], ['levelInfo',level] ].map(([key,items]) => ({title: line(key), items}))
    };
  }
  root.HarborSetupCopy = Object.freeze({describe, label});
  if (typeof module === 'object' && module.exports) module.exports = root.HarborSetupCopy;
})(globalThis);
