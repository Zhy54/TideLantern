(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HarborStory = api;
})(globalThis, function () {
  'use strict';

  // Each locale keeps a whole conversation together: title | speech | speech | choices.
  const pages = {
    opening: ['ledger',
      '旧港的地契|商行老板欠了我三个月的薪水，今天又把我辞了。|他拿维尔纳群岛的废港抵债。整串钥匙，没一把能开港务所的门。',
      'The harbor deed|The merchant who employed me owed me three months’ pay. Today he fired me.|He signed over a derelict harbor in the Verna Isles to settle up. Not one key fits the harbor office.',
      '港の権利証|三か月も給料を払わずに、今日、商会の主人は私をクビにした。|給料代わりにヴェルナ諸島の廃港を譲られた。束でもらった鍵はどれも港務所に合わない。'],
    tutorial0: ['ledger',
      '窗户开着|从侧窗进吧。我是莉瑟，旧港的书记官。|这两笔，一件快到期，一件还得等。春天三天随你试，也能直接入夏。',
      'An open window|Try the side window. I’m Lise, the harbor clerk.|One job is nearly up, one hasn’t started. Take three spring days to experiment or skip to summer.',
      '開いていた窓|横の窓からどうぞ。ここの書記官のリーゼです。|一件は期限間近、もう一件は開始待ち。春の三日間は自由に試せます。夏に進んでもいいですよ。'],
    tutorial1: ['dock',
      '莉瑟的旧账|翻牌转向，拖到空位。旧账里首日《商船夜靠》选「上」，第三天起每天收4。|《引航员请班》选「上」，同日生效时商船多收2，引航员的报酬不变。',
      'Lise’s ledger|Flip, turn and drag to a free slot. In this example, choosing Up on “Night Arrival” on day one pays 4 a day from day three.|Choose Up on “Pilots on Duty” and the ship earns 2 more on days they overlap. The pilot’s pay stays the same.',
      'リーゼの古い帳簿|札をめくり、向きを選んで空き枠へ。帳簿の例では、初日に「夜着の商船」で↑を選ぶと三日目から毎日4の収入です。|「水先人の当番」で↑を選ぶと、効果が重なる日だけ商船の収入が2増えます。水先人の取り分は同じです。'],
    tutorial2: ['merchant',
      '同一艘船|治安低于5先减1。《货栈扩容》选「上」，同日生效时整笔再乘1.5。|治安够时，（4＋2）×1.5＝9。《引航员请班》选「下」只撤加成，不倒扣。',
      'The same ship|If order is below 5, subtract 1 first. Choose Up on “Packed Storehouse” to multiply the result by 1.5 on days they overlap.|With enough order, (4 + 2) × 1.5 = 9. Choosing Down on “Pilots on Duty” removes the bonus without adding a penalty.',
      '同じ商船の続き|治安が5未満なら先に1を引きます。「満杯の倉庫」で↑を選ぶと、効果が重なる日はその合計を1.5倍にします。|治安が足りれば（4＋2）×1.5＝9。「水先人の当番」で↓を選ぶと加算がなくなるだけで、減額はありません。'],
    tutorial3: ['dock',
      '栈桥只开一半|接着算那笔9。《潮湿木栈》选「上」换板，商船照收9。选「下」限流，收入减半。|剩下4.5，零头舍去，实收4。这只是商船这笔，别拿全港总账比。',
      'Half a pier|Take that same 9. On “Damp Pier”, choose Up to replace the planks and keep the payment at 9. Choose Down to limit traffic and halve it.|That leaves 4.5. Drop the fraction and collect 4. Check the ship’s entry, not the harbor total.',
      '半分だけの桟橋|さっきの9です。「湿った桟橋」で↑を選ぶと板を張り替え、商船の収入は9のまま。↓を選ぶと通行制限で半額です。|4.5の端数を切り捨てて4。港の合計ではなく、この商船の一行を見てください。'],
    medium1: ['dock',
      '莉瑟的旧账|翻牌转向，拖到空位。旧账里《商船夜靠》选「上」预留泊位，隔两天才靠岸。|《引航员请班》选「上」，同日生效才让商船收入↑。引航员的报酬不变。',
      'Lise’s ledger|Flip, turn and drag to a free slot. In this old entry, choosing Up on “Night Arrival” reserved a berth two days ahead.|Choose Up on “Pilots on Duty” for ship income ↑ on days they overlap. The pilot gets no extra pay.',
      'リーゼの古い帳簿|札をめくり、向きを選んで空き枠へ。帳簿の例では「夜着の商船」で↑を選ぶと夜の泊地を予約し、二日後に入港します。|「水先人の当番」で↑を選ぶと、効果が重なる日だけ商船の収入↑。水先人の取り分は同じです。'],
    medium2: ['merchant',
      '同一艘船|治安差，商船收入↓。先加引航费、减治安扣款，《货栈扩容》选「上」再按倍放大。|记得对照生效日。《引航员请班》选「下」只少了加钱这项，不会变成扣钱。',
      'The same ship|Low order means ship income ↓. Apply the pilot bonus and order penalty first. Choosing Up on “Packed Storehouse” multiplies the result.|Check active dates. Choosing Down on “Pilots on Duty” removes the bonus without turning it into a penalty.',
      '同じ商船|治安が悪いと商船の収入↓。「満杯の倉庫」で↑を選ぶと、水先料を足し、治安による減額を引いた後に倍率がかかります。|有効な日を確かめて。「水先人の当番」で↓を選ぶと加算がなくなるだけです。'],
    medium3: ['dock',
      '栈桥只开一半|船靠岸时，《潮湿木栈》选「上」换板，船费照旧。选「下」限流，商船收入↓。|货栈能放大进账，限流又会压低它。两样赶在同一天，都得算。',
      'Half a pier|On “Damp Pier”, choose Up to replace the planks and keep the usual payment. Choose Down to restrict traffic and ship income ↓.|The warehouse boosts the payment and the restriction cuts it. Both apply if they overlap.',
      '半分だけの桟橋|同じ船が着く日、「湿った桟橋」で↑を選ぶと板を張り替え、船賃はそのまま。↓を選ぶと通行制限で商船の収入↓。|倉庫で増えた分も通行制限で減ります。同じ日に重なれば両方が効きます。'],
    hard1: ['dock',
      '莉瑟的旧账|看这页旧账。船长托我留个夜泊的位子，船影还在星冠岬外呢。|伊沃说，有人领她过礁，船长肯多付一笔。领船的人照旧领工钱。',
      'Lise’s ledger|Look at this old entry. A captain booked a berth for the night while her ship was still beyond Starcrown Point.|Ivo said she’d pay extra for a pilot through the reef. The pilot drew the usual wage.',
      'リーゼの古い帳簿|昔の帳簿です。船はまだ星冠岬の沖なのに、船長から夜の泊地の予約が来ました。|岩礁を案内してくれたら割増で払うって、イーヴォが。水先人の給金はいつも通りです。'],
    hard2: ['merchant',
      '同一艘船|那位船长怕街上不太平，要从船费里扣些看货的钱。|货栈掌柜把加的减的都算清了，才照谈好的成数往上添。',
      'The same ship|The captain wanted a discount to hire guards if the streets were unsafe.|The warehouse keeper settled the extras and deductions before adding the agreed share on top.',
      '同じ商船|あの船長は街が物騒なら荷の見張り代を船賃から引きたいそうで。|倉の主人は増し引きを済ませてから、約束の割合で上乗せしました。'],
    hard3: ['dock',
      '栈桥只开一半|船长指着那座木栈桥说，换了新板，她就照价付钱。|要是拦住半边路，货得分批搬。她把钱袋往自己那边挪了挪。',
      'Half a pier|The captain pointed at the pier. With fresh planks, she’d pay the full price.|Close half the pier and the cargo would take several trips. She edged her purse a little closer to herself.',
      '半分だけの桟橋|船長は桟橋を指さしました。板を張り替えるなら言い値で払うって。|半分ふさげば荷を何度も運ぶことになる。そう言って財布を少し手元に引き寄せました。'],
    summerOpen: ['market',
      '夏日第一班|一开窗，烛莓街的叫卖声就涌进来了。海上那片白帆也在往这儿赶。|先顾街坊，还是先接商船？挑两件要紧事，我好开账。',
      'First summer shift|Open the window and Wickberry Row comes pouring in. White sails are coming our way too.|Neighbors or merchant ships first? Pick two priorities and I’ll open the books.',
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
      '信箱里的春天|春天最后一封信是锁匠寄的，问新钥匙好不好使。|我正要回信，您一推门就进来了。这下我知道怎么写了。',
      'A spring letter|The locksmith sent the last letter of spring. Does the new key work?|Just as I sat down to reply, you opened the door. There’s my answer.',
      '春の便り|春の最後の手紙は鍵屋さんから。新しい鍵の具合を尋ねてきました。|返事を書こうとしたら、あなたが扉を開けて入ってきました。もう答えは決まりましたね。'],
    summerClose: ['ledger',
      '晒干的账页|夏天的最后一页沾了海水。我摊在窗边晒了半天。|当初那两个红圈还在。合上吧，明早这张桌子总算能拿来吃早饭了。',
      'Salt on the page|Seawater splashed the last page of summer. I dried it by the window.|Both red circles survived. Close the book. Tomorrow we get the table back for breakfast.',
      '潮の染み|夏の最後の頁に海水がかかって、窓辺で半日乾かしました。|赤い二重丸は無事ですよ。帳簿を閉じれば、明日はこの机で朝ご飯です。'],
    autumnClose: ['ferry',
      '末班的栗子|伊沃收好缆绳，递给我一包还温着的栗子。|我把账翻到画红圈的那天，拿一颗压住书角。剩下的咱们分。',
      'Chestnuts at dusk|Ivo coiled the line and handed me a bag of warm chestnuts.|I used one to hold open the page with the red circles. Let’s split the rest.',
      '最終便の栗|イーヴォが綱を巻き終えて、温かい栗を一袋くれました。|二重丸の日を開いて、栗を一粒、重しにしました。残りは山分けです。'],
    winterClose: ['fuel',
      '炉边的空位|账簿合上了，炉边却还给谁留着一把椅子。|面包房的猫跳了上去。好吧，今冬最后一个下班的又是它。',
      'A seat by the fire|The books are closed, but someone’s saved a chair by the stove.|Up jumped the bakery cat. Last one off duty again this winter.',
      '炉のそばの椅子|帳簿を閉じても、ストーブの前に一脚だけ椅子が空けてありました。|パン屋の猫が飛び乗りました。冬の仕事納めはやっぱりこの子が最後です。'],
    weekQuay: ['ferry',
      '长凳上的篮子|伊沃问了整船人，长凳上那只空篮子是谁的。|问到最后，他低头看了看自己的午饭。原来忘了装回去。',
      'An empty basket|Ivo asked every passenger who’d left a basket on the bench.|Then he looked down at his lunch. He’d forgotten to put it back in.',
      'ベンチの籠|イーヴォが船客全員に、ベンチの空籠は誰のかと聞いて回りました。|最後に自分の昼飯を見て気づいたんです。籠に戻すのを忘れていたって。'],
    weekBread: ['market',
      '面包出炉前|玛蕾说，檐下那排麻雀来得一天比一天准。|她今天故意晚开了会儿窗。领头的那只居然会敲玻璃。',
      'Before the bread|Marelle says the sparrows under the eaves keep better time every day.|She opened late on purpose today. The one in front tapped on the glass.',
      '焼き上がりの前に|軒下のスズメたちが日に日に時間に正確になるとマレルが言うんです。|わざと窓を開けるのを遅らせたら、先頭の一羽がガラスを叩きました。'],
    weekYard: ['boatyard',
      '木头里的海浪|芬恩挑中一块纹路像海浪的木板，想拿它做船舷。|布兰特说太短。芬恩比了比手指，说是给外甥做的。',
      'Waves in the wood|Finn chose a board with a wavy grain for a gunwale. Brant said it was too short.|Finn held his fingers a few inches apart. The boat was for his nephew.',
      '木目の波|フィンが波模様の板を舷に選ぶと、ブラントが短すぎると言いました。|フィンが指で小さな幅を示しました。甥っ子の船ですって。'],
    weekLight: ['tower',
      '潮池里的灯|我提灯下了石阶，潮池里也亮起一盏小小的灯。|一只螃蟹横着穿了过去，灯碎成了满池的星星。',
      'A pool of stars|As I carried the lamp down the steps, a tiny light appeared in the pool.|A crab scuttled through it and scattered a poolful of stars.',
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
      'Two lights|I took my lamp back to the pool and gave the crab a wide berth.|The water was still enough to catch the tower light too. One big light, one small.',
      '二つの灯|また灯りを手に潮だまりへ行きました。カニを驚かせないよう遠回りして。|静かな水面に星冠岬の灯も映りました。大きな灯と小さな灯です。'],
    route: ['market',
      '夏天的打算|入夏后，多接几艘商船，还是先安顿好烛莓街的居民？|定了方向，再挑两件最要紧的，我好另起一页账。',
      'Summer plans|This summer, shall we bring in more trade or look after the people of Wickberry Row first?|Pick a direction, then two priorities. I’ll start a fresh page.',
      '夏の方針|この夏は商いを広げますか。それともウィックベリー通りの暮らしを先に整えますか。|方針と、特に大事な二つを決めてください。帳面を改めます。'],
    springEnd: ['dock',
      '配好的钥匙|锁匠来过了。那串钥匙里，最小的一把是开信箱的。|新钥匙你收好。咱们入夏，还是留在春天再试几天？',
      'A new key|The locksmith came by. Turns out the smallest key was for the mailbox.|Keep the new one. On to summer, or shall we stay in spring a little longer?',
      '新しい鍵|鍵屋さんが来ました。一番小さいのは郵便受けの鍵でしたよ。|新しい鍵は預けます。夏に進みますか、もう少し春に残りますか。'],
    victory: ['ledger',
      '两枚红圈|两项都够了。我在今天的日期上画了两个红圈。|现在就能收账。想接着干，往后有亏空也算这季赢了。',
      'Two red circles|Both targets met. I circled today’s date twice in red.|We can close the books now. Even if we keep going and lose ground, this season is won.',
      '赤い二重丸|両方とも達成です。今日の日付に赤で二重丸をつけました。|ここで締めても、続けて数字が下がっても、今季の勝ちは確定です。'],
    grace: ['ledger',
      '页边的空白|两项还没凑齐，账页边上倒是还能挤下几行。|宽限到哪天已经写定了，再接新活也不能往后推。',
      'In the margin|We’re still short. I can fit a few more entries in the margin.|The grace period has a fixed end date. New jobs won’t move it.',
      '帳面の余白|まだ両方は揃いませんね。余白にあと数行は書けそうです。|猶予の期限は決まりました。仕事を増やしても延びません。'],
    defeat: ['ledger',
      '合账|到期了，两项没能一起达标。这季的账就记到这里。|工钱那栏我留着呢。下回开张，先把发薪日写上。',
      'Closing the books|Time’s up. We didn’t meet both targets together. That closes the season.|I kept the wages column. Next time, let’s put payday on the calendar first.',
      '締めの日|期限までに二つを同時に達成できませんでした。今季の帳簿はここまでです。|賃金の欄は残しました。次は先に給料日を書きましょう。'],
    endless: ['ferry',
      '加开的班次|船家问还能跑到哪天。我把末班的日子写在了票背面。|这一季算到第{cap}天，前面过的日子也算在内。',
      'Extra crossings|The ferryman asked how long he could run. I wrote the last date on his ticket.|This season runs through day {cap}, counting the days already played.',
      '増便|船頭さんに聞かれて、切符の裏に最終便の日付を書きました。|今季はすでに過ぎた日も含めて、第{cap}日までです。']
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
    '临时桥头|听说要搭便桥，玛蕾推着满车面包到了桥头。|她说反正得坐一天，顺道能帮咱们照看一头。|招呼排队|替老人提篮',
    'By the footbridge|Hearing about the temporary bridge, Marelle wheeled her bread cart over.|She’ll be there all day anyway. She offered to lend a hand.|Manage the queue|Carry baskets for elders',
    '仮橋のたもと|仮橋の話を聞いて、マレルがパンの荷車を橋のたもとに移しました。|一日ここにいるから手伝えるよ、って。|列を整える|お年寄りの籠を持つ');
  scene('queue','dock','sail','order',
    '等一等|栈桥限流后，赶船的人老踮着脚数前头还有几位。|伊沃摘下颈上的银哨，说可以听他的哨声走。|先放赶船的|分队吹哨',
    'Waiting in line|With the pier limit, passengers keep counting heads on tiptoe.|Ivo offered to signal with his silver whistle.|Call departures first|Signal by group',
    '順番待ち|桟橋の人数制限で、船客が背伸びして前の人数を数えています。|イーヴォが銀の笛で合図してくれるそうです。|出航順に通す|組ごとに呼ぶ');
  scene('main','dock','money','trust',
    '大路朝哪头|先修主路的消息一传开，车夫就来打听路能通到哪儿。|他回程总空着车，愿意捎点东西走。|接回程货单|送邻居的包裹',
    'The main road|Word that the main road comes first brought a carter asking where it leads.|His cart goes back empty. He could take a load.|Book return freight|Deliver local parcels',
    '表通り|大通りを先に直すと聞いて、荷車引きが道の行き先を尋ねに来ました。|帰りは空だから何か運べるそうです。|帰り荷を請ける|町の小包を届ける');
  scene('cash','ledger','money','trust',
    '零钱袋|手头紧，我把抽屉整个倒过来，滚出一枚刻着麦穗的铜筹。|玛蕾一眼就认出来了，凭它能在她店里换面包。|兑回零钱|给夜班送面包',
    'Small change|Cash is tight. I tipped the drawer out and a brass token stamped with wheat rolled free.|Marelle recognized it at once. It’s good for bread at her bakery.|Redeem for cash|Feed the night shift',
    '小銭入れ|手元が苦しくて引き出しをひっくり返したら、麦の穂を刻んだ銅札が一枚。|マレルが一目で気づきました。店でパンと交換できるそうです。|換金する|夜勤にパンを配る');
  scene('salt','warehouse','stock','money',
    '空货架|库里空出了地方，盐商想借一角晒晒受潮的盐包。|租钱照付，他说要是缺盐，也能直接留下两包。|收盐|收租',
    'Empty shelves|There’s room in storage. A trader wants a corner to dry his salt sacks.|He’ll pay rent in coin or leave two sacks behind.|Take salt|Collect rent',
    '空いた棚|倉に空きができて、塩問屋が湿った袋を干したいそうです。|場所代はお金でも塩二袋でもいいそうですよ。|塩をもらう|賃料を取る');
  scene('stone','breakwater','works','sail',
    '石缝|布兰特来报修，堤缝里那株草长得都能拴螃蟹了。|他带了石灰，问先补缝还是先刷一道白边给船家认路。|补堤缝|刷白边',
    'In the cracks|Brant says the weeds in the seawall could tether a crab.|He brought lime. Patch the cracks or paint a guide stripe for boats?|Patch cracks|Mark the channel',
    '石の隙間|堤防の隙間にカニがつなげるほど草が伸びたとブラントが来ました。|持参の石灰で穴を埋めるか、船の目印を引くか。|穴を埋める|白線を引く');
  scene('letters','clinic','trust','order',
    '门缝里的信|邻居不肯进门，倒把意见一张张塞进了门缝。|头一张说看病老有人插队，落款画了只瘸腿鸭。|上门听意见|给诊室发号牌',
    'Under the door|Neighbors won’t come in. They slip complaints under the door.|The first reports queue jumping at the clinic. Signed with a limping duck.|Visit neighbors|Issue queue tickets',
    '戸の隙間|町の人が中に入らず、戸の隙間に苦情の紙を差し込んでいきます。|一枚目は診療所の横入りの話。署名は足を引きずるアヒルの絵です。|話を聞きに行く|整理券を配る');
  scene('bell','patrol','order','works',
    '夜里的响声|最近夜里不太平。巡夜的追了三条街，才逮到那扇松窗。|布兰特拎着工具来了，窗扣和岗亭的门闩先修哪个？|修岗亭门闩|紧窗扣',
    'Night noises|Restless nights lately. The watch chased a clatter three blocks to a loose window.|Brant has his tools. Which latch comes first?|Secure the guard post|Fix the window',
    '夜の物音|物騒な晩が続きます。夜回りが音を追って三筋先で緩い窓を発見。|ブラントが道具を持って来ました。先に直すのは？|番小屋のかんぬき|窓の留め具');
  scene('tide','buoy','sail','stock',
    '搁浅的篮子|船不好进，倒有只空篮子一路漂到了浅滩上。|伊沃说绑根绳试试水流，卖鱼的想拿它装碎冰。|试水流|收碎冰',
    'A stranded basket|Boats struggle to get in, but a basket floated right onto the shoal.|Ivo wants to trace the current. The fishmonger needs an ice basket.|Trace currents|Gather ice',
    '流れ着いた籠|船は入りにくいのに、空の籠が一つ浅瀬まで流れてきました。|イーヴォは潮を調べたいし、魚屋は砕いた氷を入れたいそうです。|潮を調べる|氷を集める');
  scene('pay','ledger','trust','money',
    '发薪日|账上宽裕了，码头工人托我来问，能不能早半天领工钱。|午市散得早，他们想赶去买点便宜鱼。|午前发薪|合订鱼货省钱',
    'Payday|We have a cushion now. The crew sent me to ask about getting paid half a day early.|They want the cheap fish before the noon market closes.|Pay before noon|Arrange a bulk discount',
    '給料日|懐に余裕ができて、皆に半日早く給料をもらえないか聞いてくれと頼まれました。|昼市が引ける前に安い魚を買いたいんですって。|午前に払う|共同購入で節約');
  scene('crates','warehouse','money','works',
    '箱子垒到梁下|货多起来，最上头那只箱子擦掉了梁上一片灰。|布兰特打了个喷嚏，说趁早把那一排挪下来。|摆摊卖货|用空箱搭脚手架',
    'Up to the rafters|Goods are piling up. The top crate brushed dust off a beam.|Brant sneezed. He wants that row down today.|Sell at market|Build a work platform',
    '梁まで届く箱|荷が増えて、一番上の箱が梁のほこりを落としました。|ブラントがくしゃみをして、上の一列は早く下ろせって。|市で売る|空箱で足場を組む');
  scene('wheel','dock','stock','trust',
    '一趟多一袋|路面平整多了，独轮车过栈桥也不用人帮着扶。|车夫说每趟能多带一袋，想问咱们缺什么。|添粮入库|给诊所捎燕麦',
    'One more sack|The pier is smooth enough to wheel a barrow across alone.|The carter can fit one more sack per trip. What do we need?|Store grain|Take oats to the clinic',
    'もう一袋|桟橋が平らになって、手押し車も一人で通れます。|毎回もう一袋運べるけど何が要るか、って。|食糧を蓄える|診療所にオーツ麦を届ける');
  scene('soup','market','trust','stock',
    '码头鱼汤|邻居们肯来搭手了，有人送鱼，有人捧来一把百里香。|玛蕾连汤锅都带来了，问这顿吃鲜的还是留着过夜。|开锅分汤|腌鱼入库',
    'A shared pot|The neighbors are pitching in. One brought fish, another a handful of thyme.|Marelle even brought a pot. Eat now or save it?|Share soup|Salt the fish',
    '持ち寄り鍋|町の人が手伝いに来て、魚やタイムを持ち寄ってくれました。|マレルはスープ鍋まで。今食べますか、明日に取っておきますか。|汁を配る|塩漬けにする');
  scene('watch','patrol','order','sail',
    '空下来的半班|街面安稳，巡夜的这几晚都能早半班回来。|他说闲着也睡不着，想带个徒弟，或者去礁边守灯。|带新人巡街|守礁灯',
    'Half a shift|Quiet streets have brought the watchman back half a shift early lately.|He can’t sleep anyway. He could train a recruit or tend the reef light.|Train a recruit|Tend the light',
    '半番の余り|町が落ち着いて、夜回りが半番早く帰ってきます。|どうせ眠れないから、新人の世話か岩礁の灯り番をしたいそうです。|新人を教える|灯りを守る');
  scene('wake','merchant','money','stock',
    '船尾的浪|进港的船一艘挨一艘，后船的缆绳还搭在前船上。|两家船主索性合租一处泊位，肯拿船上的麻绳抵租。|收泊位费|收麻绳',
    'Close astern|Traffic is brisk. One ship’s line is still draped across the next.|The skippers will share a berth. They offer rope in lieu of rent.|Take berth fees|Take rope',
    '船の引き波|次々と船が入って、後ろの船の綱が前の船に掛かったままです。|船長二人で一か所借りて、代金は麻縄でも払えるそうです。|使用料を取る|麻縄を受け取る');
  scene('chalk','school','sail','trust',
    '粉笔海图|孩子们在地上画海图，把我家画在了海中央。|他们说伊沃教过认礁，今天想学点别的。|一起核对航线|办露天课堂',
    'Chalk charts|The children drew a chart on the ground. My house is in mid-ocean.|Ivo taught them to spot reefs. They want a new lesson.|Check routes together|Hold an open class',
    '白墨の海図|子供たちが地面に海図を描きました。私の家は海の真ん中です。|岩礁の見方はイーヴォに習ったから、今日はほかのことをって。|航路を確かめる|青空教室を開く');
  scene('rope','exchange','order','money',
    '绳结样本|外港来的水手打了十二种结，往柜台上一字排开。|他只留一顿饭的工夫，够教一拨人。|教巡队捆货|开班收学费',
    'Knots on display|A visiting sailor laid twelve different knots along the counter.|He’s here for one meal. Time to teach one group.|Train the watch|Offer a paid class',
    '結び目の見本|よその港の船乗りが、十二通りの結び目を台に並べました。|食事の間しかいないから、教えられるのは一組だけ。|見回り組に教える|有料講座を開く');
  scene('bucket','fire','works','order',
    '红漆桶|演练用的水桶排成一溜，偏有一个底下漏水。|布兰特说倒扣着还能当凳子，翻过来敲也挺响。|垫脚修棚|挂作警铃',
    'Red buckets|One bucket in the fire drill lineup leaks.|Brant says it makes a fine stool upside down. It rings nicely, too.|Reach the shed roof|Hang as an alarm',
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
    'Autumn echoes|Autumn fog hides Starcrown Point, but the bell at Bellwake Quay carries far.|Ivo borrowed a higher-pitched ship’s bell to signal shore.|Guide ferries|Set a distress signal',
    '霧の中の二つの鐘|星冠岬は秋霧の中でも、ベルウェイク埠頭の鐘は遠くまで響きます。|イーヴォが音の高い船鐘を借りて、岸と合図を決めたいそうです。|渡し船を導く|救難信号を決める');
  scene('coal','fuel','works','trust',
    '冬炉|炉子一生起来，布兰特就拎着冻硬的胶罐来了。|门外还站着几个搓手的搬运工，炉边只能挤下一拨。|化胶修船|请搬运工烤火',
    'Winter stove|As soon as I lit the stove, Brant arrived with a frozen pot of glue.|Porters are rubbing their hands outside. Only one group fits.|Thaw glue for repairs|Warm the porters',
    '冬のストーブ|火を入れた途端、ブラントが凍ったにかわの壺を持ってきました。|外では荷運びの人たちが手をこすっています。入れるのは一組だけ。|にかわを溶かして船を直す|荷運びの人を招く');
  scene('stamp','tax','money','order',
    '缺角的蜡印|航税收据上的火漆印里，潮灯总少了一道铜弧。|雕金匠认出是他的旧印模裂了，愿意赔偿。|领赔款|换新印模',
    'A wax seal|One brass arch is missing from the tide lantern on every tax seal.|The goldsmith recognized a crack in his old die. He’ll make good.|Accept payment|Replace the die',
    '封蝋の欠け|入港税の受領書の封蝋を見ると、潮灯の金具が片方欠けています。|金細工師が自分の古い印型のひびに気づき、弁償を申し出ました。|弁償金を受け取る|印型を替える');
  scene('oar','rescue','sail','works',
    '半截木桨|救生艇上换下半截旧桨，布兰特舍不得扔。|他说削薄些能当舵片，钉到墙上就是一排挂钩。|削舵片|装挂钩',
    'Half an oar|Brant saved a broken oar from the lifeboat.|He can shave it into a rudder blade or make a wall rack.|Carve a blade|Fit a rack',
    '折れた櫂|救命艇の折れた櫂をブラントが取っておきました。|薄く削れば舵板、壁に打てば道具掛けになるそうです。|舵板を削る|道具掛けを作る');
  scene('scale','grain','order','stock',
    '秤砣|粮商把秤砣落在了柜上，回来时多带了一杆秤。|他说这杆小的送咱们，称药称麦子都准。|设公秤|清点余粮',
    'A spare scale|The grain dealer forgot his weight here. He came back with a spare scale.|We can keep it. It weighs wheat and medicine equally well.|Set up public scales|Count grain reserves',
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
    'A ball of thread|The old apothecary at the clinic saved the cotton ties from medicine packets.|Which should she mend first, grain sacks or schoolbags?|Mend sacks|Mend schoolbags',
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
    'Empty baskets|Finn lit a lamp on the beach. The fishmongers saw a row of empty baskets in its glow.|“No fish to put in them today. Who else could use them?”|Store dry goods|Lend them to stallholders',
    '空の籠の使い道|浜でフィンが灯りをつけました。魚を取りに来た商人の前に、空の籠がずらり。|「今日は魚は入らないけど、ほかの物なら入るよ。誰か使うかい」|乾物をしまう|店じまいの人に貸す');
  scene('varnish','boatyard','money','works',
    '看船的好位置|船底刚过最后一根滚木，岸上看热闹的人就一齐往前挤。|布兰特喊我过去。“瞧那段高岸，空着多可惜。”|租给点心摊|铺块看船的平台',
    'A good view|As the hull cleared the last roller, everyone on the bank leaned forward at once.|Brant waved me over. “See that high bank? Shame to let it sit empty.”|Rent it to a pastry seller|Build a viewing deck',
    '船の見える場所|船底が最後のころを離れると、岸の見物人が一斉に身を乗り出しました。|ブラントが私を呼びました。「あの高台、空けておくのは惜しいな」|菓子屋に場所を貸す|見物台を組む');

  scene('claimTag','auction','order','stock',
    '空着的姓名栏|上回替货主多留了几天箱子，我一直在想怎么保管才好。|下回用旧木牌刻货印好查找，还是垫在箱底防潮？|刻认领牌|垫高货箱',
    'A blank name tag|Ever since we extended the claim period, I’ve been thinking about storage.|Next time, should we mark old tags for identification or use them to keep crates off the damp floor?|Mark claim tags|Raise the crate',
    '空白の名札|引取期限を延ばしたときから、木箱の保管方法を考えていました。|次は古い木札に荷印を刻みますか。箱の下に敷いて湿気を防ぎますか。|荷印を刻む|箱の底を上げる');
  scene('firstLoaf','nursery','trust','stock',
    '头炉面包|早班托儿所开门了，玛蕾问第一炉的面包怎么切。|切厚些给孩子们添早餐，切薄烤干就能多存几天。|添一份早餐|烤成面包干',
    'First loaves|The early nursery is open. Marelle asks how to slice the first loaves.|Thick slices for the children’s breakfast or thin ones baked dry to keep a few more days?|Serve seconds|Make rusks',
    '朝一番のパン|早朝の託児所が開き、マレルが焼きたてのパンをどう切ろうかと聞いています。|厚切りなら子供の朝食に、薄く切って焼けば日持ちします。|朝食を増やす|乾パンを作る');
  scene('towLine','tow','works','sail',
    '拖缆上的毛边|双船并拖过后，伊沃把磨起毛的那段缆绳摊给我看。|他说下次可以给桩头包皮革，也可以在绳上打结标出两船间距。|包好缆桩|标出船距',
    'A frayed towline|After the side-by-side tow, Ivo showed me where the line had frayed.|He suggests leather on the bollard or knots in the line to mark the gap between boats.|Wrap the bollard|Mark spacing',
    '曳き綱のほつれ|二隻で曳いたあと、イーヴォが擦れて毛羽立った綱を見せてくれました。|次は杭に革を巻くか、綱の結び目で船の間隔を示すかです。|杭に革を巻く|間隔を示す');
  scene('witnessBook','keys','order','sail',
    '第二个签名|库门钥匙要两人交接，见证人也得赶在开船前到场。|我把交接簿摊开了。空白那栏记印样，还是记船期？|核对印样|按船期排班',
    'Second signature|The keys take two people now. The witness has to arrive before departure too.|I’ve opened the register. Should the spare column hold sample seals or sailing times?|Check seals|Schedule by sailing',
    '二人目の署名|倉の鍵の引き継ぎが二人制になり、立会人も出航前に来る必要があります。|台帳を開きました。空欄に印影を残すか、出航時刻を書くか。|印影を照合する|出航に合わせる');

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
    const actions = recent.flatMap(row => row.actions || []).reverse();
    const last = actions.find(a => a.card === 'dock' && dock[a.dir] && a.type !== 'retire');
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
    'spring-close': 'springEnd springClose',
    'summer-close': 'summerClose',
    'autumn-close': 'autumnClose',
    'winter-close': 'winterClose',
    'lesson': 'tutorial1 tutorial2 tutorial3',
    'margin': 'grace',
    'week-quay': 'weekQuay endless',
    'week-bread': 'weekBread',
    'week-yard': 'weekYard',
    'week-light': 'weekLight',
    'boards': 'boards nails oar',
    'crossing': 'bridge queue',
    'cart': 'main wheel',
    'pay': 'cash pay stamp',
    'store': 'salt crates claimTag witnessBook',
    'reef': 'stone tide',
    'clinic': 'letters thread',
    'guard': 'bell watch lantern',
    'food': 'soup firstLoaf bud',
    'lines': 'wake rope towLine',
    'chart': 'chalk map',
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
    let key = id, visual = id;
    if (kind === 'weekly') {
      // confirm may already have advanced the calendar. Only settled days count.
      const start = season === 3 ? 3 : state.won?.day;
      const day = state.history?.at(-1)?.day;
      const week = (day - start) / 7;
      if (state.mode !== 'endless' || !Number.isInteger(start) || start < 1 || !Number.isInteger(week) || week < 1 || day > limits[season]) return null;
      key = weeks[week-1];
      visual = weeks[(week-1)%4];
    } else if (kind === 'seasonOpening') {
      key = visual = openings[season];
    } else if (kind === 'victory' || kind === 'defeat' || kind === 'springEnd') {
      visual = kind === 'springEnd' ? 'springClose' : closings[season];
      if (state.mode === 'endless' && state.phase === 'end') key = visual;
    } else if (kind === 'tutorial' && state.day > 0 && ['medium','hard'].includes(state.difficulty)) {
      key = state.difficulty + id.slice(-1);
    }
    const data = event?.data || pages[key];
    if (!data || !Array.isArray(data)) throw new RangeError('Unknown story: ' + kind);
    const [title,first,second,...labels] = data[locale].replace('{cap}',limits[season]).split('|');
    const speaker = (key === 'opening' ? ['我','Me','私'] : ['书记官莉瑟','Lise, harbor clerk','書記官リーゼ'])[locale-1];
    const choices = labels.map((label,i) => {
      const metric = i ? event.b : event.a;
      return {id: id + '-' + metric, label, reward: {[metric]: id==='oil' && !i ? 1 : 2}};
    });
    const lines = [first,second];
    if (key === 'victory' && (state.ruleset === 'standard' || state.day >= limits[season])) lines[1] = [
      '正好写到最后一页。您收好账簿，我去把门锁上。',
      'Just enough room on the last page. Take the ledger and I’ll lock up.',
      'ちょうど最後の頁です。帳簿をお願いします。私は戸締まりをしてきます。'
    ][locale-1];
    if (id === 'varnish' && fishingFirst(state.history || [])) lines[1] = [
      '鱼贩给芬恩留了个筐位。岸上还有块高地，正好安顿看船的人。',
      'The fishmonger saved Finn a spot for his basket. Could we use the high bank for the crowd?',
      '魚屋がフィンの籠の場所を空けました。見物人にはあの高台がよさそうです。'
    ][locale-1];
    return {id:kind === 'tutorial' ? id : key,title,speaker,lines,art:data[0],storyArt:artById.get(visual),choices};
  }
  return {page};
});
