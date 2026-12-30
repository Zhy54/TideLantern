(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HarborStory = api;
})(globalThis, function () {
  'use strict';

  const victoryLines = {
    intro: [
      ["港主，咱们真把这座港救活了！","We’ve brought this harbor back to life!","港主さん、港が息を吹き返しましたよ！"],
      ["您听，码头又热闹起来了！","Listen to the docks come alive!","聞こえますか、岸壁のあのにぎわい！"],
      ["还记得初来那天，岸上多冷清吗？","Remember how quiet it was when we arrived?","来た頃の寂しい岸辺、覚えていますか？"],
      ["今天这阵欢呼，是送给您的。","Those cheers are for you.","今日の歓声はあなたに向けたものですよ。"]
    ],
    money: [
      ["发完工钱，钱匣还沉得很。","Even after payday, the cashbox is heavy.","給金を払っても金庫はずっしり重いんです。"],
      ["这回买灯油，咱们总算能付现了。","We can pay cash for lamp oil now.","今度の灯油代は、やっと現金で払えます。"],
      ["船工拿了全薪，我还存下一袋银币。","Full wages paid, and a bag of silver to spare.","給金を満額払って銀貨が一袋残りました。"]
    ],
    stock: [
      ["仓里那摞粮袋，比我还高呢。","The grain sacks stand taller than I do.","穀物の袋が私の背丈を超えました。"],
      ["粗磨细磨的麦粉都备足了，任厨娘挑。","Plenty of flour now, fine or coarse as our cook likes.","粗挽きも細挽きもたっぷりで、料理番が好きな粉を選べます。"],
      ["您瞧，仓里连备用的绳架都挂得满满当当。","Take a look in the storehouse. Even the spare rope racks are full.","倉をのぞいてみてください。予備の綱掛けまでいっぱいですよ。"]
    ],
    works: [
      ["满载的货车过桥，一路都稳稳的。","Loaded carts roll smoothly over the bridge.","荷を満載した馬車も揺れずに橋を渡れます。"],
      ["雨后进货栈，如今也用不着踩砖垫脚。","Even after rain we can walk into the storehouse without stepping on bricks.","雨上がりの倉でも煉瓦を伝って歩かずに済みます。"],
      ["桥面平了，玛蕾独自推着满车面包过桥。","Marelle rolls her bread cart over the smooth bridge alone.","橋が平らになり、マレル一人でパンの荷車を押して渡れます。"]
    ],
    trust: [
      ["街坊在长桌边给咱俩留了座。","The neighbors saved us two seats at supper.","ご近所さんが食卓に二人分の席を空けてくれました。"],
      ["孩子们学着您的样子当起了港主。","The children play harbormaster just like you.","子どもたちがあなたのまねで港主ごっこをしています。"],
      ["窗台上那篮热面包，是街坊送的。","That warm bread on the sill is from our neighbors.","窓辺の焼きたてのパンはご近所からの差し入れです。"]
    ],
    order: [
      ["收摊时，鱼贩敢把秤留在摊上过夜。","Fishmongers leave their scales out overnight now.","魚屋が夜も秤を店先に置いておけるようになりました。"],
      ["晚班散了，姑娘们说笑着走回家。","The women walk home laughing after the late shift.","遅番の娘たちが笑いながら歩いて帰ります。"],
      ["渡口没人守着，大家也依次上船。","Even without a guard, people board in turn.","渡し場に番人がいなくても皆が順に乗り込みます。"]
    ],
    sail: [
      ["伊沃靠岸时，正赶上早市。","Ivo’s ferry makes the morning market again.","イーヴォの渡船がまた朝市に間に合います。"],
      ["帆船进港，用不着在外湾兜圈等候。","Ships no longer circle the bay waiting to enter.","帆船が沖でぐるぐる順番を待たずに済みます。"],
      ["才送走一艘，下一艘就跟着进湾。","One ship sails out and the next glides right in.","一隻を見送ると、もう次の船が湾に入ってきます。"]
    ]
  };
  const depletedLines = {
    loss: [
      ['港主，咱们输了。港口得停业。','We’ve lost, Harbormaster. The port must close.','港主さん、私たちの負けです。港を閉めます。'],
      ['这回咱们输了，今晚就得关码头。','We’ve lost this time. The docks close tonight.','今回は私たちの負けです。今夜で埠頭を閉めます。'],
      ['港主，咱们输了。我去挂停业牌。','We’ve lost. I’ll put up the closed sign.','港主さん、私たちの負けです。閉港の札を掛けます。']
    ],
    emptyPurse: [
      ['钱匣里一个子儿也没有，连灯油都买不起。','The cashbox is empty. We can’t even buy lamp oil.','金庫は空で、灯油すら買えません。'],
      ['账上没钱了，船工的薪袋还是空的。','No funds left. The dockhands’ pay packets lie empty.','帳簿の残高はゼロ。港で働く人の給金袋も空のままです。'],
      ['最后一枚铜币也付出去了。','I’ve paid out our last copper.','最後の銅貨も支払いに使い切りました。']
    ],
    bareShelves: [
      ['货架全空了，连一卷缆绳都没剩。','The shelves are bare. Not a coil of rope left.','棚は空っぽで、綱は一巻きも残っていません。'],
      ['库里只剩空袋，抖不出一粒麦子。','Only empty sacks in the store, not a grain of wheat.','倉には空袋だけ。振っても麦一粒出ません。'],
      ['仓库空了，木匠来领料也只能空手回去。','The storehouse is empty. The carpenter went home without his timber.','倉は空で、材料を取りに来た大工も空振りです。']
    ]
  };
  const setbackLines = {
    setback: [
      ['港主，这季的港务没咱们盼的那么顺。','The harbor had a rougher season than we’d hoped.','港主さん、今季の港は思うようにいきませんでしたね。'],
      ['收起港旗，我总觉得这季还差一口气。','As I folded the harbor flag, I wished this season had gone better.','港の旗を畳みながら、今季はあと一歩だったと思いました。'],
      ['港主，这一季的港务没办好。','We’ve let the harbor down this season.','港主さん、今季は港をうまく切り盛りできませんでした。']
    ],
    money: [
      ['码头工还没领齐工钱。','The dockhands are still owed part of their wages.','荷役の給金をまだ全額払えていません。'],
      ['买灯油又得赊账了。','We’ll have to buy lamp oil on credit again.','また灯油をつけで頼まないといけません。'],
      ['补帆的钱，船长还得自己垫。','The captain still has to front the sailmaker’s fee.','帆の繕い代はまだ船長の立て替えです。']
    ],
    stock: [
      ['船匠拆了旧桨，才凑够补船的木料。','The shipwright had to cut up old oars for timber.','船大工は古い櫂を割って修理の木材を工面しました。'],
      ['面粉不够，玛蕾只好把面包做小些。','Short of flour, Marelle is baking smaller loaves.','粉が足りず、マレルはパンを小さく焼いています。'],
      ['几条船还在轮着用一张渔网。','Several boats still take turns with a single net.','何隻もの舟がまだ一枚の網を使い回しています。']
    ],
    works: [
      ['栈桥上还有豁口，车夫得抬着车轮过。','Carters still lift their wheels over gaps in the pier.','桟橋では今も車輪を持ち上げて隙間を越えます。'],
      ['货栈里那排接雨的桶还撤不掉。','The storehouse still needs that row of buckets for leaks.','倉の雨漏りを受ける桶がまだ片づけられません。'],
      ['一涨潮，最底下的石阶还得泡在水里。','The last steps still slip under at high tide.','満潮になると下の石段がまだ水に沈みます。']
    ],
    trust: [
      ['街坊商量摆摊，还是绕开了咱们。','The neighbors planned their market without us again.','市の相談にまた声を掛けてもらえませんでした。'],
      ['我去请人帮忙，敲了好几家门。','I had to knock on door after door to find help.','手伝いを頼みに何軒も回りました。'],
      ['鱼贩听见咱们的许诺，只摇了摇头。','The fish sellers just shook their heads at our promise.','魚屋は私たちの約束を聞いても首を振るばかりです。']
    ],
    order: [
      ['收摊的人还得结伴走夜路。','Stallholders still walk home in groups after dark.','店じまいの後、夜道はまだ連れ立って帰っています。'],
      ['货主还得守着箱子过夜。','Merchants still keep watch by their crates all night.','荷主は木箱のそばで寝ずの番をしています。'],
      ['渡口又有人为插队吵了起来。','Another quarrel broke out over the ferry queue.','渡し場でまた割り込みをめぐる口論です。']
    ],
    sail: [
      ['伊沃赶到鱼市，只看见一排空摊子。','The fish stalls were packed away by the time Ivo arrived.','イーヴォが魚市に着いた頃には店じまいでした。'],
      ['等着进港的船还得在湾外过夜。','Ships still spend the night offshore waiting to enter.','入港を待つ船はまだ沖で夜を明かしています。'],
      ['末班船又误了岸上的马车。','The last ferry missed the coach again.','最終の渡船はまた乗り合い馬車に間に合いませんでした。']
    ]
  };
  // The first line returns to the season's opening. The next two belong to
  // the actual goals, even when a classic deck crosses the usual route groups.
  const homecoming = {
    service: [
      [['烛莓街上，一张张长桌排到了码头。','The supper tables stretch from Wickberry Row all the way to the quay.','通りの食卓が埠頭まで続いていますよ。'],
       ['街坊还是收起了烛莓街的长桌。','They put the long supper table away on Wickberry Row.','通りの長机は結局しまいました。']],
      [['末班船的客人，人人都分到了热栗子。','Hot chestnuts for everyone on the last ferry!','最終便の皆に熱々の栗が行き渡りましたよ。'],
       ['说好一起烤栗子，来的只有伊沃。','Only Ivo turned up for our chestnut roast.','栗を焼く約束に来たのはイーヴォだけでした。']],
      [['炉边人挤人，猫只好窝在我膝上。','It’s so crowded by the stove that the cat has taken to my lap.','炉端は満席、猫は私の膝に引っ越しました。'],
       ['炉边空了，猫还在门口等人。','The hearth is deserted. The cat still waits by the door.','炉端はがらんとして、猫はまだ戸口で待っています。']]
    ],
    trade: [
      [['那面白帆又来了，身后跟着整支船队！','That white sail is back with a whole fleet in tow!','あの白い帆が今度は船団を連れてきましたよ！'],
       ['那艘白帆船没肯签下季的约。','The captain of the white-sailed ship wouldn’t sign for another season.','あの白い帆の船、来季の契約は見送りです。']],
      [['听这阵哨声，栗商在催第二船呢。','Hear the whistle? The chestnut merchant wants a second shipment.','あの笛、栗商人が二船目を催促していますよ。'],
       ['栗商收了秤，第二船的买卖没谈成。','The merchant packed up his scales. No deal on a second shipment of chestnuts.','栗商人は秤をしまいました。二船目の話は流れました。']],
      [['船长们围着炉子，订好了开春的舱位。','The captains booked their spring cargo space by the fire.','船長たちが炉を囲んで春の船倉を予約しましたよ。'],
       ['炉火快灭了，春天的货单还没人签。','The fire is nearly out. Nobody signed the spring orders.','火は消えかけ、春の注文書に署名はありません。']]
    ]
  };
  // Each pair continues the same seasonal scene, first on success, then on loss.
  const echoes = {
    service: [
      [[['烛莓街摆夏宴，借走了我的书桌。','Wickberry Row borrowed my desk for the summer feast.','夏の宴に私の机まで貸し出しましたよ。'],
        ['玛蕾说夏宴得再添两张桌子。','Marelle needs two more tables for the summer feast.','夏の宴にあと二卓ほしいとマレルが言ってます。']],
       [['烛莓街的夏宴只摆了半条街。','The summer feast barely filled half of Wickberry Row.','夏の宴は通りの半分まででしたね。'],
        ['玛蕾收回了夏宴的请帖。','Marelle took back the invitations to the summer feast.','マレルが夏の宴の招待状を引き取っていきました。']]],
      [[['伊沃的船上飘来一阵烤栗子香。','I can smell roast chestnuts from Ivo’s ferry.','イーヴォの船から焼き栗のいい匂いがします。'],
        ['末班船的孩子给我留了颗大栗子。','The children on the last ferry saved me a big chestnut.','最終便の子たちが大きな栗を一つくれました。']],
       [['栗子凉透了，渡口还空着。','The chestnuts have gone cold and the landing is still empty.','栗が冷めても渡し場はがらんとしています。'],
        ['伊沃带回了没分完的栗子。','Ivo brought back the chestnuts nobody took.','イーヴォが配り残した栗を持ち帰りました。']]],
      [[['炉边坐不下，孩子们挤上了窗台。','The hearth is packed. The children have squeezed onto the windowsill.','炉端がいっぱいで、子どもたちは窓辺に並んでいます。'],
        ['玛蕾裹着雪进来，满屋人给她让座。','Marelle came in covered in snow. Everyone offered her a seat.','雪まみれのマレルに皆が席を譲ろうとしました。']],
       [['今晚陪我烤火的，只有面包房的猫。','Just the bakery cat and me by the stove tonight.','炉端に残ったのは私とパン屋の猫だけです。'],
        ['雪停了，炉边的长凳还是空的。','The snow has stopped. The bench by the fire is still empty.','雪はやみましたが、炉端の長椅子は空のままです。']]]
    ],
    trade: [
      [[['白帆船的船长捎来了三封订货信。','The captain of the white-sailed ship brought three letters, each with an order.','あの白い帆の船から、船長が注文の手紙を三通届けてくれました。'],
        ['我认得那面白帆！又是来订夏货的。','I know that white sail! Back for more summer goods!','あの白い帆、また夏物の注文ですよ！']],
       [['白帆船走了，订货簿上还空着。','The white sail is gone. My order book is still blank.','白い帆は去り、注文帳は白紙のままです。'],
        ['白帆船的夏货生意，咱们没接住。','We lost the summer order from the ship with the white sails.','白い帆の船から夏物の注文は取れませんでした。']]],
      [[['栗商一吹哨，船长就赶来签单。','One whistle from the chestnut trader and the captain came running to sign the order.','栗商人が笛を吹くと、すぐに船長が署名に駆けつけました。'],
        ['栗商又来借秤，说要装满两条船。','The chestnut trader needs our scales again. Two boats to fill!','栗商人がまた秤を借りに。船二隻分ですって。']],
       [['栗商等到雾散，还是没等到买主。','The chestnut trader waited out the fog. No buyer came.','霧が晴れても栗商人の待つ買い手は来ませんでした。'],
        ['眼看秋市就要散，栗商退了舱位。','The chestnut trader canceled his booking. The autumn market is closing.','秋市も終わりだと栗商人が船倉の予約を取り消しました。']]],
      [[['我刚添完炭，春货的单子就已签妥。','I’d barely stoked the fire when the spring orders were signed.','炉に炭を足す間に春の注文がまとまりました。'],
        ['船长掸掉肩上的雪，又订了两舱。','The captain brushed off the snow and booked two more holds.','船長は肩の雪を払うと、さらに船倉二つ分を予約しました。']],
       [['炉边谈了一夜，春货还是没谈拢。','All night by the fire and no deal on the spring cargo.','炉端で一晩話しても春の荷は決まりませんでした。'],
        ['船长踏雪走了，没留下春天的订单。','The captain left through the snow without a spring order.','船長は春の注文を残さず雪の中へ帰りました。']]]
    ]
  };
  function closingSpeech(s, lang, depleted, lost) {
    const checks=s.result?.checks || [];
    const goals=s.targets || checks.map(c=>c.metric);
    const keys=depleted ? ['loss','emptyPurse','bareShelves'] : [lost?'setback':'intro',...goals];
    // No gameplay RNG or locale in the draw. Reversing goals reverses their lines.
    return keys.map(metric=>{
      const passed=checks.find(c=>c.metric===metric)?.pass ?? (s.values?.[metric]>=s.goals?.[metric]);
      const first=metric==='intro'||metric==='setback';
      const opening=first&&homecoming[s.route]?.[s.season]?.[Number(lost)];
      const pool=opening ? [opening,...echoes[s.route][s.season][Number(lost)]]
        : (depleted ? depletedLines : lost&&!passed ? setbackLines : victoryLines)[metric];
      let h=2166136261;
      for(const c of JSON.stringify([s.seed,s.season,s.result?.day??s.day,metric]))
        h=Math.imul(h^c.charCodeAt(0),16777619);
      return pool[(h>>>0)%pool.length][lang];
    });
  }

  // Each locale keeps a whole conversation together: title | speech | speech | choices.
  const pages = {
    classicOpening: ['ledger',
      '旧港的地契|商行老板辞退了我，拿维尔纳群岛的一座废港抵了三个月的欠薪。|整串钥匙都打不开港务所的门。有人从侧窗探出头来。',
      'The harbor deed|My boss fired me and paid three months of back wages with a derelict port in the Verna Isles.|No key fit the office door. A face appeared at the window.',
      '港の権利証|商会をクビになった。三か月分の給料の代わりに渡されたのは、ヴェルナ諸島の廃港だった。|どの鍵も港務所の扉に合わない。そこへ横の窓から誰かが顔を出した。'],
    opening: ['ledger',
      '旧港的地契|商行老板欠了我三个月的薪水，今天又把我辞了。|他拿维尔纳群岛的废港抵债。整串钥匙，没一把能开港务所的门。',
      'The harbor deed|The merchant who employed me owed me three months’ pay. Today he fired me.|He signed over a derelict harbor in the Verna Isles to settle up. Not one key fits the harbor office.',
      '港の権利証|三か月も給料を払わずに、今日、商会の主人は私をクビにした。|給料代わりにヴェルナ諸島の廃港を譲られた。束でもらった鍵はどれも港務所に合わない。'],
    tutorial0: ['ledger',
      '窗户开着|从侧窗进吧。我是莉瑟，旧港的书记官。|这两件活，一件快到期，一件还得等。离夏市开张还有三天，咱们先把账接过来。',
      'An open window|Try the side window. I’m Lise, the harbor clerk.|One job is nearly over. The other hasn’t started yet. We have three spring days to take over the books before the summer market opens.',
      '開いていた窓|横の窓からどうぞ。ここの書記官のリーゼです。|一件は期限間近、もう一件は開始待ち。夏市が開くまでの三日間、まずは春の帳簿を引き継ぎましょう。'],
    tutorial1: ['dock',
      '岸上的最后一班|伊沃在岸上举旗给船报信，今天是最后一班。修塔队的吊台明天才开工。|场位上写着每一班的起止日。要让伊沃多守一天，得用一张手牌续期。',
      'Last watch ashore|Ivo is waving a flag to signal ships from shore. His watch ends today. The tower hoist starts tomorrow.|Each berth shows the dates of the job. Keeping Ivo on watch another day costs one card.',
      '岸からの合図|イーヴォが岸で旗を振るのも今日まで。灯台の吊り台は明日からです。|枠には開始日と終了日が書いてあります。イーヴォにもう一日頼むには、手札が一枚必要です。'],
    tutorial2: ['tower',
      '吊台开工|伊沃说，今天能把第一块塔石吊上船了。昨天还在等开工，今天才开始算每日收支。|看场位上的起止日。到期那天也算一班。',
      'The first lift|Ivo says we can hoist the first stone aboard today. The crew spent yesterday waiting, so the daily entries start now.|Check the dates on the job. The last day counts too.',
      '最初の石|イーヴォによると、今日から吊り台で塔の石を積めるそうです。待っていた仕事も、今日から日々の帳簿に載ります。|枠の期間を見てください。最終日も一日分です。'],
    booked: ['merchant',
      '留着灯的泊位|昨天给夜船留的那盏灯还亮着。伊沃捎了信，船明天才到。|昨晚记的是费用。每天的收支，得等开工那天才开始算。',
      'A lamp at the berth|The light we left for the night ship is still burning. Ivo sends word she’s due tomorrow.|The cost went on the books last night. Daily entries begin when the job starts.',
      '岸壁の灯|昨日、夜の船に残した灯がまだついています。入港は明日だとイーヴォから伝言です。|費用は昨夜の精算で支払いました。日々の分は開始日から帳簿につけます。'],
    tutorial3: ['ledger',
      '两页港簿|我把昨天的账摊在手边。今天还在做的活，场位上都写了日期。|晚上展开结算明细，就能逐件查账。碰上联动，我会写清哪件活影响了哪一笔。',
      'Two pages open|Yesterday’s page is here beside me. The dates on the board tell us which jobs carry on today.|Open tonight’s breakdown to see each job. If one job changes another’s payment, I’ll name the job that caused it.',
      '見開きの帳簿|昨日の帳簿も開いておきました。今日も続く仕事は枠の日付で分かります。|夜の明細を開けば仕事ごとの内訳が分かります。ほかの仕事で入金が変われば、その元も記します。'],
    arrival: ['merchant',
      '商船靠岸的日子|今天的班表上有商船。船长嘱咐我，船费要单记一行。|同日生效的安排可能改变这笔船费。到期那天也算。',
      'A ship on the roster|A merchant ship is on today’s roster. The captain wants her payment on a line of its own.|Other jobs active today may change her payment. Their last day counts too.',
      '商船の当番表|今日の当番表には商船の名が。船長に、船賃は別の行に書いてほしいと頼まれました。|今日働くほかの班で船賃が変わることもあります。最終日も一日分です。'],
    paired: ['merchant',
      '过礁的船|商船和引航今天同班。伊沃指着礁外的帆，说船长肯为这段水路多付钱。|每班引航给每笔船费加 2。治安低于 5 减 1，最后算倍率。',
      'Past the reef|The ship and the pilots are both on duty today. Ivo points to the sails beyond the reef. The captain pays extra for that passage.|Each pilot shift adds 2 to the merchant ship’s payment. The pilots’ pay stays the same. Subtract 1 if Order is below 5, then apply multipliers.',
      '礁を越える船|今日は商船と水先人の当番が重なります。イーヴォが礁の沖の帆を指さしました。案内があれば船長は割増で払うそうです。|水先の仕事ごとに商船の入金に2を加えます。水先人の取り分は同じ。治安が5未満なら1を引き、その後に倍率を掛けます。'],
    summerOpen: ['market',
      '夏日第一班|一开窗，烛莓街的叫卖声就涌进来了。海上那片白帆也在往这儿赶。|先顾街坊，还是先接商船？挑两件要紧事，我好开账。',
      'First summer shift|I open the window and hear the vendors calling on Wickberry Row. White sails are coming our way too.|Neighbors or merchant ships first? Pick two priorities and I’ll open the books.',
      '夏の朝一番|窓を開けるとウィックベリー通りの売り声。沖からは白い帆が近づいています。|町の人と商船、どちらを優先しますか。大事なことを二つ決めたら、帳簿を開きますね。'],
    autumnOpen: ['ferry',
      '秋天的回声|雾里看不清星冠岬，伊沃在船头吹了声哨。|街上卖栗子的也吹了一声。他俩隔着雾，倒先做成了生意。',
      'Autumn echoes|Starcrown Point vanished in fog. Ivo blew his whistle from the bow.|The chestnut seller whistled back. Those two managed a sale without even seeing each other.',
      '秋のこだま|霧で星冠岬が見えません。船首でイーヴォが笛を吹きました。|通りの栗売りもひと吹き。顔も見えないのに商談がまとまりましたよ。'],
    winterOpen: ['fuel',
      '雪上的脚印|今早去港务所，雪地里只有一行小脚印。|我跟到炉边，才发现面包房的猫比我还早到。',
      'Tracks in snow|There was just one line of little prints on the way to the office this morning.|I followed them to the stove. The bakery cat beat me to work.',
      '雪の足跡|今朝、港務所へ向かう雪道に、小さな足跡が一筋だけありました。|たどっていくとストーブの前にパン屋の猫。私より早い出勤です。'],
    springClose: ['ledger',
      '信箱里的春天|春天最后一封信是锁匠寄的，问新钥匙好不好使。|我刚提笔，您就推门进来了。回一句“好使”就成。',
      'A spring letter|The locksmith sent the last letter of spring. Does the new key work?|Just as I picked up my pen, you opened the door. I’ll write, “Works just fine.”',
      '春の便り|春の最後の手紙は鍵屋さんから。新しい鍵の具合を尋ねてきました。|ペンを取ったところで、あなたが扉を開けて入ってきました。返事は「ばっちりです」で決まりですね。'],
    summerClose: ['ledger',
      '晒干的账页|夏天的最后一页沾了海水。我摊在窗边晒了半天。|当初那两个红圈还在。合上吧，明早这张桌子总算能拿来吃早饭了。',
      'Salt on the page|Seawater splashed the last page of summer. I dried it by the window.|Both red circles survived. Close the book. Tomorrow we get the table back for breakfast.',
      '潮の染み|夏の最後の頁に海水がかかって、窓辺で半日乾かしました。|赤い丸は二つとも残っていますよ。帳簿を閉じれば、明日はこの机で朝ご飯です。'],
    autumnClose: ['ferry',
      '末班的栗子|伊沃收好缆绳，递给我一包还温着的栗子。|我把账翻到画红圈的那天，拿一颗压住书角。剩下的咱们分。',
      'Chestnuts at dusk|Ivo coiled the line and handed me a bag of warm chestnuts.|I used one to hold open the page with the red circles. Let’s split the rest.',
      '最終便の栗|イーヴォが綱を巻き終えて、温かい栗を一袋くれました。|帳簿の赤い丸をつけたページを開いて、栗を一粒、重しにしました。残りは山分けです。'],
    winterClose: ['fuel',
      '炉边的空位|账簿一合，我才瞧见炉边还空着一把椅子。|面包房的猫跳了上去。好吧，今冬最后一个下班的又是它。',
      'A seat by the fire|The books are closed, but someone’s saved a chair by the stove.|Up jumped the bakery cat. Last one off duty again this winter.',
      '炉のそばの椅子|帳簿を閉じても、ストーブの前に一脚だけ椅子が空けてありました。|パン屋の猫が飛び乗りました。冬の仕事納めはやっぱりこの子が最後です。'],
    weekQuay: ['ferry',
      '长凳上的篮子|伊沃问了整船人，长凳上那只空篮子是谁的。|他低头一看，自己的午饭还拿在手里，忘了装回篮子。',
      'An empty basket|Ivo asked every passenger who’d left a basket on the bench.|Then he looked at the lunch in his hands. He’d forgotten to put it back in the basket.',
      'ベンチの籠|イーヴォが船客全員に、ベンチの空籠は誰のかと聞いて回りました。|最後に自分の昼飯を見て気づいたんです。籠に戻すのを忘れていたって。'],
    weekBread: ['market',
      '面包出炉前|玛蕾说，檐下那排麻雀来得一天比一天准。|她今天故意晚开了会儿窗。领头的那只居然会敲玻璃。',
      'Before the bread|Marelle says the sparrows under the eaves keep better time every day.|Today she waited a little longer to open the window. The one in front tapped on the glass.',
      '焼き上がりの前に|軒下のスズメたちが日に日に時間に正確になるとマレルが言うんです。|わざと窓を開けるのを遅らせたら、先頭の一羽がガラスを叩きました。'],
    weekYard: ['boatyard',
      '木头里的海浪|芬恩挑中一块纹路像海浪的木板，想拿它做船舷。|布兰特嫌短。芬恩用两根手指比了比船的大小，说是给外甥做的。',
      'Waves in the wood|Finn chose a board with a wavy grain for a gunwale. Brant said it was too short.|Finn held his fingers a few inches apart. The boat was for his nephew.',
      '木目の波|フィンが波模様の板を舷に選ぶと、ブラントが短すぎると言いました。|フィンが指で小さな幅を示しました。甥っ子の船ですって。'],
    weekLight: ['tower',
      '潮池里的灯|我提灯下了石阶，潮池里也亮起一盏小小的灯。|一只螃蟹横着穿了过去，灯碎成了满池的星星。',
      'A pool of stars|As I carried the lamp down the steps, a tiny light appeared in the pool.|A crab scuttled through the reflection and scattered stars across the pool.',
      '潮だまりの灯|灯りを手に石段を下りると、潮だまりにも小さな灯がともりました。|カニが横切ると、光が砕けて一面の星になりました。'],
    basket: ['ferry',
      '篮底的记号|伊沃把自己的银哨描在篮底，说这下总认得了。|可他往长凳上一搁，那枚记号就谁也看不见了。',
      'A mark underneath|Ivo drew his silver whistle under his basket so he’d know it anywhere.|He set it on the bench. Now nobody can see the mark.',
      '籠の底の印|イーヴォが籠の底に銀笛を描きました。これですぐ分かるって。|ベンチに置いたら、その印は誰にも見えなくなりました。'],
    crumb: ['market',
      '窗边的常客|今天是玛蕾先敲的玻璃。麻雀歪着脑袋看她。|等她托着面包出来，檐下才齐齐响了一声。',
      'Regulars|Today Marelle tapped first. The sparrows tilted their heads.|Only when she brought out the bread did the whole row chirp at once.',
      '窓辺の常連|今日はマレルが先に窓を叩きました。スズメは首をかしげるばかり。|パンが出てきたところで軒下から一斉に声がしました。'],
    toy: ['boatyard',
      '小船的泊位|芬恩把小船带来问泊位。布兰特伸手一指洗脸盆。|这回轮到芬恩摇头了。他说外甥还想带条大船来。',
      'A tiny berth|Finn asked where to moor the toy boat. Brant pointed at the washbasin.|Finn shook his head. His nephew wants to bring a bigger one too.',
      '小舟の泊地|フィンが小舟の泊地を尋ねたら、ブラントが洗面器を指さしました。|今度はフィンが首を振りました。甥っ子が大きい船も持ってくるそうです。'],
    pool: ['tower',
      '两盏灯|我又提灯去了潮池，特意绕开那只螃蟹。|水面静得很。星冠岬的塔灯也落在里面，正好一大一小。',
      'Two lights|I took my lamp back to the pool and gave the crab a wide berth.|The still water caught the light from Starcrown Point too. One big light, one small.',
      '二つの灯|また灯りを手に潮だまりへ行きました。カニを驚かせないよう遠回りして。|静かな水面に星冠岬の灯も映りました。大きな灯と小さな灯です。'],
    route: ['market',
      '夏天的打算|入夏后，多接几艘商船，还是先安顿好烛莓街的居民？|定了方向，再挑两件最要紧的，我好另起一页账。',
      'Summer plans|This summer, shall we bring in more trade or look after the people of Wickberry Row first?|Choose a route, then two priorities. I’ll start a fresh page.',
      '夏の方針|この夏は商いを広げますか。それともウィックベリー通りの暮らしを先に整えますか。|方針と、特に大事な二つを決めてください。帳面を改めます。'],
    springEnd: ['dock',
      '配好的钥匙|锁匠来过了。那串钥匙里，最小的一把是开信箱的。|入夏另开新账。留在初春，就能接着看未完工项目的每日收支。',
      'A new key|The locksmith came by. Turns out the smallest key was for the mailbox.|Summer starts fresh. Stay in spring to follow unfinished jobs and see their later entries.',
      '新しい鍵|鍵屋さんが来ました。一番小さいのは郵便受けの鍵でしたよ。|夏は新しい帳簿で始めます。春に残れば、続きの仕事の収支も見られます。'],
    victory: ['ledger',
      '港口的好消息','Good news from the harbor','港からの吉報'],
    grace: ['ledger',
      '再留一盏灯|码头上还有活没干完，我把门口的灯又点上了。|宽限到第{deadline}天，项目不能续期。新活照常排期，过了这天才开工的就接不了。',
      'One lamp still lit|There’s work left on the quay, so I lit the lamp by the door again.|Grace ends on day {deadline}. We can’t extend jobs. New work follows the usual schedule and must start by that day.',
      '灯をもう一度|岸壁にまだ仕事が残っているので、戸口の灯をつけ直しました。|猶予は{deadline}日目まで。仕事は延長できません。新しい仕事も日程はいつもどおり。期限までに始められない仕事は引き受けられません。'],
    defeat: ['ledger',
      '季末失利','Season lost','今季の敗北'],
    endless: ['ferry',
      '加开的班次|船家问还能跑到哪天。我把末班的日子写在了票背面。|本季第{cap}天收班，前面过的日子也算在内。',
      'Extra crossings|The ferryman asked how long he could run. I wrote the last date on his ticket.|This season runs through day {cap}, counting the days already played.',
      '増便|船頭さんに聞かれて、切符の裏に最終便の日付を書きました。|今季の最終便は、これまでの日数も含めて{cap}日目です。']
  };

  const scenes = [];
  function scene(id, art, a, b, ...copy) {
    scenes.push({ id, a, b, data: [art, ...copy] });
  }
  scene('boards','dock','works','stock',
    '边角料|矮人船匠布兰特锯掉旧板的烂头，拿粉笔标了长短。|他说还够钉两级台阶，或者打几只装鱼的箱子。|补台阶|钉鱼箱',
    'Offcuts|Brant, the dwarven shipwright, trimmed the rot off the old planks and chalked the length on each.|Enough for two steps, he says, or a few fish crates.|Build steps|Make crates',
    '端材|ドワーフの船大工ブラントが古板の腐った端を落とし、一本ずつ長さを書きました。|階段二段か、魚箱いくつかなら作れるそうです。|段を足す|魚箱を作る');
  scene('bridge','dock','order','trust',
    '临时桥头|听说要搭便桥，玛蕾推着满车面包到了桥头。|“反正我要在这儿卖一天面包，桥这头就交给我吧。”|招呼排队|替老人提篮',
    'By the footbridge|Hearing about the temporary bridge, Marelle wheeled her bread cart over.|“I’ll be selling bread here all day. Leave this end of the bridge to me.”|Manage the queue|Carry baskets for elders',
    '仮橋のたもと|仮橋の話を聞いて、マレルがパンの荷車を橋のたもとに移しました。|「一日ここでパンを売ってるから、こっちのたもとは任せておくれ」|列を整える|お年寄りの籠を持つ');
  scene('queue','dock','sail','order',
    '等一等|栈桥限流后，赶船的人老踮着脚数前头还有几位。|伊沃摘下颈上的银哨，说可以听他的哨声走。|先放赶船的|分队吹哨',
    'Waiting in line|With the pier taking people in groups, passengers stand on tiptoe to count those ahead.|Ivo offered to signal with his silver whistle.|Let those in a hurry go first|Signal by group',
    '順番待ち|桟橋の人数制限で、船客が背伸びして前の人数を数えています。|イーヴォが銀の笛で合図してくれるそうです。|船に急ぐ人を先に通す|組ごとに呼ぶ');
  scene('main','dock','money','trust',
    '回程的空车|先修主路的消息一传开，车夫就来打听路能通到哪儿。|他回程总空着车，愿意捎点东西走。|接回程货单|送邻居的包裹',
    'An empty cart|A carter heard we were fixing the main road first. He came to ask where it would lead.|His cart goes back empty. He could take a load.|Book return freight|Deliver local parcels',
    '帰りの荷車|大通りを先に直すと聞いて、荷車引きがどこまで道が通じるのか聞きに来ました。|帰りは空だから何か運べるそうです。|帰り荷を請ける|町の小包を届ける');
  scene('cash','ledger','money','trust',
    '零钱袋|手头紧，我把抽屉整个倒过来，滚出一枚刻着麦穗的铜筹。|玛蕾一眼就认出来了，凭它能在她店里换面包。|兑回零钱|给夜班送面包',
    'Small change|Cash is tight. I tipped the drawer out and a brass token stamped with wheat rolled free.|Marelle recognized it at once. It’s good for bread at her bakery.|Redeem for cash|Feed the night shift',
    '小銭入れ|手元が苦しくて引き出しをひっくり返したら、麦の穂を刻んだ銅札が一枚。|マレルが一目で気づきました。店でパンと交換できるそうです。|換金する|夜勤にパンを配る');
  scene('salt','warehouse','stock','money',
    '空货架|库里空出了地方，盐商想借一角晒晒受潮的盐包。|他问咱们收现钱，还是拿两包盐抵租。|收盐|收租',
    'Empty shelves|There’s room in storage. A trader wants a corner to dry his salt sacks.|He’ll pay rent in coin or leave two sacks behind.|Take salt|Collect rent',
    '空いた棚|倉に空きができて、塩問屋が湿った袋を干したいそうです。|場所代はお金でも塩二袋でもいいそうですよ。|塩をもらう|賃料を取る');
  scene('stone','breakwater','works','sail',
    '石缝|布兰特来报修，堤缝里那株草长得都能拴螃蟹了。|他带了石灰，问先补缝还是先刷一道白边给船家认路。|补堤缝|刷白边',
    'In the cracks|Brant says the weeds in the seawall could tether a crab.|He brought lime. Patch the cracks or paint a guide stripe for boats?|Patch cracks|Mark the channel',
    '石の隙間|堤防の隙間にカニがつなげるほど草が伸びたとブラントが来ました。|持ってきた石灰で隙間を埋めますか。それとも船の目印に白線を引きますか。|隙間を埋める|白線を引く');
  scene('letters','clinic','trust','order',
    '门缝里的信|邻居不肯进门，倒把意见一张张塞进了门缝。|头一张说诊所老有人插队，落款画了只瘸腿鸭。|上门听意见|给诊室发号牌',
    'Under the door|Neighbors won’t come in. They slip complaints under the door.|The first reports queue jumping at the clinic. Signed with a limping duck.|Visit neighbors|Issue queue tickets',
    '戸の隙間|町の人が中に入らず、戸の隙間に苦情の紙を差し込んでいきます。|一枚目は診療所の横入りの話。署名は足を引きずるアヒルの絵です。|話を聞きに行く|整理券を配る');
  scene('bell','patrol','order','works',
    '夜里的响声|最近夜里不太平。巡夜的循声追了三条街，才逮住那扇哐当响的窗。|布兰特拎着工具来了，窗扣和岗亭的门闩先修哪个？|修岗亭门闩|紧窗扣',
    'Night noises|Restless nights lately. The watch chased a clatter three blocks to a loose window.|Brant has his tools. Which latch comes first?|Secure the guard post|Fix the window',
    '夜の物音|物騒な晩が続きます。夜回りが通りを三つも走ったら、音の主はがたつく窓でした。|ブラントが道具を持って来ました。先に直すのは？|番小屋のかんぬき|窓の留め具');
  scene('tide','buoy','sail','stock',
    '搁浅的篮子|船不好进，倒有只空篮子一路漂到了浅滩上。|伊沃说绑根绳试试水流，卖鱼的想拿它装碎冰。|试水流|收碎冰',
    'A stranded basket|Boats struggle to get in, but a basket floated right onto the shoal.|Ivo wants to test the current with the basket on a line. The fishmonger wants it for crushed ice.|Trace currents|Gather ice',
    '流れ着いた籠|船は入りにくいのに、空の籠が一つ浅瀬まで流れてきました。|イーヴォは潮を調べたいし、魚屋は砕いた氷を入れたいそうです。|潮を調べる|氷を集める');
  scene('pay','ledger','trust','money',
    '发薪日|账上宽裕了，码头工人托我来问，能不能早半天领工钱。|午市散得早，他们想赶去买点便宜鱼。|午前发薪|合买鱼货省钱',
    'Payday|There’s money to spare, so the dockhands asked me if they could collect their wages half a day early.|They want the cheap fish before the noon market closes.|Pay before noon|Arrange a bulk discount',
    '給料日|資金に余裕が出たので、荷役の皆が給料を半日早くもらえないかと聞いてきました。|昼市が引ける前に安い魚を買いたいんですって。|午前に払う|共同購入で節約');
  scene('crates','warehouse','money','works',
    '箱子垒到梁下|货多起来，最上头那只箱子擦掉了梁上一片灰。|布兰特打了个喷嚏，说趁早把那一排挪下来。|摆摊卖货|用空箱搭脚手架',
    'Up to the rafters|Goods are piling up. The top crate brushed dust off a beam.|Brant sneezed. He wants that row down today.|Sell at market|Build a work platform',
    '梁まで届く箱|荷が増えて、一番上の箱が梁のほこりを落としました。|ブラントがくしゃみをして、上の一列は早く下ろせって。|市で売る|空箱で足場を組む');
  scene('wheel','dock','stock','trust',
    '一趟多一袋|路面平整多了，独轮车过栈桥也不用人帮着扶。|车夫说每趟能多带一袋，想问咱们缺什么。|添粮入库|给诊所捎燕麦',
    'One more sack|The pier is smooth enough to wheel a barrow across alone.|The carter can fit one more sack per trip. What do we need?|Store grain|Take oats to the clinic',
    'もう一袋|桟橋が平らになって、手押し車も一人で通れます。|毎回もう一袋運べるけど何が要るか、って。|食糧を蓄える|診療所にオーツ麦を届ける');
  scene('soup','market','trust','stock',
    '码头鱼汤|邻居们肯来搭手了，有人送鱼，有人捧来一把百里香。|玛蕾提着汤锅来问，鲜鱼这就下锅，还是腌起来留到明天？|开锅分汤|腌鱼入库',
    'A shared pot|The neighbors are pitching in. One brought fish, another a handful of thyme.|Marelle even brought a pot. Shall we make soup now or salt the fish for tomorrow?|Share soup|Salt the fish',
    '持ち寄り鍋|町の人が手伝いに来て、魚やタイムを持ち寄ってくれました。|マレルはスープ鍋まで。今スープにしますか、塩漬けにして明日に取っておきますか。|スープを配る|塩漬けにする');
  scene('watch','patrol','order','sail',
    '空下来的半班|街面安稳，巡夜的这几晚都能早半班回来。|他说闲着也睡不着，想带个徒弟，或者去礁边守灯。|带新人巡街|守礁灯',
    'Half a shift|The streets are quiet at night. The watchman gets home half a shift early.|He can’t sleep anyway. He could train a recruit or tend the reef light.|Train a recruit|Tend the light',
    '夜回りの余り時間|町が落ち着いて、このところ夜回りがいつもの半分の時間で戻ってきます。|どうせ眠れないから、新人の世話か岩礁の灯り番をしたいそうです。|新人を教える|灯りを守る');
  scene('wake','merchant','money','stock',
    '船尾的浪|进港的船一艘挨一艘，后船的缆绳还搭在前船上。|两家船主索性合租一处泊位，肯拿船上的麻绳抵租。|收泊位费|收麻绳',
    'Close astern|Ships are coming in so close together that one has a line draped over the ship ahead.|The skippers want to share a berth. They can pay in rope.|Take berth fees|Take rope',
    '船の引き波|次々と船が入って、後ろの船の綱が前の船に掛かったままです。|船長二人で一か所借りて、代金は麻縄でも払えるそうです。|使用料を取る|麻縄を受け取る');
  scene('chalk','school','sail','trust',
    '粉笔海图|孩子们在地上画海图，把我家画在了海中央。|他们说伊沃教过认礁，今天想学点别的。|一起核对航线|办露天课堂',
    'Chalk charts|The children drew a chart on the ground. My house is in mid-ocean.|Ivo taught them to spot reefs. They want a new lesson.|Check routes together|Hold an open class',
    '白墨の海図|子供たちが地面に海図を描きました。私の家は海の真ん中です。|岩礁の見方はイーヴォに習ったから、今日はほかのことをって。|航路を確かめる|青空教室を開く');
  scene('rope','exchange','order','money',
    '绳结样本|外港来的水手打了十二种结，往柜台上一字排开。|他只留一顿饭的工夫，够教一拨人。|教巡队捆货|开班收学费',
    'Knots on display|A visiting sailor laid twelve different knots along the counter.|He’s here for one meal. Time to teach one group.|Teach the watch to lash cargo|Offer a paid class',
    '結び目の見本|よその港の船乗りが、十二通りの結び目を台に並べました。|食事の間しかいないから、教えられるのは一組だけ。|見回り組に荷の縛り方を教える|有料講座を開く');
  scene('bucket','fire','works','order',
    '红漆桶|演练用的水桶排成一溜，偏有一个底下漏水。|布兰特说倒扣着还能当凳子，翻过来敲也挺响。|垫脚修棚|挂作警铃',
    'Red buckets|One bucket in the fire drill lineup leaks.|Brant says it makes a fine stool upside down. It rings nicely, too.|Fix the shed roof|Hang as an alarm',
    '赤いバケツ|訓練用のバケツを並べたら、一つだけ底から水が漏れました。|ブラントが、伏せれば踏み台だし、叩けばいい音だって。|踏み台にして屋根を直す|警鐘にする');
  scene('bud','market','trust','stock',
    '窗台上的薄荷|玛蕾把面包房窗台上的薄荷分了几枝给我。|她说摘叶子能调蜂蜜水，枝条插进湿土里就能活。|请大家喝蜂蜜水|种下薄荷',
    'Spring mint|Marelle gave me sprigs of mint from the bakery window box.|She says the leaves go well in honey water. The stems will root in damp soil.|Share a honey drink|Plant mint',
    '春のミント|マレルがパン屋の窓辺のミントを何本か分けてくれました。|葉は蜂蜜水に、茎は湿った土に挿せば根づくそうです。|蜂蜜水を振る舞う|ミントを植える');
  scene('ice','coldstore','stock','trust',
    '夏日碎冰|天热，冰库门口的猫趴成了一张饼。|开冰时落下些干净的碎屑，拿去镇鱼还是冰莓汁？|保鲜鱼货|分送冰莓汁',
    'Summer ice|It’s hot. The cat by the icehouse has melted into a pancake.|Clean chips fell off the ice block. Chill fish or berry juice?|Preserve fish|Share chilled juice',
    '夏の氷|暑くて氷室の前の猫がぺたんと伸びています。|氷を割ったらきれいな欠片が出ました。魚とベリージュース、どちらを冷やしますか。|魚を冷やす|冷たいジュースを配る');
  scene('fog','ferry','sail','order',
    '雾里的双钟|秋雾遮住了星冠岬，铃帆码头的钟声倒传得很远。|伊沃借来一口音调高些的船钟，想和岸上约个暗号。|接应渡船|分辨求救声',
    'Two bells in the fog|Autumn fog hides Starcrown Point, but the bell at Bellwake Quay carries far.|Ivo borrowed a higher-pitched ship’s bell. He wants to agree on a signal with the crew ashore.|Guide ferries|Set a distress signal',
    '霧の中の二つの鐘|星冠岬は秋霧の中でも、ベルウェイク埠頭の鐘は遠くまで響きます。|イーヴォが音の高い船鐘を借りて、岸と合図を決めたいそうです。|渡し船を導く|救難信号を決める');
  scene('coal','fuel','works','trust',
    '冬炉|炉子一生起来，布兰特就拎着冻硬的胶罐来了。|门外还站着几个搓手的搬运工，炉边只能挤下一拨。|化胶修船|请搬运工烤火',
    'Winter stove|As soon as I lit the stove, Brant arrived with a frozen pot of glue.|Porters are rubbing their hands outside. Only one group fits.|Thaw glue for repairs|Warm the porters',
    '冬のストーブ|火を入れた途端、ブラントが凍ったにかわの壺を持ってきました。|外では荷運びの人たちが手をこすっています。入れるのは一組だけ。|にかわを溶かして船を直す|荷運びの人を招く');
  scene('stamp','tax','money','order',
    '缺角的蜡印|每张航税收据的火漆印上，潮灯都缺一道铜弧。|雕金匠一看就知道是旧印模裂了，愿意赔偿。|领赔款|换新印模',
    'A wax seal|One brass arch is missing from the tide lantern on every tax seal.|The goldsmith recognized a crack in his old die. He’ll make good.|Accept payment|Replace the die',
    '封蝋の欠け|入港税の受領書の封蝋を見ると、潮灯の金具が片方欠けています。|金細工師が自分の古い印型のひびに気づき、弁償を申し出ました。|弁償金を受け取る|印型を替える');
  scene('oar','rescue','sail','works',
    '半截木桨|救生艇上换下半截旧桨，布兰特舍不得扔。|他说削薄些能当舵片，钉到墙上就是一排挂钩。|削舵片|装挂钩',
    'Half an oar|Brant saved a broken oar from the lifeboat.|He can shave it into a rudder blade or make a wall rack.|Carve a blade|Fit a rack',
    '折れた櫂|救命艇の折れた櫂をブラントが取っておきました。|薄く削れば舵板、壁に打てば道具掛けになるそうです。|舵板を削る|道具掛けを作る');
  scene('scale','grain','order','stock',
    '秤砣|粮商把秤砣落在了柜上，回来时多带了一杆秤。|他说这杆小的送咱们，称药称麦子都准。|设公秤|清点余粮',
    'A spare scale|The grain dealer left a weight from his scales on the counter. He came back with a spare scale.|We can keep it. It weighs wheat and medicine equally well.|Set up public scales|Count grain reserves',
    '分銅|穀物商が分銅を忘れて、取りに来た時に小さな秤をくれました。|薬も麦も正確に量れるそうです。|共同の秤にする|残りの麦を量る');
  scene('flag','tower','sail','money',
    '旧旗|塔顶换下的旗子晒褪了色，迎着光还能看见针脚。|裁缝说中间那块布还结实，能改成两面小旗。|做信号旗|卖给旗铺',
    'Faded flag|Sunlight shows every stitch in the faded flag from the tower.|The tailor says the center is strong enough for two pennants.|Make signal flags|Sell the cloth',
    '古い旗|塔から下ろした旗は色あせて、日に透かすと縫い目が見えます。|仕立屋によると真ん中の布で小旗が二枚取れます。|信号旗にする|旗屋に売る');
  scene('chalkboard','ferry','trust','money',
    '候船室的小黑板|候船室有块黑板，擦了三遍还看得见昨天的鱼价。|卖鱼的要租，船家想拿来写明天的班次。|写船期|租给鱼贩',
    'Waiting room board|Three wipes and yesterday’s fish prices still show on the board.|The fish seller wants to rent it. The skipper wants tomorrow’s times up.|Post crossings|Rent it out',
    '待合室の黒板|三度拭いても昨日の魚の値段が消えません。|魚屋は借りたいし、船長は明日の時刻を書きたいそうです。|時刻を書く|魚屋に貸す');

  scene('thread','clinic','stock','trust',
    '针线包|诊所的老药剂师把药包拆下的棉线绕成了一个球。|她问我，库里的麻袋和孩子的书包，哪个先补？|补粮袋|补书包',
    'A ball of thread|The old apothecary wound the cotton ties from her medicine packets into a ball.|Which should she mend first, grain sacks or schoolbags?|Mend sacks|Mend schoolbags',
    '糸玉|診療所の年配の薬師が薬包の木綿糸を集めて玉にしました。|穀物の袋と子供のかばん、どちらを先に繕おうかって。|袋を繕う|かばんを繕う');
  scene('map','pilot','sail','order',
    '一张油纸|引航员描了份星冠岬海图，连伊沃给礁石起的外号都抄上了。|纸只剩一张，下一份描给谁用？|给新船家|给巡逻队',
    'Tracing paper|The pilot traced a chart of Starcrown Point, down to Ivo’s nicknames for the rocks.|One sheet left. Who gets the next copy?|New skippers|The patrol',
    '油紙一枚|水先人が星冠岬の海図に、イーヴォが岩につけたあだ名まで写しました。|紙はあと一枚。次は誰の分にしましょう。|新米船長に|見回り組に');
  scene('nails','dock','works','money',
    '磁石|布兰特牵着一块磁石在栈桥上走，像在遛狗。|走到头，磁石底下已经挂了满满一把铁钉。|敲直再用|卖给铁匠',
    'A magnet|Brant dragged a magnet down the pier like a dog on a lead.|By the end it had picked up a fistful of nails.|Straighten and reuse|Sell to the smith',
    '磁石の散歩|ブラントが犬の散歩みたいに磁石を引いて桟橋を歩いています。|端に着く頃には釘が一握りくっついていました。|伸ばして再利用|鍛冶屋に売る');
  scene('awning','market','works','trust',
    '两面布|鱼市换下的旧篷布，一面画着鱼，一面写满了算式。|孩子们认得自己的字，追着问这块布往哪儿挂。|补雨棚|给孩子搭戏台',
    'Two sides|The old market canvas has fish on one side and sums on the other.|The children spotted their handwriting. Where will we hang it?|Patch the awning|Make a puppet stage',
    '布の両面|魚市場の古い天幕は表に魚の絵、裏には計算式がびっしり。|子供たちが自分の字を見つけて、どこに掛けるのか聞いています。|雨よけを繕う|人形劇の舞台にする');
  scene('jar','grain','money','stock',
    '坛底|粮船送来的空坛子里有动静，我还以为进了老鼠。|倒出来才看清，是一把留种的豆子。|卖给种子铺|留作种粮',
    'A rattle|Something rattled in an empty jar from the grain boat. I thought it was a mouse.|Out came a handful of seed beans.|Sell to a seed shop|Save for planting',
    '壺の底|穀物船から届いた空壺が鳴るので、ネズミかと思いました。|逆さにしたら種まき用の豆が一握り出てきました。|種屋に売る|種豆を残す');
  scene('lantern','patrol','order','sail',
    '灯里的潮水|守夜人把潮灯搁在窗台上，吹熄了灯芯。|潮晶里那线青光还在往上爬。涨潮了，这盏灯挂哪儿？|照亮后巷|挂在渡口',
    'Tide in a lantern|The watchman set his tide lantern on the sill and blew out the wick.|A green thread still climbs inside the crystal. The tide is rising. Where shall we hang it?|Light the alley|Mark the landing',
    '灯りの中の潮|夜警が窓辺に潮灯を置いて、芯の火を吹き消しました。|潮晶の中の緑の光はまだ上がっています。満ち潮ですね。どこに掛けましょう。|裏路地を照らす|渡し場に掛ける');

  scene('oil','boatyard','stock','trust',
    '空筐也有用|芬恩在滩上点了灯。来讨鱼的摊主一看，灯底下全是空筐。|“今儿装不了鱼，倒能装点别的。”他问咱们谁用得上。|收筐装干货|借给收摊的街坊',
    'Empty baskets|Finn lit a lamp on the beach. The fishmongers who came for their catch found only empty baskets.|“No fish to put in them today. Who else could use them?”|Store dry goods|Lend them to stallholders',
    '空の籠の使い道|浜でフィンが灯りをつけました。魚を取りに来た商人の前に、空の籠がずらり。|「今日は魚は入らないけど、ほかの物なら入るよ。誰か使うかい」|乾物をしまう|店じまいの人に貸す');
  scene('varnish','boatyard','money','works',
    '看船的好位置|看船的人挤到了滚木旁，布兰特抱着一捆缆绳过不去。|他喊我过去。“瞧那段高岸，空着多可惜。”|租给点心摊|铺块看船的平台',
    'A good view|The crowd by the rollers was so thick Brant couldn’t get through with his coil of rope.|He waved me over. “See that high bank? Shame to let it sit empty.”|Rent it to a pastry seller|Build a viewing deck',
    '船の見える場所|見物人が船を下ろす丸太のそばまで押し寄せて、綱を抱えたブラントが通れません。|彼が私を呼びました。「あの高台、空けておくのは惜しいな」|菓子屋に場所を貸す|見物台を組む');

  scene('claimTag','auction','order','stock',
    '空着的姓名栏|上回替货主多留了几天箱子，我一直在想怎么保管才好。|旧木牌是刻上货印，方便认领，还是垫在箱底防潮？|刻认领牌|垫高货箱',
    'A blank name tag|Ever since we extended the claim period, I’ve been thinking about storage.|Next time, should we mark old tags for identification or use them to keep crates off the damp floor?|Mark claim tags|Raise the crate',
    '空白の名札|引取期限を延ばしたときから、木箱の保管方法を考えていました。|次は古い木札に荷印を刻みますか。箱の下に敷いて湿気を防ぎますか。|荷印を刻む|箱の底を上げる');
  scene('firstLoaf','nursery','trust','stock',
    '头炉面包|早班托儿所开门了，玛蕾问第一炉的面包怎么切。|切厚片给孩子们添份早饭，切薄片烤干能多存几天。|添一份早餐|烤成面包干',
    'First loaves|The nursery is open for the early shift. Marelle asks how to slice the first loaves.|Thick slices for the children’s breakfast or thin ones baked dry to keep a few more days?|Serve thick slices|Make rusks',
    '朝一番のパン|早朝の託児所が開き、マレルが焼きたてのパンをどう切ろうかと聞いています。|厚切りなら子供の朝食に、薄く切って焼けば日持ちします。|朝食を増やす|乾パンを作る');
  scene('towLine','tow','works','sail',
    '拖缆上的毛边|双船并拖过后，伊沃把磨起毛的那段缆绳摊给我看。|他说，下次可以给缆桩包层皮，也可以在绳上打结，标出两船该隔多远。|包好缆桩|标出船距',
    'A frayed towline|After the side-by-side tow, Ivo showed me where the line had frayed.|He suggests leather on the bollard or knots in the line to mark the gap between boats.|Wrap the bollard|Mark spacing',
    '曳き綱のほつれ|二隻で曳いたあと、イーヴォが擦れて毛羽立った綱を見せてくれました。|次は杭に革を巻くか、綱の結び目で船の間隔を示すかです。|杭に革を巻く|間隔を示す');
  scene('witnessBook','keys','order','sail',
    '第二个签名|库门钥匙要两人交接，见证人也得赶在开船前到场。|我把交接簿摊开了。空白那栏记印样，还是记船期？|核对印样|按船期排班',
    'Second signature|It takes two to hand over the warehouse keys now. The witness has to be there before the ship sails.|I’ve opened the register. Should the spare column hold sample seals or sailing times?|Check seals|Fit shifts to sailings',
    '二人目の署名|倉の鍵は二人で引き継ぎます。立会人にも出航前に来てもらわないといけません。|台帳を開きました。空欄に印影を残すか、出航時刻を書くか。|印影を照合する|出航に合わせる');

  // Only a settled direction-zero project earns a follow-up. Track the slot through
  // retirement/replacement, including jobs started before the four-day window.
  const followups = new Set(['claimTag','firstLoaf','towLine','witnessBook']);
  function settledChoices(history) {
    const slots = new Map(), result = new Set();
    for (const [index,row] of history.entries()) {
      for (const action of row.actions || []) {
        if (!Number.isInteger(action.slot)) continue;
        if (action.type === 'retire') slots.delete(action.slot);
        if (action.type === 'place') slots.set(action.slot,action);
      }
      if (index < history.length-4) continue;
      for (const e of row.ledger || []) {
        const a = slots.get(e.slot);
        if (e.kind === 'project' && a?.dir === 0 && a.card === e.id &&
            (e.day == null || e.day === row.day)) result.add(e.id);
      }
    }
    return result;
  }

  const keys = ['money','stock','works','trust','order','sail'];
  const limits = [30,45,60,15];
  const seasons = ['ice','fog','coal','bud'];
  const dock = ['boards','bridge','queue','main'];
  const low = ['cash','salt','stone','letters','bell','tide'];
  const high = ['pay','crates','wheel','soup','watch','wake'];

  function select(s, season) {
    const recent = (s.history || []).slice(-4);
    const settled = settledChoices(s.history || []);
    // Earlier order records omit type. An instant settlement never books a project.
    const actions = recent.flatMap(row => row.actions || []).filter(a=>a.type==null||a.type==='place').reverse();
    const last = actions.find(a => a.card === 'dock' && dock[a.dir]);
    const slip = actions.find(a=>a.card==='boatyard' && a.type==='place');
    const seen = s.storySeen || [];
    const group = s.route === 'trade' ? ['money','stock','sail'] : ['works','trust','order'];
    const v = s.values || {};
    const before = recent[0]?.values || {};
    const ranked = [];
    for (const item of scenes) {
      const {id, data:[art], a, b} = item;
      let score = Number(group.includes(a))*4 + Number(group.includes(b))*2;
      if (followups.has(id)) {
        if (!settled.has(art)) continue;
        score += 85;
      } else if (id==='oil'||id==='varnish') {
        if(!slip || id !== (slip.dir===0 && v.trust<(before.trust??v.trust) ? 'oil' : 'varnish')) continue;
        if(id==='varnish' && !recent.some(row=>row.ledger?.some(e=>e.id==='boatyard')))continue;
        score+=90;
      } else if (dock.includes(id)) {
        if (id !== dock[last?.dir]) continue;
        score += 100;
      } else if (seasons.includes(id)) {
        if (id !== seasons[season]) continue;
        score += 9;
      } else if (low.includes(id) || high.includes(id)) {
        const poor = low.includes(id);
        const key = keys[(poor ? low : high).indexOf(id)];
        const n = v[key];
        if (!Number.isFinite(n)) continue;
        const change = n - (before[key] ?? n);
        const base = key === 'money' || key === 'stock' ? 16 : 10;
        if (poor ? n > base : n < base + 6) continue;
        score = 20 + (poor ? 16 - n : Math.min(12,n-base)) +
          Math.min(12, Math.max(0, poor ? -change : change)) + (group.includes(key) ? 5 : 0);
      }
      if (actions.some(x => x.card === art)) score += 8;
      if (s.slots?.some(x => x?.id === art)) score += 2;
      ranked.push({item,score,used:seen.lastIndexOf(id)});
    }
    // Exhaust eligible scenes first, then reuse the least recently read one.
    return ranked.sort((x,y) => x.used-y.used || y.score-x.score)[0].item;
  }

  const illustrations = {
    'spring-open': 'opening tutorial0',
    'summer-open': 'summerOpen route',
    'autumn-open': 'autumnOpen',
    'winter-open': 'winterOpen',
    'spring-close': 'springEnd',
    'spring-epilogue': 'springClose',
    'summer-close': 'summerClose',
    'autumn-close': 'autumnClose',
    'winter-close': 'winterClose',
    'lesson': 'tutorial1 tutorial2 tutorial3',
    'margin': 'grace',
    'week-quay': 'weekQuay endless',
    'week-bread': 'weekBread',
    'week-yard': 'weekYard',
    'week-light': 'weekLight',
    'week-basket': 'basket',
    'week-crumb': 'crumb',
    'week-toy': 'toy',
    'week-pool': 'pool',
    'boards': 'boards nails oar',
    'crossing': 'queue',
    'bridge': 'bridge',
    'cart': 'main wheel',
    'pay': 'cash pay stamp',
    'store': 'salt crates claimTag',
    'witness-book': 'witnessBook',
    'reef': 'stone tide',
    'clinic': 'letters thread',
    'guard': 'bell watch lantern',
    'food': 'soup bud',
    'first-loaf': 'firstLoaf',
    'lines': 'wake rope',
    'tow-line': 'towLine',
    'chart': 'chalk',
    'pilot-map': 'map',
    'bucket': 'bucket',
    'ice': 'ice',
    'fog': 'fog',
    'coal': 'coal',
    'grain': 'scale jar',
    'cloth': 'flag awning',
    'board': 'chalkboard',
    'oil': 'oil',
    'launch': 'varnish',
  };
  const artById = new Map();
  for (const [key,ids] of Object.entries(illustrations))
    for (const id of ids.split(' ')) artById.set(id,key);

  const openings = ['summerOpen','autumnOpen','winterOpen','opening'];
  const closings = ['summerClose','autumnClose','winterClose','springClose'];
  const weeks = ['weekQuay','weekBread','weekYard','weekLight','basket','crumb','toy','pool'];

  function fishingFirst(history) {
    let latest, paid = false;
    for (const row of history.slice(-4)) {
      for (const a of row.actions || []) {
        if (a.type === 'place' && a.card === 'boatyard') {
          latest = a;
          paid = false;
        } else if (latest && a.slot === latest.slot && ['place','retire'].includes(a.type)) {
          latest = null;
        }
      }
      if (latest?.dir === 2 && Number.isInteger(latest.slot) && row.ledger?.some(e =>
        e.kind === 'project' && e.id === 'boatyard' && e.slot === latest.slot && e.day === row.day)) paid = true;
    }
    return paid;
  }

  function page(kind, state = {}, lang = 'zh') {
    const season = limits[state.season] ? state.season : 0;
    const locale = lang === 'en' ? 2 : lang === 'ja' ? 3 : 1;
    const event = kind === 'milestone' ? select(state,season) : null;
    const id = event?.id || (kind === 'tutorial' ? 'tutorial' + Math.min(3,Math.max(0,state.day || 0)) : kind);
    let key = id, visual = id, resultArt;
    if (kind === 'weekly') {
      // confirm may already have advanced the calendar. Only settled days count.
      const start = season === 3 ? 3 : state.won?.day;
      const day = state.history?.at(-1)?.day;
      const week = (day - start) / 7;
      if (state.mode !== 'endless' || !Number.isInteger(start) || start < 1 || !Number.isInteger(week) || week < 1 || day > limits[season]) return null;
      key = visual = weeks[week-1];
    } else if (kind === 'winterCoda') {
      // The final receipt may also be a weekly entry. Keep it independent.
      const start = state.won?.day;
      if (season !== 2 || state.ruleset === 'standard' || state.mode !== 'endless' ||
          state.phase !== 'end' || state.history?.at(-1)?.day !== limits[2] ||
          !Number.isInteger(start) || start < 1 || start >= limits[2] ||
          limits[2] - start >= weeks.length * 7) return null;
      key = visual = 'pool';
    } else if (kind === 'seasonOpening') {
      key = visual = openings[season];
    } else if (kind === 'victory' || kind === 'defeat' || kind === 'springEnd') {
      if (state.mode === 'endless' && state.phase === 'end') key = visual = closings[season];
      else if (kind !== 'springEnd' && season !== 3)
        resultArt = ['summer','autumn','winter'][season] + (kind === 'victory' ? '-win' : '-loss');
      else visual = 'springEnd';
    } else if (kind === 'tutorial' && state.season === 3) {
      // Only the posted roster is public. A hand, a peek or an offer proves no booking.
      const jobs = (state.slots || []).filter(Boolean);
      if (state.day === 2 && jobs.some(p => p.id === 'merchant' && p.dir === 0 && p.placed === 1 && p.start === 3))
        key = 'booked';
      if (state.day === 3) {
        const onDuty = id => jobs.some(p => p.id === id && p.dir !== 2 && p.start <= state.day && state.day <= p.end);
        if (onDuty('merchant')) key = onDuty('pilot') ? 'paired' : 'arrival';
      }
    }
    const data = event?.data || pages[key];
    if (!data || !Array.isArray(data)) throw new RangeError('Unknown story: ' + kind);
    const depleted = key === 'defeat' && state.result?.reason === 'depleted';
    const [heading,first,second,...labels] = data[locale].replace('{cap}',limits[season])
      .replace('{deadline}',state.deadline??'…').split('|');
    const title = depleted ? ['经营失败 · 钱货两空','Defeat · No funds or stock','経営失敗 · 資金も在庫も枯渇'][locale-1] : heading;
    const speaker = (key === 'opening'||key === 'classicOpening' ? ['我','Me','私'] : ['书记官莉瑟','Lise, harbor clerk','書記官リーゼ'])[locale-1];
    const choices = labels.map((label,i) => {
      const metric = i ? event.b : event.a;
      return {id: id + '-' + metric, label, reward: {[metric]: id==='oil' && !i ? 1 : 2}};
    });
    const lines = key === 'victory' || key === 'defeat' ? closingSpeech(state,locale-1,depleted,key==='defeat') : [first,second];
    if(key==='classicOpening'){
      lines.push([
        ['「从这儿进吧！我是莉瑟。修灯的吊台排在明天。」','“Climb in! I’m Lise. The lighthouse hoist is due to start tomorrow.”','「こちらからどうぞ！ リーゼです。灯台修理の吊り台は明日からの予定です」'],
        ['「我叫莉瑟。雾里看不清窗沿吧？手给我！」','“I’m Lise. Can’t see the sill in this fog? Give me your hand!”','「リーゼです。霧で窓枠が見えませんね。手を貸しますよ！」'],
        ['「我是莉瑟。快进来烤火，窗台上的雪我扫过了。」','“I’m Lise. Come warm up by the stove. I’ve swept the snow off the sill.”','「リーゼです。窓辺の雪は払っておきました。中で火に当たってください」']
      ][season%3][locale-1]);
      resultArt='spring-open';
    }
    if (key === 'summerOpen' && state.ruleset === 'standard') lines[0] = [
      '烛莓街开市了。02 号场位「修塔队借船」的吊台原定明天开工。',
      'The market on Wickberry Row is open. The lighthouse hoist for Stone Ferry in berth 02 is due to start tomorrow.',
      'ウィックベリー通りの市が開きました。02番「灯台の石材」の吊り台は明日からの予定です。'
    ][locale-1];
    if (key === 'summerOpen' && state.ruleset === 'standard' && state.day) lines[1] = [
      '先顾街坊，还是先接商船？挑张手牌，咱们看看有哪四种做法。',
      'Neighbors or merchant ships first? Pick a card from your hand and we’ll look at the four options.',
      '町の人と商船、どちらを優先しましょう。手札を一枚選んで、四つの案を見比べてみましょう。'
    ][locale-1];
    if (kind === 'winterCoda' && limits[2] - state.won.day < 28) lines[0] = [
      '合账前，我提灯下了石阶，在潮池边坐了一会儿。',
      'Before closing the books, I took my lamp down the steps and sat by the tide pool.',
      '帳簿を閉じる前に、灯りを手に石段を下り、潮だまりのそばに少し座りました。'
    ][locale-1];
    if (key === 'paired' && state.difficulty === 'hard') lines[0] = [
      '礁外有帆。伊沃看看商船的班表，又低头对了对自己的当班时辰。',
      'Sails beyond the reef. Ivo checks the ship’s arrival against his own watch.',
      '礁の沖に帆が見えます。イーヴォは商船の入港時刻と自分の当番を見比べています。'
    ][locale-1];
    if (key === 'paired' && state.difficulty !== 'easy') lines[1] = (state.difficulty === 'hard' ? [
      '伊沃说，领船的人还是照旧领工钱。今晚我把全港的账合在一起给您。',
      'Ivo says the pilots still draw their usual pay. Tonight I’ll bring you the closing balances for the whole harbor.',
      '水先人の給金はいつも通りだそうです。今夜は港全体の残高をお持ちします。'
    ] : [
      '有人引航，商船多付船费，引航员的工钱照旧。总账上的箭头表示全港的变化。',
      'Pilots on duty raise the ship’s payment. Their own pay stays the same. The arrows at the top show the harbor’s net changes.',
      '水先人がいると商船の入金が増えます。水先人の給金は同じ。夜の合計欄の矢印は港全体の変化です。'
    ])[locale-1];
    if (key === 'tutorial3' && state.difficulty === 'medium') lines[1] = [
      '看看今天哪几班一起干活。晚上总账上的箭头也反映了港里每天的开销。',
      'See whose shifts overlap today. The arrows in tonight’s totals include daily upkeep too.',
      '今日はどの班が一緒に働くでしょう。夜の合計欄の矢印には港の日々の維持費も含みます。'
    ][locale-1];
    if (key === 'tutorial3' && state.difficulty === 'hard') lines[1] = [
      '记下早上的家底。晚上结完账，咱们再看港里还剩下多少。',
      'Remember what we had this morning. Tonight we’ll see what’s left after we settle the accounts.',
      '朝の蓄えを覚えておいてください。夜の精算が済んだら、港にいくら残ったか見てみましょう。'
    ][locale-1];
    if(id==='bridge'){
      const status=latestStatus(state,'dock');
      if(status==='cancelled'||status==='stopped'){
        lines[0]=['玛蕾推着一车面包回到老渡口，等船的人已经排到了街角。','Marelle wheeled her bread cart back to the old landing. The queue stretched around the corner.','マレルがパンの荷車を元の渡し場に戻すと、船待ちの列は街角まで続いていました。'][locale-1];
        lines[1]=['她卷起袖子，问咱们先帮哪头。','She rolled up her sleeves. “Where do we start?”','腕まくりして、「どっちから手伝おうか」と聞いてくれました。'][locale-1];
      }else if(status==='posted')lines[0]=['便桥通了，玛蕾推着一车面包来赶早市。','The footbridge opened and Marelle wheeled her bread cart over for the morning market.','仮橋が開通し、マレルが朝市にパンの荷車を押してきました。'][locale-1];
    }
    if (id === 'varnish' && fishingFirst(state.history || [])) lines[1] = [
      '鱼贩给芬恩留了个筐位。岸上还有块高地，正好安顿看船的人。',
      'The fishmonger saved Finn a spot for his basket. Could we use the high bank for the crowd?',
      '魚屋がフィンの籠の場所を空けました。見物人にはあの高台がよさそうです。'
    ][locale-1];
    return {id:kind === 'tutorial' ? id : key,title,speaker,lines,art:data[0],storyArt:resultArt || artById.get(visual),choices};
  }
  // A signed order is not proof a project has paid out. Quote the order
  // separately and let residents react to the net movement in the books.
  const notes={
    money:[
      ['莉瑟把零钱倒进茶罐。“钱匣比四天前沉了，借您的罐子用用。”','Lise tips coins into a tea tin. “The cashbox is heavier than four days ago. May I borrow your tin?”','リーゼが茶筒に小銭を移す。「四日前より金庫が重くて。この缶、借りますね」'],
      ['莉瑟数了两遍钱。“比四天前少了。明天买灯油，我再问一家。”','Lise counts twice. “Less than four days ago. I’ll get a second price on lamp oil.”','リーゼが小銭を数え直す。「四日前より減りましたね。灯油はもう一軒当たります」']
    ],
    stock:[
      ['玛蕾踮脚往仓里看。“又添了这么多货！我的面粉搁哪儿了？”','Marelle stands on tiptoe to peer into the storehouse. “All these new goods! Where’s my flour?”','マレルが倉をのぞく。「ずいぶん荷が増えたね。私の粉はどこ？」'],
      ['仓里的货少了，玛蕾捡起两只空袋。“拿回去给孩子们做围裙。”','Stocks are down. Marelle picks up two empty sacks. “Aprons for the children.”','荷の減った倉でマレルが空袋を二枚拾う。「子供の前掛けにしよう」']
    ],
    works:[
      ['布兰特笑着指了指车辙。“这几天路好走了吧？瞧这两道印子，多直。”','Brant grins at the wheel ruts. “Smoother road now, eh? Two straight lines.”','ブラントが轍を指して笑う。「道が良くなったろ。まっすぐ二本だ」'],
      ['路比前几天颠得厉害。布兰特从车底钻出来，手里攥着一颗螺帽。','The road has grown rougher. Brant crawls out from under a cart with a loose nut.','道のがたつきが増した。荷車の下からブラントがナットを一つ手に出てきた。']
    ],
    trust:[
      ['来找咱们的人多了。玛蕾捎来一把凳子。“再有人来，让他坐着等。”','More neighbors come calling. Marelle brings a stool. “For whoever has to wait.”','訪ねてくる人が増えた。マレルが丸椅子を届けてくれる。「次の人は座って待てるね」'],
      ['街坊有了怨气。玛蕾把门支开。“让他们进来当面说吧。”','The neighbors are grumbling. Marelle props the door open. “Let them tell us in person.”','町に不満が広がる。マレルが戸を開け放つ。「顔を見て言ってもらおうよ」']
    ],
    order:[
      ['鱼市的争吵少了。芬恩把秤往旁边一推，给隔壁腾了块地方。','Fewer quarrels at market. Finn slides his scales over to make room for his neighbor.','市のいさかいが減った。フィンが秤をずらして隣の店に場所を空ける。'],
      ['鱼市的争吵多了。芬恩抱着秤来敲门。“劳驾，替我们称一回。”','More quarrels at market. Finn knocks, scales in hand. “Will you weigh this for us?”','市のもめ事が増えた。秤を抱えたフィンが戸をたたく。「一度量ってくれないか」']
    ],
    sail:[
      ['进湾比先前顺当。伊沃又把午饭拎上岸。“往后我能回家吃了。”','The crossing is easier. Ivo carries his lunch ashore. “I can eat at home again.”','湾に入りやすくなった。イーヴォが弁当を岸に持ち帰る。「また家で昼飯が食えるぞ」'],
      ['进湾要多花些工夫。伊沃把午饭往船上一搁。“这回可不等靠岸再吃了。”','The crossing takes longer. Ivo stows his lunch aboard. “I’m not waiting till we dock this time.”','入港に時間がかかる。イーヴォが弁当を舟に積む。「今度は着く前に食うぞ」']
    ],
    level:[
      ['莉瑟把两页账摊在窗前。“四天了，竟连零头都对得上。”','Lise holds two pages to the light. “Four days apart and even the small change matches.”','リーゼが二枚の帳簿を窓にかざす。「四日たって端数まで同じですよ」']
    ]
  };
  // Requests can still be pending. These are reactions to the instructions,
  // never a promise of a delivery, a settlement, or a bonus.
  const ordersHeard={
    dock:[
      ['布兰特拿新板比了比。“拆下来的旧板，留两块给我。”','Brant measures a plank. “Save me two of the old ones.”','ブラントが新板を当てる。「古いのも二枚取っといてくれ」'],
      ['伊沃问便桥搭在哪头，想把渡船挪近些。','Ivo asks where the footbridge will go. He’d like to moor his ferry closer.','イーヴォが仮橋の場所を尋ねる。渡船を近くに寄せたいらしい。'],
      ['听说要限流，伊沃把银哨从箱底翻了出来。','Hearing about the pier limit, Ivo digs out his silver whistle.','通行制限と聞いて、イーヴォが箱の底から銀の笛を出した。'],
      ['芬恩听说先修主路，把鱼车的窄轮子退了。','The main road comes first. Finn returns the narrow wheels for his fish cart.','大通りが先と聞いて、フィンは魚車の細い車輪を返品した。']
    ],
    merchant:[
      ['船长来信问夜里的泊位，莉瑟在回信上画了灯塔。','The captain asks about the night berth. Lise sketches a lighthouse in reply.','夜の泊地を尋ねる船長に、リーゼは返事に灯台を描いた。'],
      ['船长在小额货单背面添了句：“一条小艇就够了。”','The captain adds a note to the small order. “One dinghy will do.”','小口の伝票に船長が書き添えた。「小舟一隻で足りる」'],
      ['大宗买卖没谈成，船长收回了给搬运工的口信。','The bulk deal is off. The captain takes back her note for the porters.','大口の取引は見送り。船長は荷役への伝言を取り消した。'],
      ['商船分批回港，莉瑟也把长长的货单剪成了几截。','With the fleet returning in batches, Lise cuts the manifest into strips.','船は分けて帰港する。リーゼが長い積荷表を切り分けた。']
    ],
    market:[
      ['芬恩来量新摊子的宽窄，特意给隔壁留了条过道。','Finn measures his new stall, leaving a path for his neighbor.','フィンが新しい店の幅を測り、隣の店のために通り道を空けた。'],
      ['芬恩带回了轮班表，头一件事是找人换班。','Finn comes back with the rota and immediately asks to swap shifts.','当番表を持ち帰ったフィンが、早速交代相手を探している。'],
      ['摊位照旧，芬恩赶紧把那块旧招牌钉了回去。','Same stalls as before. Finn nails his old sign back up.','店はそのまま。フィンが古い看板を打ち直した。'],
      ['芬恩借了把长刷子，说池角的青苔最难够着。','Finn borrows a long brush for the moss in the corners of the pool.','池の隅の苔を落とすのに、フィンが長いブラシを借りていった。']
    ],
    exchange:[
      ['大单子来了，莉瑟把绳样一截截钉在货单旁。','For the bulk exchange, Lise pins rope samples alongside the order.','大口の交換に備え、リーゼが注文書の横に見本の綱を留めた。'],
      ['这回只换一点，莉瑟从大秤旁拎来了手秤。','A small exchange this time. Lise fetches the hand scales.','今回は少しだけ。リーゼが手秤を持ってきた。'],
      ['货先留下。莉瑟把绳捆上的船名牌一一解开。','Keeping the goods here, Lise unties the ship tags from the ropes.','荷は手元に残す。リーゼが綱から船名札を外していく。'],
      ['两家合报，莉瑟给两位船长各递了一支笔。','A joint declaration. Lise hands each captain a pen.','共同申告のため、リーゼが船長二人にペンを一本ずつ渡した。']
    ]
  };
  // The transaction identifies a booking. Only a daily project entry proves it ran.
  function orderStatus(state,rows,{row,action}){
    const {slot,card,dir}=action;
    const serial=row.transactions?.find(t=>t.slot===slot&&t.id===card&&t.dir===dir)?.serial;
    if(!Number.isInteger(serial))return 'ordered';
    let posted=false;
    for(const r of rows){
      if(r.day<row.day)continue;
      if(r.day>row.day){
        // Stop tracing at the first change of occupant, even if the same card returns.
        if(r.actions?.some(a=>a.slot===slot&&a.type==='retire')||r.auto?.some(a=>a.removedSerial===serial))
          return posted?'stopped':'cancelled';
        if(r.actions?.some(a=>a.slot===slot&&a.type==='place'))break;
      }
      if(r.ledger?.some(e=>e.kind==='project'&&e.day===r.day&&e.serial===serial&&e.slot===slot&&e.id===card))
        posted=true;
    }
    if(posted)return 'posted';
    const job=state.slots?.[slot];
    return job?.serial===serial&&job.placed===row.day&&job.id===card&&job.dir===dir&&
      job.start>rows.at(-1).day?'pending':'ordered';
  }
  function latestStatus(state,card){
    const rows=(state.history||[]).slice(-4);
    for(let j=rows.length-1;j>=0;j--){
      const row=rows[j],action=row.actions?.findLast(a=>a.card===card&&a.type==='place');
      if(action)return orderStatus(state,rows,{row,action});
    }
  }
  const orderNotes={
    cancelled:['这件活还没开工就撤了。','The order was withdrawn before work began.','着手前に取り消しになりました。'],
    stopped:['这件活干过一阵，后来停了。','Work began but was called off later.','作業は始まりましたが、途中で打ち切りました。'],
    pending:['日子定了，还没开工。','It’s on the calendar. Work hasn’t begun yet.','日取りは決まりました。着手はこれからです。'],
    posted:['这件活的收支已记在当天的账上。','I’ve entered the work in the daybook.','その日の仕事として日誌に記しました。'],
    ordered:['我把这项安排记下了。','I’ve noted the order.','手配は書き留めました。']
  };
  function summarize(rows,automatic,i){
    const jobs=[],count={place:0,replace:0,renew:0,instant:0,retire:0,skip:0};
    for(const row of rows){
      const actions=automatic?row.auto||[]:row.manualActions??row.actions??[];
      for(const action of actions){
        let type=action.type;
        if(type==='retire'&&actions.some(a=>a.type==='place'&&a.slot===action.slot))continue;
        if(type==='place'&&actions.some(a=>a.type==='retire'&&a.slot===action.slot))type='replace';
        if(type==='place'||type==='replace')jobs.push({row,action});
        if(Object.hasOwn(count,type))count[type]++;
      }
    }
    const labels=[
      ['新排','撤换','续期','当场办结','终止','未能安排'],
      ['new','replaced','extended','settled on the spot','ended','unassigned'],
      ['新規','入れ替え','延長','その場で完了','打ち切り','手配不可']
    ][i];
    const totals=Object.values(count).map((n,j)=>n&&labels[j]+' '+n).filter(Boolean);
    const who=(automatic?['代办','Delegated','代行']:['亲自','You','ご本人'])[i];
    return {jobs,count,text:totals.length?who+' · '+totals.join(i===1?', ':'、'):''};
  }
  function classicMemo(state,lang='zh'){
    const i=lang==='en'?1:lang==='ja'?2:0;
    const rows=state.history.slice(-4);
    const own=summarize(rows,false,i),auto=summarize(rows,true,i);
    const candidates=own.jobs.length?own.jobs:auto.jobs;
    const pick=candidates.slice().reverse().find(p=>ordersHeard[p.action.card])??candidates.at(-1);
    const last=pick?.action,status=pick&&orderStatus(state,rows,pick);
    const bridge=last?.card==='dock'&&last.dir===1;
    let reaction=orderNotes[status]?.[i];
    if(status==='posted'||(bridge&&status==='pending'))reaction=ordersHeard[last.card]?.[last.dir]?.[i]||reaction;
    if(bridge&&status==='posted')reaction=['便桥开通那天，伊沃把渡船挪近了些。','Ivo moved the ferry closer the day the footbridge opened.','仮橋が開通した日、イーヴォが渡船を少し寄せました。'][i];
    if(bridge&&status==='cancelled')reaction=['便桥没搭成，伊沃的渡船还停在老地方。','The bridge was called off. Ivo’s ferry stayed at its old berth.','仮橋の話は立ち消えに。イーヴォの渡船は元の場所にいます。'][i];
    const tally=[own.text,auto.text].filter(Boolean).join('　');
    const moves=keys.map(key=>({key,net:rows.reduce((sum,r)=>sum+r.net[key],0)}));
    const ranked=moves.filter(m=>m.net).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net));
    // Vary the focus on subsequent visits, without changing a single draw.
    const turn=Math.floor((rows.at(-1).day-1)/4);
    const {key,net}=ranked[turn%Math.min(3,ranked.length||1)]||{key:'level',net:0};
    return {tally,last,reaction,status,manual:own.jobs.length,delegated:auto.jobs.length,
      counts:{manual:own.count,delegated:auto.count},day:pick?.row.day,
      heading:['这四天的港况','Around the harbor these four days','この四日間の港の様子'][i],
      source:(own.jobs.length?['您的安排','Your order','ご指示']:['代办','Delegated','代行'])[i],
      key,net,line:notes[key][Number(net<0)][i]};
  }
  // A note for the live table. Keep the original opening letter intact on rereads.
  function deskNote(state,lang='zh'){
    const i=lang==='en'?1:lang==='ja'?2:0;
    const spring=state.season===3;
    const title=['莉瑟的来信','Letter from Lise','リーゼの手紙'][i];
    const deed=pages.opening[i+1].split('|')[0];
    const next=[
      ['烛莓街的摊主把头一张货单递进了侧窗。今天就要卸货，可别把明天才开工的活算进去。','The first order from Wickberry Row came through the side window. They need the cargo unloaded today. A crew due tomorrow won’t be here in time.','ウィックベリー通りから横窓越しに最初の注文が届きました。荷下ろしは今日中。明日からの班では間に合いません。'],
      ['栗子都凉了，末班船还没靠岸。伊沃说，雾里听见回哨才敢过礁。翻翻日历，看看哪天有人引航。','The chestnuts are cold and the last ferry is still out. In this fog Ivo waits for an answering whistle before crossing the reef. Check the calendar for a pilot on duty.','栗が冷めても最終便はまだ沖です。この霧では、笛の返事を待ってから瀬を渡るとイーヴォが言っていました。暦で水先人の当番を確かめましょう。'],
      ['玛蕾把炉边让给了猫，自己守着最后一炉面包。粮船困在雪里，仓里的麦子要撑到船来，岬角的灯也不能灭。','Marelle gave the cat the warm spot and stayed up for the last batch of bread. Snow has held up the grain ship. The wheat has to last until she docks, and we can’t let the light on the point go out.','マレルは暖かい席を猫に譲り、最後のパンが焼けるのを待っています。穀物船は雪で足止めです。船が着くまで倉の麦をもたせて、岬の灯も守らなくては。']
    ];
    const prompts=[
      ['点背牌再点「直接拿」，或下拖背牌。也可用左右键选牌，按 T 拿。','Tap a card and choose “Take now”, drag it down, or use Left/Right then T.','裏札を押して「直接取る」を選ぶか、下に引きます。左右キーで選んで T でも取れます。'],
      ['点项目或按场位键查日期。到期当天也算一班。','Tap a job or press its berth key for dates. The last day counts.','事業を押すか枠のキーで期間を確認。最終日も働きます。'],
      ['点日期或按 D，看看今天哪几班一起干活。','Tap the date or press D to see whose shifts overlap.','日付を押すか D で、重なる当番を見ましょう。']
    ];
    const hint=spring?prompts[Math.min(3,state.day)-1][i]:[
      ['点 02 号场位或按 2，看看吊台哪天开工。','Tap berth 02 or press 2 for the hoist’s start date.','02番の枠を押すか 2 で吊り台の開始日を確認。'],
      ['雾里等一声回哨。点日期或按 D 查引航的班次。','Listen for the whistle. Tap the date or press D to check pilot shifts.','霧の中で笛を待つ船が。日付を押すか D で水先の当番を確認。'],
      ['粮船还没到。先看看仓里还剩多少。','The grain ship is late. Check your stock.','穀物船が遅れています。まずは在庫の確認を。']
    ][state.season][i];
    return {title,deed,hint,body:spring?'':next[state.season][i]};
  }
  return {page,classicMemo,deskNote};
});
