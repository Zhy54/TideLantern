/* 潮灯港 V1.3 Beta 1 | Standalone event catalogue */
(function (root, build) {
  const library = build();
  if (typeof module === 'object' && module.exports) module.exports = library;
  else root.HarborLibrary = library;
})(globalThis, function () {
'use strict';

const extra = [];
const translations = new Map();
function copy(name, lore, ...titles) { return {name, lore, titles}; }
function translate(id, en, ja) { translations.set(id, {en, ja}); }
// A commission keeps the setting in which it was accepted. Unlocks at
// settlement or resupply apply from the next deal, even if Works later falls.
function text(id, lang, state, placed) {
  if (state?.ruleset==='harbor' && state.stage?.flags.works && upgrades[id]?.[lang]) {
    const day=placed??state.slots?.find(p=>p?.id===id)?.placed??state.day;
    const unlocked=state.stage.changes?.find(c=>c.added.includes('works'));
    if ((state.season!==3 || day>3) && (!unlocked || day>unlocked.day)) return upgrades[id][lang];
  }
  if (lang !== 'en' && lang !== 'ja') return null;
  const pair = translations.get(id);
  return pair ? pair[lang] : null;
}

translate('tower',
  copy('Stone Ferry','Stone for Starcrown Point sits on the quay. Ivo’s ferry still has passengers to carry.','Load up with stone','Build a hoist','Keep passenger runs','Split the runs'),
  copy('灯台の石材','星冠岬の灯台用に石材が岸に積んである。イーヴォの渡し船には客も乗せなければならない。','石を満載する','吊り台を組む','旅客便を続ける','客と石で便を分ける'));
translate('pilot',
  copy('Pilots on Duty','The tide lantern by Starcrown Point reef is glowing. Who will stand watch?','Send more pilots','Rotate pilots','Keep shifts','Cover fog runs'),
  copy('水先人の当番','星冠岬の暗礁で潮灯が光り始めた。誰が見張りに立つ？','水先人を増やす','交代で案内する','当番はそのまま','霧の日も案内する'));
translate('warehouse',
  copy('Packed Storehouse','Salt sacks and crates spill out under the awning.','Open a warehouse','Expand by section','Put off repairs','Clear it at night'),
  copy('満杯の倉庫','塩袋と木箱が軒下まであふれた。','倉庫を新設する','区画ごとに広げる','改修を見送る','夜に片づける'));
translate('merchant',
  copy('Night Arrival','A merchant ship is due tonight. The captain asks for supplies and a berth.','Book a night berth','Take a small load','Decline bulk cargo','Stagger arrivals'),
  copy('夜着の商船','帰港する商船から、物資と係留場所を確保してほしいと頼まれた。','夜の岸壁を空ける','少量だけ受ける','大口は断る','帰港をずらす'));
translate('rescue',
  copy('Mast Down','A boat lost its mast just beyond the light.','Send all hands','Launch a lifeboat','Relay updates only','Enlist shore crews'),
  copy('嵐の救助','灯りの届かない沖で小舟の帆柱が折れた。','総出で救助する','救命艇を出す','航行情報だけ送る','岸と船で連携する'));
translate('market',
  copy('First Catch','Finn brought the first catch. The market still needs clean water and stalls.','Add stalls','Rotate vendors','Keep the old market','Scrub the basin'),
  copy('魚市の朝','フィンが朝一番の魚を届けた。市にはまだきれいな水と売り場が要る。','露店を増やす','交代で店を出す','今の市場を使う','共同水槽を洗う'));
translate('breakwater',
  copy('Leaking Seawall','The tide seeps through a hairline crack in the stone.','Seal the crack','Brace the inside','Mark and watch','Patch in stages'),
  copy('防波堤のひび','石積みの細いひびから潮がしみ込む。','ひびを塞ぐ','内側を補強する','印を付けて見守る','区間ごとに直す'));
translate('patrol',
  copy('Night Rounds','Few guards reach the far pier after dark.','Add patrols','Split into two legs','Keep the route','Ask locals to help'),
  copy('夜回りの道順','夜は奥の桟橋まで見回る人が足りない。','巡回を増やす','二つに分けて回る','今の道順を守る','住民に頼む'));
translate('grain',
  copy('Grain for Timber','A merchant offers grain in exchange for ship planks.','Trade for grain','Pay in labor','Pass on the deal','Resupply both ways'),
  copy('穀物船の取引','穀物商が、船板と引き換えに穀物を渡したいという。','船板と穀物を交換する','荷役で代金を払う','取引を断る','互いに補給する'));
translate('clinic',
  copy('Lamplit Clinic','After the storm, the clinic on Wickberry Row is nearly out of medicine.','Open at night','Seek volunteers','Emergencies only','Free mobile clinic'),
  copy('灯下の診療所','嵐のあと、ウィックベリー通りの診療所は薬が底をつきかけている。','夜も診る','手伝いを募る','救急だけ受ける','無料で巡回する'));
translate('buoy',
  copy('Buoy Adrift','The tide swept a buoy off the old channel.','Reset the buoy','Rig a spare light','Warn from shore','Mark both lanes'),
  copy('流された浮標','潮が古い航路の浮標を押し流した。','元に戻す','仮の灯りを置く','岸から知らせる','二航路に印を置く'));
translate('dock',
  copy('Damp Pier','Brant tapped the planks at Bellwake Quay. Several sounded hollow.','Replace planks','Rig a footbridge','Limit traffic','Fix main path first'),
  copy('湿った桟橋','ブラントがベルウェイク埠頭の古い板を叩くと、何枚かはうつろな音がした。','板を張り替える','仮橋を架ける','通行を制限する','本道から直す'));
translate('school',
  copy('Tide Lessons','Fishers’ children want to learn to read charts and tides.','Start classes','Rotate captains','Give out atlases','Teach on board'),
  copy('潮の教室','漁師の子たちが海図と潮の読み方を習いたがっている。','教室を開く','船長が交代で教える','図帳を配る','船上で教える'));
translate('tax',
  copy('Harbor Dues','Traders and fishers disagree over a temporary toll.','Post a flat rate','Cut return fees','Collect later','Set tiered rates'),
  copy('臨時の入港税','商人と漁師で臨時の入港税に賛否が分かれた。','定額を公示する','帰港時は軽減する','徴収を延ばす','段階制にする'));
translate('coldstore',
  copy('Thawing Icehouse','Worn seals put the catch at risk of spoiling.','Fix the seals','Set aside a bay','Sell the catch now','Share nearby space'),
  copy('氷室の隙間','戸の目張りが剥がれ、魚が傷みそうだ。','氷室を直す','予備の場所を取る','先に売り切る','隣の倉庫を借りる'));
translate('fire',
  copy('Fire Drill','Warehouse hands ask to practice fighting fires.','Drill all day','Train in teams','Hand out rules','Run night checks'),
  copy('消火訓練','倉庫で働く人たちが、消火の訓練をしたいという。','終日訓練する','班ごとに練習する','心得を配る','夜に見回る'));
translate('fuel',
  copy('Winter Coal','Fuel and frost protection need storing before winter.','Buy early','Send as needed','Use old stocks','Ration supplies'),
  copy('冬の石炭','冬が来る前に燃料と凍結対策の品を倉に入れたい。','早めに買う','必要な分を回す','備蓄でしのぐ','割り当てて配る'));
translate('ferry',
  copy('Last Ferry','Travelers hurry to Bellwake Quay for Ivo’s last ferry before the fog.','Add a crossing','Stagger trips','Keep the schedule','Rescues first'),
  copy('最終の渡し船','霧が出る前にイーヴォの最終便に乗ろうと、旅人がベルウェイク埠頭へ急ぐ。','一便増やす','時刻をずらす','時刻表を守る','救助を優先する'));
translate('exchange',
  copy('Offshore Trade','A fleet from afar needs fresh rope and spare parts.','Trade in bulk','Make a small deal','Keep the goods','File customs jointly'),
  copy('沖での取引','遠くから来た船団が新しい綱と予備の部品を探している。','まとめて交換する','少しだけ応じる','品を手元に残す','共同で申告する'));
translate('ledger',
  copy('Missing Entry','Lise found an unrecorded receipt. The deal must wait until the books balance.','Check every sale','Post the list','Keep the books as is','Match receipts'),
  copy('帳簿の記入漏れ','リーゼが受領書一枚の記入漏れに気づいた。帳簿を照合するまで取引は保留だ。','一件ずつ調べる','明細を公開する','帳簿に手を加えない','受領書と照合する'));

function event(id, name, tag, lore, variants, en, ja, conditions = {}) {
  extra.push({id, name, tag, lore, variants, ...conditions});
  translate(id, en, ja);
}
function v(title, delay, duration, cost, effect, note) {
  return {title, delay, duration, cost, effect, note};
}

event('bells','两口钟','rescue','鱼市一敲开拍钟，雾里的船也跟着起锚。',[
  v('另铸低音钟',2,3,{money:3,stock:1},{works:2,sail:3,order:1},'低音传到外湾，船家听得出哪声催船。'),
  v('拍卖改摇旗',0,2,{stock:1},{sail:2,order:2,money:-1},'船家听得清起锚的钟声。棚后看不见旗，买家少了。'),
  v('雾中停拍',0,2,{},{sail:2,trust:1,money:-2},'留钟给船报信，鱼市退还摊费。'),
  v('错时开拍',1,3,{money:1},{money:2,order:2,sail:-1},'鱼能卖个精光，早船却得等最后一声钟响才走。')],
  copy('Twin Bells','Boats in the fog weigh anchor at the fish auction bell.','Cast a deeper bell','Use auction flags','Halt fog auctions','Stagger the bells'),
  copy('二つの鐘','魚の競りの鐘で、霧の中の船まで錨を上げた。','低い音の鐘を鋳る','競りは旗で合図','霧の日は競り休み','鐘の時刻をずらす'));

event('well','井边长队','service','水手把桶排到巷口，玛蕾还没打到和面的水。',[
  v('铺水管到船边',2,3,{money:3,stock:2},{works:3,sail:2,trust:1},'船家在岸边就能接水，不用再到巷子里排队。'),
  v('清早留给居民',0,2,{},{trust:3,order:1,sail:-1},'玛蕾赶得上烤头炉面包，早船得晚些走。'),
  v('按桶收钱',0,3,{},{money:2,order:1,trust:-2},'队伍短了，面包也涨了价。'),
  v('雇车送水',0,2,{money:2},{sail:2,trust:2,stock:-1},'船上和铺子里都不误事，水桶却一直腾不出来。')],
  copy('Well Queue','Sailors line the alley with pails. Marelle still needs water for her bread.','Run a water pipe','Locals at dawn','Charge per pail','Hire water carts'),
  copy('井戸の列','船乗りの桶が路地を埋め、パン屋のマレルはまだ水をくめない。','船着き場まで水を引く','朝は住民優先','桶ごとに代金を取る','水売りを雇う'),{route:'service'});

event('swing','桥下等潮','works','运菜车刚上转桥，桥下的高桅船就吹响了哨子。',[
  v('换快转齿轮',2,3,{money:3,stock:2},{works:3,sail:3,order:1},'桥转得快，船车都赶得上早市。'),
  v('按刻开桥',1,3,{money:1},{order:2,sail:2,trust:1},'车夫照钟点赶路，不再和船抢道。'),
  v('早市不开桥',0,2,{},{stock:2,trust:1,sail:-2},'鲜菜及时入库，高桅船等下一潮。'),
  v('收钱让船先过',0,2,{},{money:3,sail:1,trust:-2},'船主掏钱就能先过，菜车只好绕远。')],
  copy('Swing Bridge','A tall ship whistles as a produce cart rolls onto the bridge.','Fit faster gears','Time openings','Keep market access','Sell priority passage'),
  copy('旋回橋','野菜の荷車が橋に乗った途端、帆柱の高い船が笛を鳴らした。','歯車を替える','定時に開ける','朝市の間は閉める','有料で船を優先'),{min:{sail:16},enter:'two'});

event('dye','染坊相中河口','trade','蓝布商想租下河口。洗衣妇指了指下游的白床单。',[
  v('整岸出租',0,3,{},{money:3,works:1,trust:-2},'商人铺了石岸，居民只好去上游洗衣。'),
  v('合建沉淀池',2,3,{money:3,stock:1},{works:3,money:2,trust:2},'染水留在池里，白床单仍在河边晒。'),
  v('留作公用洗场',0,2,{money:1},{trust:3,order:1,money:-1},'居民轮流用洗台，清沟钱由港里出。'),
  v('只租晒布架',1,2,{stock:2},{money:2,works:1,trust:1},'布在别处染好，带来这里只借海风。')],
  copy('Indigo Offer','A dyer wants to lease the river mouth. A laundress points to white sheets downstream.','Lease the bank','Build settling tanks','Keep the wash area','Rent drying racks'),
  copy('藍染めの誘い','染物屋が河口を借りたいという。洗濯中の女が下流の白いシーツを指した。','岸を丸ごと貸す','沈殿池を共に造る','洗い場を残す','干し台だけ貸す'),{route:'trade',once:true,enter:'single'});

event('rats','破袋的谷子','storage','猫追到粮堆底下，守仓人这才看见一串漏下来的谷粒。',[
  v('垫高粮架',1,3,{stock:2,money:1},{works:2,stock:3,order:1},'粮袋离地，架底的鼠道也看得清了。'),
  v('雇人守夜',0,2,{},{stock:2,order:2,money:-1},'夜班逐堆查漏，工钱按夜结。'),
  v('破袋折卖',0,2,{},{money:2,trust:1,stock:-2},'街坊们买得实惠，仓里能留的粮就少些。'),
  v('借空船存粮',0,3,{money:1},{stock:3,trust:1,sail:-1},'粮袋保住了，借来的船不能接活。')],
  copy('Grain Trail','A cat dives under the sacks. The keeper spots a trail of grain.','Raise the racks','Pay night guards','Sell loose grain','Store on boats'),
  copy('こぼれた穀物','猫が袋の下に潜り、倉番は点々と落ちた穀物に気づいた。','棚を高くする','夜番を雇う','ばらで安く売る','空き船に積む'));

event('twins','同名两条船','order','两位船长都说自己开的是白鸥号，提货人只带了一张单。',[
  v('给船头钉号牌',1,3,{money:2,stock:1},{order:3,sail:2,works:1},'验号就能放行，岸上也挂起了对照牌。'),
  v('请老水手认船',0,2,{money:2},{trust:2,order:2,sail:1},'有老水手指路，提货人找对了船。'),
  v('扣货等回信',0,2,{},{stock:1,order:2,sail:-2},'货留在库里，船得等货主回话。'),
  v('收押金先放船',0,2,{},{money:1,sail:3,order:-1},'只收一笔保管费，错领的货要追到外港。')],
  copy('Two White Gulls','Both captains say their ship is the White Gull. The agent has one claim slip.','Number the bows','Ask the old sailor','Hold the cargo','Take a deposit'),
  copy('二隻の白鴎丸','二人の船長がどちらも「うちの船は白鴎丸だ」と言う。荷受人の伝票は一枚きりだ。','船首に番号を打つ','古参に見分けてもらう','返事まで荷を留める','保証金で出港を許す'));

event('mirror','窗上假灯','rescue','西楼新装的玻璃映着灯塔，夜船朝着石滩拐了弯。',[
  v('加装百叶窗',1,3,{money:2,stock:1},{works:2,sail:3,trust:1},'叶片挡住横光，楼里仍能开窗。'),
  v('夜里挂帆布',0,2,{stock:1},{sail:2,order:1,trust:-1},'石滩不再晃眼，楼里却闷得谁也睡不着。'),
  v('封西湾夜航',0,2,{},{order:3,trust:1,sail:-2},'巡夜人守住湾口，晚船得等到天亮。'),
  v('派艇举红灯',0,3,{money:1},{sail:3,order:2,stock:-1},'小艇守在滩前，每晚添一壶灯油。')],
  copy('False Beacon','The new windows in the west tower reflect the beacon. A night boat turns toward the rocks.','Fit shutters','Hang canvas','Close bay at night','Send a lantern boat'),
  copy('窓のにせ灯台','西棟の新しい窓に灯台の光が映り、夜船が岩場へ舵を切った。','よろい戸を付ける','夜は帆布で覆う','西湾の夜航を止める','赤灯の舟を出す'),{once:true,enter:'two'});

event('steps','没水的石阶','works','涨潮淹了末三级台阶，搬运工正踩着倒扣的鱼筐上岸。',[
  v('铺浮动踏板',2,3,{stock:3,money:1},{works:3,sail:2,trust:2},'踏板随潮升降，搬运工一步跨上岸。'),
  v('钉扶手刻水线',1,2,{stock:1},{works:2,order:2,trust:1},'手有了抓处，也看得出水下还有几级。'),
  v('等退潮再卸',0,2,{},{order:2,trust:1,sail:-1},'不用再踩鱼筐，船却得多靠半晌。'),
  v('雇人下水接货',0,2,{},{sail:2,trust:2,money:-2},'搬运工涉水接货，工钱由港里付。')],
  copy('Sunken Steps','The tide covers three steps. Porters climb ashore on upturned baskets.','Lay floating steps','Fit marked rails','Wait for low tide','Hire wading crews'),
  copy('沈む石段','満潮で下三段が沈み、荷担ぎが伏せた魚籠を踏んで上がる。','浮き板を渡す','目盛り付きの手すり','干潮まで待つ','荷受け人を雇う'),{max:{works:18}});

event('supper','迟到的晚饭','service','夜班卸完最后一箱，街上只剩酒馆厨师在刷锅。',[
  v('包下夜宵',0,3,{money:2},{trust:3,sail:2,stock:-1},'夜班吃饱了接着卸船，大麦从港仓出。'),
  v('砌公用灶',2,3,{stock:2},{works:2,trust:3,order:1},'各班轮流用灶，不用再挨着货堆生火。'),
  v('饭前收工',0,2,{},{trust:2,order:1,sail:-2},'人人赶上热汤，晚船要等明早。'),
  v('出租夜市摊位',1,3,{money:1},{money:2,trust:2,order:-1},'客人闻着饭香赶来，摊桌却占着卸货的路。')],
  copy('Late Supper','By the last crate, the tavern cook is already scrubbing the pot.','Buy crew suppers','Build shared stoves','Stop before dinner','Lease night stalls'),
  copy('遅い夕飯','最後の箱を降ろす頃、酒場の料理人はもう鍋を洗っている。','夜食をおごる','共同かまどを築く','夕飯前に切り上げる','夜店に場所を貸す'),{route:'service'});

event('barrels','回不来的桶','storage','装油的空桶成了居民的花盆，油商明早就要来灌油。',[
  v('买回旧桶',0,2,{money:3},{stock:3,sail:2,trust:1},'花有了新盆，空桶赶得上装船。'),
  v('凭牌换桶',1,3,{stock:1},{stock:2,order:2,trust:-1},'一牌换一桶，丢牌的人白跑一趟。'),
  v('改买整桶油',0,3,{},{stock:3,sail:1,money:-2},'连桶买省去等候，每批都多付桶钱。'),
  v('开桶匠铺',2,3,{money:2,stock:2},{works:2,stock:2,money:2},'铺里做够自用的桶，余下的卖给邻港。')],
  copy('Missing Barrels','Neighbors planted flowers in the barrels. The oil dealer comes at dawn.','Buy barrels back','Issue barrel tokens','Buy oil in casks','Open a cooperage'),
  copy('帰らぬ樽','空き樽は近所の植木鉢に。明朝には油商が注ぎに来る。','樽を買い戻す','札で樽を交換','樽ごと油を買う','樽屋を開く'));

event('sample','香料试市','trade','香料商打开一匣胡椒，问能不能拿头一批货抵铺租。',[
  v('收货抵租',0,3,{},{stock:3,trust:1,money:-1},'仓里多了胡椒，铺面养护却少了租钱。'),
  v('合开试吃摊',1,2,{money:2},{money:3,trust:2,stock:-1},'胡椒汤招来买主，试吃用去不少存粮。'),
  v('只收现租',0,2,{},{money:2,order:1,trust:-1},'租账清楚，小本商人凑不齐钱。'),
  v('搭棚做批发',2,3,{stock:3,money:1},{money:3,works:2,sail:1},'棚下能整批成交，货船卸完就走。')],
  copy('Pepper Rent','A spice trader opens a box of pepper. Could the first shipment cover the rent?','Take pepper','Offer tastings','Cash rent only','Build wholesale sheds'),
  copy('胡椒で店賃','香辛料商が胡椒の小箱を開いた。「最初の荷で店賃を払えないかね」','品で受け取る','試食屋台を出す','現金だけ受ける','卸売の小屋を建てる'),{route:'trade'});

event('scale','秤下的铜片','order','卖虾的姑娘扫出一片铜，公秤的指针忽然回到了零。',[
  v('重砌秤台封底',1,3,{money:2,stock:2},{works:2,order:3,trust:2},'秤座封死，买卖双方都看得见指针。'),
  v('摊主轮流监秤',0,2,{},{order:2,trust:2,money:-1},'看秤的摊主少做半天生意，减一半摊费。'),
  v('封秤查旧账',0,2,{},{order:3,trust:1,sail:-2},'旧单能追查，等过秤的货堵在船头。'),
  v('增设收费复秤',1,3,{money:2},{money:2,order:2,trust:-1},'有专人复秤，小贩却嫌麻烦，一筐虾要称两回。')],
  copy('Rigged Scales','A shrimp seller sweeps out a copper shim. The needle slips back to zero.','Seal the base','Rotate witnesses','Stop and audit','Charge to reweigh'),
  copy('秤の下の銅片','エビ売りの娘が銅片を掃き出すと、共同秤の針がゼロに戻った。','台座を密閉する','店主が交代で立会う','秤を止めて調べる','有料で量り直す'),{once:true,enter:'single'});

event('gutter','咕噜响的暗沟','works','杂货铺门前冒起一串泡，沟口吐出半张旧渔网。',[
  v('揭板清淤',0,3,{money:2},{works:3,trust:2,sail:-1},'铺前水退了，卸货车得绕开沟槽。'),
  v('装提篮滤网',2,3,{stock:2},{works:3,order:2,stock:1},'提篮捞得出杂物，也收回不少麻绳。'),
  v('封沟架泵',0,2,{},{trust:2,sail:1,money:-2},'路面能走车了，水泵按天收租。'),
  v('请铺主轮捞',0,2,{stock:1},{works:1,order:2,trust:-1},'钩子挂在门边，当值的铺主得晚些开门。')],
  copy('Bubbling Drain','Bubbles rise by the grocer’s door. Half a net pops out of the drain.','Dig out silt','Fit basket traps','Rent a pump','Rotate shop crews'),
  copy('泡立つ側溝','雑貨屋の前で泡が立ち、排水口から古い網が半分飛び出した。','蓋を開けてさらう','ごみ受けを付ける','ポンプを借りる','店主が交代ですくう'),{max:{works:22}});

event('flags','褪色的旗','rescue','旗手举起两面晒白的旗。海上看去，进港和停船一个样。',[
  v('换成条纹旗',1,3,{stock:2},{sail:3,order:2,trust:1},'远处也分得清横条和竖条。'),
  v('配哨报数',0,2,{money:1},{sail:2,order:2,trust:-1},'船家听得懂，岸边的孩子却被吵醒。'),
  v('逐船喊话',0,2,{},{order:2,trust:1,sail:-2},'隔远了听不清，等着听号令的船一直排到湾外。'),
  v('架双臂信号杆',2,3,{money:3,stock:2},{works:3,sail:3,order:2},'两臂高低错开，不辨颜色也能进港。')],
  copy('Faded Flags','The sun has bleached both flags. From a ship, “enter” and “stop” look the same.','Sew striped flags','Add whistle codes','Hail boats in turn','Build a semaphore'),
  copy('色あせた旗','旗手の両手に白く焼けた旗。沖からは入港も停止も同じに見える。','縞の旗に替える','笛の数で伝える','一隻ずつ呼ぶ','腕木信号機を建てる'));

event('awning','酒馆的长凳','order','酒客把长凳挪到街上，抬担架的人卡在拐角，转不过身。',[
  v('划出救急道',0,3,{stock:1},{order:3,trust:2,money:-1},'担架过得去，酒馆少摆几桌，租金也跟着降。'),
  v('改用折凳',1,2,{money:2},{order:2,money:2,trust:1},'听见呼声就收凳，平时仍能坐满客。'),
  v('撤掉街边座位',0,2,{},{order:3,sail:1,trust:-2},'接船的路宽了，等船的老人没处歇脚。'),
  v('打通后巷',2,3,{money:2,stock:2},{works:3,trust:2,order:2},'后巷直通诊室，担架再不用挤过酒桌。')],
  copy('Tight Corner','Tavern guests moved a bench outside. A stretcher is stuck at the turn.','Mark a rescue lane','Buy folding stools','Remove street seats','Open a back lane'),
  copy('酒場の長椅子','酒場の客が長椅子を外に出したら、角で担架がつかえた。','救急路を引く','折り畳み椅子に替える','外席をなくす','裏路地を通す'),{route:'service'});

event('mail','邮船争泊','trade','邮船带来每周靠港的合同，指名要用菜船的头号泊位。',[
  v('签下独用约',0,3,{},{money:3,sail:2,stock:-2},'邮船准点付租，送菜的船转去邻港。'),
  v('分晨晚两班',1,3,{money:2},{stock:2,sail:2,order:2},'天亮卸菜，日落收信，中间留足清场时间。'),
  v('菜船照旧靠',0,2,{},{stock:3,trust:1,money:-1},'菜价稳了，零散的信还得另雇船送。'),
  v('添设浮邮台',2,3,{money:3,stock:3},{works:3,money:2,trust:2},'邮袋在水上交接，居民和菜贩都等到了信。')],
  copy('Mail Contract','A weekly mail boat wants berth one, where the produce boats dock.','Sign exclusive use','Split dawn and dusk','Keep produce boats','Float a mail dock'),
  copy('郵便船の契約','週一便の郵便船が、野菜船の使う一番岸壁を指定してきた。','専用契約を結ぶ','朝夕で分ける','野菜船を残す','浮き郵便桟橋を造る'),{min:{works:16},route:'trade',once:true,enter:'single'});

// New dialogue for the existing boatyard contract. Keep direction order and economics.
event('boatyard','修船棚的两根缆','works','布兰特把绞索放到滚木上。商船递来一根粗缆，芬恩的小艇也抛来一根，绳头还挂着鱼鳞。',[
  v('商船先上架',0,3,{},{sail:2,works:1,trust:-2},'货船腾出了航道。鱼市那头，几家摊主正找芬恩要鱼。'),
  v('随潮换船',1,2,{money:2},{trust:1,sail:1,works:1},'雇人守着水线交班，商船一浮起，渔艇就能进棚。'),
  v('渔艇先上架',0,2,{money:1},{trust:2,order:1,sail:-1},'请人清出小艇的进路。鱼贩不再堵门，商船还得在湾里等。'),
  v('加铺一条滑道',2,3,{stock:2},{works:2,sail:1,trust:1},'领木料在右边再铺一道滑道，往后两根缆绳各走各的。')],
  copy('Two Lines, One Winch','Two lines reach Brant’s winch. One is a trader’s hawser. Finn’s glitters with fish scales.','Haul the trader first','Switch at the tide','Haul the skiff first','Lay a parallel slip'),
  copy('巻き上げ機に二本の綱','ブラントがころの上に引き綱を置いた。商船から太い綱が届き、フィンの小舟からも鱗のついた綱が飛んできた。','商船から引き上げる','潮に合わせて交代','漁船から引き上げる','横にもう一本の船台を設ける'));

event("auction","迟来的货主","trade","莉瑟刚要落槌，门外有人举着半张提单。",[
  v("延长认领期",0,3,{},{trust:3,order:1,stock:-1},"货主还有机会来认领，箱子却得继续占着货位。"),
  v("凭印拆箱",1,2,{money:1},{order:3,stock:1,trust:1},"验过封印再开箱取样，认领人说得出货上的花纹。"),
  v("照常拍卖",0,2,{},{money:3,stock:1,trust:-2},"整批卖出腾了位，失主只能追着买家跑。"),
  v("寄卖留款",1,3,{money:2},{money:1,order:2,stock:2},"先卖易坏货，留好回执，只收寄卖费。")],
  copy("Unclaimed Crates","Lise raises the gavel. Someone outside holds up half a bill of lading.","Extend claims","Check seal, then open","Sell as listed","Hold sale proceeds"),
  copy("引き取り手のない箱","リーゼが木槌を上げたとき、戸口で誰かが半分に裂けた船荷証券を掲げた。","期限を延ばす","封印を確かめて開ける","競りを続ける","売上を預かる"));

event("credit","空手来的买主","trade","外岛来的客商要先带走麻布，等卖了鱼再付钱。",[
  v("赊出整批",1,3,{},{money:3,trust:2,stock:-2},"鱼款陆续到账，货架先空了一排。"),
  v("请同行作保",1,2,{money:1},{money:2,order:2,trust:1},"担保人签下名字，布商才肯放货。"),
  v("只认现钱",0,2,{},{stock:2,order:1,trust:-1},"麻布留在库里，岛上裁缝空等。"),
  v("收鱼抵一半",0,2,{stock:1},{stock:2,money:1,sail:-1},"带回鲜鱼，船得多停一轮过秤。")],
  copy("On Credit","An island trader wants linen now and will pay after selling his fish.","Offer full credit","Seek a guarantor","Cash only","Take half in fish"),
  copy("掛け買いの客","島の商人が魚を売るまで麻布の代金を待ってくれと言う。","全量を掛け売り","同業者に保証を頼む","現金に限る","半分は魚で受け取る"));

event("resin","最后一锅松脂","storage","油罐口在漏，布兰特也提着空桶来领捻缝料。",[
  v("先封油罐",0,2,{},{stock:3,order:1,sail:-1},"油不再滴到过道，等料的船没能出坞。"),
  v("留给船坞",0,3,{},{sail:2,works:2,stock:-1},"船板的缝隙堵严了，漏罐里的油还得另找罐子装。"),
  v("买蜡代封",1,2,{money:2},{stock:2,sail:2,trust:1},"罐口用蜡，松脂全送去船坞。"),
  v("搭炉熬新脂",2,3,{stock:2},{works:3,stock:2,money:1},"第二炉够两处用，余料还有人买。")],
  copy("Pitch Pot","Oil jars leak. Brant brings an empty pail for caulking pitch.","Seal the jars","Save for the yard","Buy sealing wax","Build a pitch kiln"),
  copy("最後の松やに","油壺が漏れる。ブラントも隙間を埋める松やにを取りに来た。","油壺を封じる","造船所に回す","代わりに蝋を買う","やに窯を築く"));

event("hay","冒热气的草垛","storage","马夫伸手摸了摸草垛，掌心又湿又烫。",[
  v("摊满卸货坪",0,2,{},{stock:3,order:2,sail:-2},"草摊薄后凉了下来，货车挤不进来。"),
  v("借屋顶晾晒",1,3,{money:2},{stock:2,order:2,trust:1},"各家收了晒草钱，地面仍留给车马。"),
  v("弃掉热草芯",0,2,{},{order:3,trust:1,stock:-2},"热草移到空地，马厩少了几顿口粮。"),
  v("架通风草棚",2,3,{stock:3},{works:3,stock:3,order:1},"风从架底穿过，马夫不再半夜翻草。")],
  copy("Hot Hay","The groom reaches into the haystack. His palm comes out hot and damp.","Dry on the quay","Rent roof space","Discard the core","Build an airy shed"),
  copy("熱を持つ干し草","馬丁が干し草に手を入れると、手のひらが熱く湿った。","荷場で広げる","屋根を借りる","熱い芯を捨てる","風通しのよい棚を組む"));

event("kiln","顶风的砖窑","works","风一转，烛莓街刚出炉的白面包上落满了灰。",[
  v("趁夜烧砖",0,2,{},{works:3,money:1,trust:-2},"白天能卖面包，夜里却没人敢开窗。"),
  v("加高烟囱",2,3,{stock:2,money:1},{works:3,trust:2,order:1},"烟越过屋顶，窑边也留出了防火道。"),
  v("停窑等风",0,2,{},{trust:3,stock:1,works:-1},"省下柴火，补墙的砖晚到。"),
  v("收购旧砖",1,2,{money:2},{works:2,trust:1,stock:2},"拆房的旧砖挑过再用，街上少了烟。")],
  copy("Kiln Smoke","The wind turns. Ash settles on fresh bread in Wickberry Row.","Fire by night","Raise the stack","Wait for a wind shift","Buy used bricks"),
  copy("窯の煙","風向きが変わり、ウィックベリー通りの焼きたてパンに灰が降った。","夜に焼く","煙突を高くする","風向きが変わるまで休む","古い煉瓦を買う"));

event("mooring","一桩三缆","works","三根缆绳绷向三边，系船桩底下的石头动了。",[
  v("拔桩重埋",1,3,{stock:2},{works:3,order:2,sail:-1},"桩脚坐稳了，靠泊还得绕开新填的土。"),
  v("分缆上邻桩",0,2,{money:1},{sail:2,order:2,trust:-1},"船能留下，邻船却得让出半边。"),
  v("只留一条缆",0,2,{},{order:2,works:1,sail:-2},"石头稳住，两船移去外湾。"),
  v("铸联排铁环",2,3,{money:3},{works:2,sail:3,order:2},"几只铁环分担拉力，三船不再挤一桩。")],
  copy("Three Lines","Three lines pull in different directions. A stone shifts under the bollard.","Reset the post","Share nearby posts","Keep one line","Cast linked rings"),
  copy("杭一本に綱三本","三方に綱が張り、係船柱の根石が動いた。","柱を埋め直す","隣の柱に分ける","一本だけ残す","鉄輪を並べる"));

event("lodging","客栈满房","service","夜船误了潮，水手抱着铺盖坐在客栈楼梯上。",[
  v("腾出会堂",0,2,{stock:1},{trust:3,order:2,money:-1},"水手们腾出楼梯，会堂的清扫钱由港里按夜付。"),
  v("借宿渔家",1,3,{money:2},{trust:2,money:1,order:1},"渔家添了铺盖，客人也留下饭钱。"),
  v("回船过夜",0,2,{},{order:2,stock:1,trust:-2},"客栈门口清静下来，湿舱里睡不好觉。"),
  v("改阁楼通铺",2,3,{stock:2},{works:2,trust:2,money:2},"楼上多了一排铺位，按铺收钱。")],
  copy("No Beds Left","The night boat missed the tide. Sailors sit on the stairs with bedrolls.","Open the hall","Stay with fishers","Sleep aboard","Fit attic bunks"),
  copy("満室の宿","潮を逃した船の水夫が寝具を抱え、宿の階段に座り込んだ。","集会所を開く","漁師の家に頼む","船で寝る","屋根裏に寝台を置く"));

event("nursery","头炉前的孩子","service","玛蕾要赶头炉，小学徒的妹妹还裹着毯子睡在门槛上。",[
  v("开早班托儿所",0,3,{money:1},{trust:3,money:1,stock:-1},"帮工赶上头炉，孩子们的早餐从公仓领。"),
  v("家长轮值",1,2,{},{trust:2,order:2,money:-1},"每天有人照看，轮值的人少做半天工。"),
  v("推迟开炉",0,2,{},{trust:2,stock:1,sail:-1},"一家人能一起出门，带面包的早船得等。"),
  v("隔出游戏间",2,3,{stock:2,money:1},{works:2,trust:3,order:1},"矮门隔开炉火，孩子在窗边看揉面。")],
  copy("Before Dawn","Marelle starts the oven. Her apprentice’s sister sleeps on the doorstep.","Open dawn care","Parents take turns","Bake later","Build a playroom"),
  copy("夜明け前の子供","マレルが窯に火を入れる頃、見習いの妹は戸口で眠っている。","早朝保育を始める","親が交代で見る","火入れを遅らせる","遊び場を仕切る"));

event("lostfound","两人认一只靴","order","捡来的长靴里藏着银币，两个人都说靴子是自己的。",[
  v("请拿另一只",0,2,{},{order:3,trust:1,stock:-1},"等人回去找鞋，失物柜又占一格。"),
  v("比对补丁",1,2,{money:1},{order:2,trust:2,stock:1},"鞋匠认出自己的针脚，失物柜空了。"),
  v("先交给失物行",0,3,{},{order:2,stock:1,money:-1},"失物另有地方放，每天都得付保管费。"),
  v("设见证领物台",2,3,{stock:2},{works:2,order:3,trust:1},"领物要有旁人见证，柜前少了争吵。")],
  copy("One Boot","Two people claim the same lost boot. There are silver coins tucked inside.","Match the pair","Check the patch","Pay a custodian","Add a witness desk"),
  copy("片方の長靴","拾った長靴から銀貨が出た。持ち主だと二人が名乗る。","もう片方を求める","継ぎ当てを見比べる","保管人に任せる","立会所を設ける"));

event("tow","逆流拖船","rescue","伊沃带回两条空船，偏偏只有一根好拖缆。",[
  v("双船并拖",0,2,{},{sail:3,trust:1,stock:-2},"两条船都闯过了急流，拖缆却险些磨断。"),
  v("分两趟拖",0,3,{money:1},{order:2,stock:1,sail:-1},"拖缆经得住，第二条船却得多等一趟。"),
  v("等顺流再走",1,2,{},{stock:2,sail:1,trust:-1},"省下拖缆，岸上的接船人白等了半天。"),
  v("岸边设绞车",2,3,{stock:2,money:1},{works:2,sail:3,order:1},"两船依次借力，弯道不再横着拖缆。")],
  copy("Against the Current","Ivo has two empty boats to tow upriver and one good line.","Tow side by side","Make two trips","Wait for the turn","Rig a shore winch"),
  copy("逆流の二隻","イーヴォが空船を二隻連れ帰ったが、使える曳き綱は一本だ。","並べて曳く","二度に分ける","流れを待つ","岸に巻き機を据える"));

event("soundings","探深绳不够长","rescue","探深员放完最后一圈绳，铅锤还没碰到底。",[
  v("横船复测",0,2,{stock:1},{order:2,works:2,sail:-1},"深槽两边的界线量清了，过往船只得慢行。"),
  v("借渔线接长",0,2,{},{sail:2,order:1,stock:-1},"找到了深水线，渔线却收不回来。"),
  v("只引浅吃水船",0,3,{},{order:2,sail:1,money:-2},"小舟照走，满载的大船改投别港。"),
  v("雇测深队",1,3,{money:3},{sail:3,works:1,trust:2},"引航员拿到新水深表，船家少走冤枉路。")],
  copy("Beyond the Lead","The last coil runs out before the sounding lead touches bottom.","Survey broadside","Splice fishing line","Shallow draft only","Hire surveyors"),
  copy("届かぬ測鉛","測深係が綱を出し切っても鉛が底に届かない。","船を横にして測る","釣り糸を継ぐ","喫水の浅い船だけ通す","測量班を雇う"));

event("driftwood","浮木堵湾","rescue","暴雨冲下来一湾原木，芬恩一眼就认出了林场的烙印。",[
  v("横索拦木",0,2,{stock:1},{stock:3,order:2,sail:-2},"整木留在湾内，出船得先松索。"),
  v("按根付打捞钱",0,3,{},{sail:3,stock:2,money:-2},"小艇抢着清道，捞一根就付一笔钱。"),
  v("交林场来收",1,2,{},{order:2,trust:2,sail:-1},"烙印对上才交货，航道清得慢。"),
  v("设潮汐导木栅",2,3,{stock:2},{works:3,sail:2,stock:1},"退潮把木头推入侧湾，船走中间。")],
  copy("Drifting Logs","Storm runoff fills the bay with logs. Finn spots the logging camp’s brand.","Stretch a boom","Pay per log","Call the logging camp","Build a log chute"),
  copy("流木の湾","大雨で湾に丸太が流れ込み、フィンが山の伐採場の焼き印に気づいた。","綱でせき止める","一本ごとに謝礼を払う","伐採場に引き取りを頼む","流木柵を組む"));

event("broker","听不懂的叫价","trade","外乡买主伸出两根手指。旁边的通译开口就要两成佣金。",[
  v("港里雇通译",0,3,{},{trust:3,order:2,money:-2},"小摊也能跟外乡客谈价，通译的工钱由港里出。"),
  v("逐笔抽佣",0,2,{},{money:3,sail:1,trust:-2},"大宗买卖谈得快，小摊付不起抽成。"),
  v("改用实物比价",0,2,{stock:1},{trust:2,stock:2,sail:-1},"客商带走样品，挑齐一船要多半天。"),
  v("办双语报价桌",1,3,{money:2},{money:2,order:2,trust:1},"买卖双方各看一张价单，指着同一个数目交钱。")],
  copy("Lost in Bidding","A visiting buyer holds up two fingers. The interpreter asks for a fifth of the sale.","Pay interpreters","Charge per deal","Trade by sample","Open a price desk"),
  copy("競りの通訳","旅の買い手が指を二本立てた。通訳は二割の手数料を求める。","港で通訳を雇う","一件ずつ手数料","見本で比べる","二言語の窓口を置く"));

event("lime","未干的灰浆","works","墙刚抹好，赶车人已经把轮子蹭白了。",[
  v("封路养护",0,3,{},{works:3,order:2,sail:-2},"灰缝干透，卸货车改走远路。"),
  v("立隔板通车",1,2,{stock:1},{works:2,sail:2,order:1},"车轮擦着隔板过，新抹的墙面完好无损。"),
  v("先开路再补",0,2,{},{sail:3,money:1,works:-2},"货照时发走，墙皮又脱了一层。"),
  v("添料快干",0,2,{money:2},{works:2,sail:1,stock:-1},"墙面很快干了，细砂得再添几袋。")],
  copy("Wet Mortar","A cart wheel clips the new wall and comes away white.","Close the lane","Fit screens","Patch after traffic","Add drying agent"),
  copy("乾かぬ漆喰","塗ったばかりの壁に荷車が触れ、車輪が白くなった。","道を閉じて乾かす","仕切りを立てる","通した後に補修","速乾材を買う"));

event("lettersack","家书压在袋底","service","水手把家书塞回袋底，不愿让同伴知道他不识字。",[
  v("雇人单独念信",0,3,{},{trust:3,order:1,money:-1},"每封信只念给收信人听，读信人按天领钱。"),
  v("隔出读信角",1,3,{stock:2},{works:2,trust:2,order:1},"隔着帘子念信，外面的人听不见。"),
  v("请家人念信",0,2,{},{sail:2,stock:1,trust:-1},"船不必等人读信，回话却要再隔一趟。"),
  v("请识字水手轮班",0,2,{},{trust:2,order:2,sail:-1},"读完还帮写回信，值班的船晚些走。")],
  copy("Unread Letters","A sailor hides his letter rather than admit he cannot read.","Hire a reader","Screen a reading nook","Ask family to read it","Crews read in turns"),
  copy("読めない手紙","字が読めないと知られたくなくて、水夫が手紙を袋の底に隠した。","一人ずつ代読を頼む","手紙を読む場を仕切る","家族に読んでもらう","仲間が交代で読む"));

event("curfew","宵禁后的门环","order","宵禁已经开始，送鲜奶的车夫还在敲侧门。",[
  v("发夜行牌",1,2,{money:1},{order:2,stock:2,trust:1},"守门人认牌放车，鲜奶赶上早饭。"),
  v("守卫押车进街",0,2,{},{stock:2,trust:1,order:-1},"鲜奶送进街，侧门就少一个守卫。"),
  v("天亮再开门",0,2,{},{order:3,money:1,stock:-2},"省了夜班费，车上几桶奶发了酸。"),
  v("门外设冷柜",2,3,{stock:2,money:2},{works:2,order:2,stock:3},"货进冷柜，车夫不用再叫门。")],
  copy("After the Bell","Curfew is in force. A milk cart driver keeps knocking at the side gate.","Issue night passes","Escort the cart","Wait till dawn","Build a cool locker"),
  copy("夜門の音","門限を過ぎても牛乳屋が脇門をたたいている。","夜間札を出す","番人が付き添う","夜明けまで閉める","門外に保冷箱を置く"));

event("dice","骰桌上的工钱","order","搬运工押上还没拿到的工钱，赢家堵在账房门口。",[
  v("当面结薪",0,2,{money:1},{order:3,trust:1,sail:-1},"工人挨个排队领钱，装船的活儿只好往后挪。"),
  v("请人调解",1,3,{money:2},{trust:2,order:2,money:1},"两人议定还款，账房恢复收款。"),
  v("撤走赌桌",0,2,{},{order:2,sail:2,trust:-1},"桌子一挪，门口能走人了。那笔钱该归谁还没说定。"),
  v("开自愿寄存柜",2,3,{stock:2},{works:2,trust:2,order:2},"工人可把钱先锁好，下班再取。")],
  copy("Wages at Stake","A porter bets unpaid wages. The winner blocks the pay office.","Pay in person","Hire a mediator","Clear the tables","Offer wage lockers"),
  copy("賽の目と日当","荷役人が未払いの日当を賭け、勝った男が会計室をふさいだ。","本人に手渡す","仲裁人を雇う","賭け台を撤去","給金の預かり箱を置く"));

event("keys","一串库门钥匙","order","莉瑟来收夜班钥匙，两班人都说已经交过了。",[
  v("请人见证交接",0,3,{},{order:3,stock:2,sail:-2},"见证人不到就不开库，货船等在岸边。"),
  v("换锁分区",1,3,{money:2},{works:2,order:2,sail:1},"各班只管自己的库门，提货不用等人到齐。"),
  v("交给一个管事",0,2,{},{sail:2,money:1,order:-2},"一个人就能开遍所有库门，也没人从旁核对。"),
  v("设封签柜",1,2,{stock:1},{order:2,trust:2,works:1},"封条由交班人亲手揭开，谁领过都有凭据。")],
  copy("One Key Ring","Lise asks for the night keys. Both shifts say they handed them over.","Require a witness","Rekey by section","Name one keeper","Seal a key box"),
  copy("倉の鍵束","リーゼが夜番の鍵を受け取りに来た。どちらの班も、もう渡したと言い張る。","二人で引き継ぐ","区画ごとに鍵を替える","一人に預ける","封印箱を置く"));

event("advance","发薪差一袋","trade","卸货钟一响，莉瑟把钱袋一数，还差一袋工钱。",[
  v("向货行借钱",0,3,{},{sail:3,trust:2,money:-2},"人齐了就能卸船，垫款按日计息。"),
  v("用粮抵薪",0,2,{},{trust:2,sail:1,stock:-2},"工人领粮回家，公仓先空出两排。"),
  v("只开半班",0,3,{},{money:2,order:1,sail:-2},"工钱照当天的活儿算，外湾等着卸货的船越积越多。"),
  v("预售泊位",1,2,{stock:1},{money:3,sail:2,order:-1},"定钱补上缺口，预约的船和老客争位。")],
  copy("Short on Payday","The unloading bell rings. Lise counts the pay bags. One short.","Borrow from agents","Pay in grain","Run half shifts","Presell berths"),
  copy("足りない給金","荷揚げの鐘が鳴った。リーゼが数えると給金が一袋足りない。","問屋から借りる","穀物で払う","半日だけ雇う","係留場所を前売りする"),{exit:'money'});

event("bond","到期前的港债","trade","债主愿少收利息，条件是今天就把本金收回。",[
  v("提前还债",0,3,{money:5},{money:3,trust:2,order:1},"莉瑟划掉利息，往后每天能多留一笔钱。"),
  v("换成修堤份额",1,3,{stock:2},{works:3,money:1,trust:1},"债主不再收息，改派石匠来分担修堤的费用。"),
  v("继续付息",0,3,{},{works:2,stock:2,money:-2},"现款留给工料，利息仍逐日付。"),
  v("卖出优先泊权",0,2,{},{money:3,sail:1,trust:-2},"买家替港里还钱，小船只好让位。")],
  copy("Harbor Bonds","A lender offers to cut the interest if the harbor repays the principal today.","Repay early","Fund the seawall","Keep paying interest","Sell berth priority"),
  copy("港の借用証","今日元金を返せば利息をまけると貸主が言う。","繰り上げ返済","堤防への出資に替える","利息を払い続ける","優先係留権を売る"),{enter:'money'});

event("ration","粥锅见底","storage","玛蕾把勺子立在锅里，勺柄倒向最后一碗粥。",[
  v("高价调粮",0,3,{money:3},{stock:3,trust:2,money:-1},"小船连夜送粮，每趟还要补脚钱。"),
  v("收购碎麦",1,2,{money:1},{stock:2,trust:2,order:1},"按户分袋，碎麦也能下锅。"),
  v("水手自备",0,2,{},{stock:2,order:1,trust:-2},"公粮够分了，没带锅的水手饿肚子。"),
  v("借用种粮",0,2,{},{trust:3,sail:1,stock:-2},"当班人吃饱出船，来年的种粮少了。")],
  copy("Thin Porridge","Marelle stands the ladle in the pot. It tips toward the last bowlful of porridge.","Pay a grain premium","Buy cracked wheat","Crews bring food","Borrow seed grain"),
  copy("粥の残り","マレルが鍋にお玉を立てると、残り一杯分の粥のほうに柄が倒れた。","割高でも穀物を買う","砕き麦を買う","船員は食事を持参","種麦を借りる"),{exit:'stock'});

event("surplus","仓里的春天","storage","粮堆冒出绿芽，玛蕾说再不分拣就磨不成粉了。",[
  v("分发种粮",0,3,{},{trust:3,order:1,stock:-2},"种粮送到各家，留给面包铺的麦袋少了。"),
  v("折价出清",0,2,{},{money:3,sail:1,stock:-2},"外船成批买走，库里一下空了。"),
  v("烘干磨粉",1,3,{money:2},{stock:2,money:2,trust:1},"挑出的好麦进磨坊，面粉能多存几天。"),
  v("改作麦芽",2,3,{stock:2},{works:2,money:3,trust:1},"铺好发芽床，酒馆开始来订麦芽。")],
  copy("Seed or Sale","The wheat is sprouting. Marelle says to sort it now or it’ll be no good for flour.","Share seed grain","Sell at a discount","Dry and mill","Make malt"),
  copy("種か売り物か","倉の麦に芽が出た。今のうちに選り分けないと粉にひけない、とマレルが言う。","種麦を配る","安売りする","乾かしてひく","麦芽を仕込む"),{enter:'stock'});

event("shoal","退潮露沙","rescue","伊沃一篙下去，篙头在渡口前划出一道沙沟。",[
  v("挖一条引水沟",1,3,{money:2},{sail:3,works:2,stock:-1},"水流冲开沙脊，竹筐磨破了一批。"),
  v("乘客下船步行",0,2,{},{sail:2,stock:1,trust:-2},"空船浮得起来，客人要踩一脚泥。"),
  v("停渡等潮",0,2,{},{order:2,money:1,sail:-2},"免雇挖沙工，渡船系在岸边。"),
  v("铺沉排导流",2,3,{stock:3},{works:3,sail:2,order:1},"水顺着沉排走，渡口慢慢冲深。")],
  copy("Sand at Low Tide","Ivo’s pole cuts a furrow in the sand across the landing.","Dig a channel","Walk passengers in","Wait for high tide","Lay flow mats"),
  copy("干潮の砂州","イーヴォの竿が渡し場の手前で砂に筋を刻んだ。","水路を掘る","客を歩かせる","満潮を待つ","粗朶を沈める"),{exit:'sail'});

event("tidewindow","一潮只够一队","rescue","赶集的人和装满货的船都在等伊沃放行。",[
  v("客渡先行",0,2,{},{trust:3,sail:2,money:-2},"客人赶上开市，晚交货的船要退运费。"),
  v("货船先行",0,3,{},{money:3,stock:1,trust:-2},"货物按时进仓，乘客错过早市。"),
  v("买小艇分渡",1,3,{money:3},{sail:3,trust:2,order:1},"小艇贴岸走，深槽留给货船。"),
  v("照吃水排队",1,2,{stock:1},{order:3,sail:2,trust:-1},"船家照水线排队，末班乘客没赶上。")],
  copy("One Tide","Marketgoers and laden freighters are all waiting for Ivo’s signal.","Ferries first","Freight first","Buy small boats","Sort by draft"),
  copy("一潮一組","市へ行く客も満載の荷船もイーヴォの合図を待つ。","渡し船を優先","荷船を優先","小舟を買って分乗する","喫水順に並べる"),{enter:'sail'});

event("capstan","绞盘缺齿","works","一颗铁齿掉进水里，六个工人合力也扳不动绞盘。",[
  v("垫上硬木齿",0,2,{},{works:2,sail:2,stock:-2},"绞盘又转起来，木齿一班换一副。"),
  v("请铁匠翻铸",2,3,{money:2,stock:1},{works:3,sail:3,order:1},"新齿咬得紧，工人不必再压住长杆。"),
  v("拆包肩扛",0,2,{},{sail:2,money:1,trust:-2},"等一船货卸完，扛包工的肩膀都肿了。"),
  v("租牛拉索",0,3,{},{sail:2,trust:2,money:-1},"牛替人拉索，港里每天付租。")],
  copy("Broken Cog","An iron tooth drops into the harbor. Even six workers can’t turn the capstan.","Fit wooden teeth","Recast the gear","Carry small loads","Hire oxen"),
  copy("欠けた歯車","歯が一つ海に落ち、六人がかりでも巻き上げ機が動かない。","木の歯をはめる","歯車を鋳直す","小分けにして担ぐ","牛を借りる"),{exit:'works'});

event("heavyload","悬空的石狮","works","石狮才离船板，布兰特就看见吊索绽出白丝。",[
  v("停机验载",0,3,{},{order:3,works:2,sail:-2},"吊索还没查完，后头的船只能等着卸货。"),
  v("换双索起吊",1,2,{stock:2},{sail:3,order:2,works:1},"两索分力，石狮稳稳落座。"),
  v("退回重货",0,2,{},{order:2,stock:1,money:-2},"吊费退给船主，旧索留着吊轻货。"),
  v("加设滚木坡",2,3,{money:2,stock:2},{works:3,sail:2,money:2},"石狮沿滚木上岸，新坡也能接下一单。")],
  copy("Hanging Lion","A stone lion lifts off deck. Brant sees strands part on the sling.","Stop for tests","Double the sling","Reject heavy loads","Build a roller ramp"),
  copy("宙づりの石獅子","石獅子が浮いた途端、ブラントは吊り綱のほつれに気づいた。","止めて荷重試験","綱を二重にする","重量物を断る","ころの斜路を造る"),{enter:'works'});

event("recruits","空白签到簿","service","玛蕾挂出招募簿，到了收摊也只有她一个名字。",[
  v("给帮工发饭票",0,3,{},{trust:3,order:2,stock:-1},"晚班有了人，厨房要多下几把米。"),
  v("缩成短班",1,2,{},{trust:2,order:1,works:-1},"铺主抽空来值守，修路的人却凑不齐。"),
  v("花钱雇熟手",0,2,{},{order:3,works:1,money:-2},"熟手能看场也能修门，工钱要现结。"),
  v("挨家说明差事",1,3,{money:1},{trust:2,order:2,sail:1},"码头排上了班，晚船靠岸也有人接。")],
  copy("No Volunteers","Marelle posts a volunteer sheet. By closing, only her name is on it.","Offer meal tickets","Shorten shifts","Hire trained hands","Visit households"),
  copy("空白の当番表","マレルが手伝いを募ったが、店じまいの時刻になっても名簿にあるのは自分の名前だけだ。","食券を配る","短い当番にする","経験者を雇う","家々を訪ねる"),{exit:'trust'});

event("volunteers","一队两盏灯","service","夜巡要提灯，救生艇也要灯，志愿队只有一班人。",[
  v("支援夜巡",0,3,{},{order:3,trust:2,sail:-1},"玛蕾带队巡街，夜船要自己找泊位。"),
  v("随艇救助",0,2,{},{sail:3,trust:2,order:-2},"海上有人回应呼救，街尾这班却没人巡。"),
  v("补贴第二班",1,3,{money:3},{trust:2,sail:2,order:2},"两盏灯一齐点亮，海上街上都有了人。"),
  v("设共用瞭望台",2,3,{stock:2},{works:3,order:2,sail:1},"一班人在高处同时看见街口和海湾。")],
  copy("Two Lanterns","The patrol and lifeboat both need lights. One crew has signed up.","Join the patrol","Crew the lifeboat","Pay a second crew","Build a lookout"),
  copy("二つの灯り","夜回りにも救命艇にも灯りが要る。手伝いは一班だけだ。","夜回りを手伝う","救命艇に乗る","二班目に手当を出す","見張り台を建てる"),{enter:'trust'});

event("missingnets","空了的晒网架","order","芬恩的渔网一夜间全不见了，架上只剩一截割断的绳。",[
  v("封出口搜车",0,2,{},{order:3,trust:1,sail:-2},"赃网难运出去，货车堵在出口。"),
  v("悬赏寻网",1,2,{money:2},{order:2,trust:2,stock:1},"值房收到线索，丢的渔网一张张找了回来。"),
  v("先借公仓的网",0,2,{},{trust:2,sail:2,stock:-2},"芬恩照样出海，公仓要补网。"),
  v("编上自家绳结",1,3,{stock:1},{order:3,stock:1,trust:1},"绳结能认船主，旧网也好归还。")],
  copy("Missing Nets","Finn’s nets vanished overnight. A cut cord hangs from the rack.","Search carts","Post a reward","Lend spare nets","Tie owners’ knots"),
  copy("消えた網","一晩でフィンの網が消え、干し台に切れた綱が残った。","出口で荷車を調べる","懸賞を出す","予備網を貸す","持ち主の結び目を編む"),{exit:'order'});

event("spotcheck","出港抽检","order","芬恩拎着空篮排在十车货后头，太阳已经升起来了。",[
  v("逐船查验",0,3,{},{order:3,stock:1,sail:-2},"私带的货少了，排了半天还没轮到芬恩。"),
  v("放行空篮",0,2,{},{sail:3,trust:1,order:-1},"空篮走得快，夹层里的货没人查。"),
  v("抽签开箱",1,2,{money:1},{order:2,sail:2,trust:1},"抽到签才卸箱，谁也不能插队。"),
  v("加开收费快道",1,3,{stock:1},{money:3,sail:2,trust:-2},"另桌验货收钱，小船主嫌不公平。")],
  copy("Outbound Checks","Finn waits with an empty basket behind ten carts. The sun is up.","Check every boat","Wave empties through","Inspect by lot","Add a paid fast lane"),
  copy("出港検査","フィンが空の籠を手に荷車十台の後ろで待つうちに、日が昇った。","全船を調べる","空かごを通す","くじで開ける","有料の優先窓口を開く"),{enter:'order'});

event("anchorage","锚链缠在一起","rescue","北风把两船吹了个头尾相接，起锚时另一条船也动了。",[
  v("划长短链区",1,3,{stock:2},{order:3,sail:2,works:1},"锚链各有回转的余地，海底界桩也立好了。"),
  v("派潜水员解链",0,2,{},{sail:3,order:2,money:-2},"链子分开了，潜水员按船收钱。"),
  v("隔位下锚",0,3,{},{order:3,trust:1,sail:-2},"留空的水面足够转身，后来船得去湾外。"),
  v("出租固定浮筒",2,3,{money:3},{works:2,money:3,sail:1},"不用再放长链，系一次浮筒收一次钱。")],
  copy("Tangled Chains","A northerly turns two ships end to end. Both move when one weighs anchor.","Zone by chain length","Hire divers","Leave a berth between","Rent mooring buoys"),
  copy("絡む錨鎖","北風で船が縦に並び、一隻が錨を上げると隣まで動いた。","鎖の長さで分ける","潜り手を雇う","一つおきに泊める","係留浮標を貸す"),{enter:'two'});

event("lighter","大船靠不了岸","trade","大船的龙骨擦了底，芬恩朝船长晃晃自己的小船桨。",[
  v("驳船接货",0,2,{money:1},{sail:3,money:2,stock:-1},"芬恩帮着倒货，转运的麻袋磨破了几只。"),
  v("只卸压舱重货",1,2,{stock:1},{stock:3,sail:2,order:1},"重箱先入库，大船浮高后自己靠岸。"),
  v("改投深水港",0,2,{},{order:2,sail:1,money:-2},"浅滩倒是空出来了，到手的运费却得退回去。"),
  v("搭外湾卸货台",2,3,{stock:3,money:2},{works:3,money:2,sail:2},"大船停在深处，货从台上分船运回。")],
  copy("Too Deep to Dock","A keel scrapes bottom. Finn waves his oar at the captain.","Send lighters","Unload heavy crates","Divert the ship","Build an outer wharf"),
  copy("岸に届かぬ大船","大船の竜骨が底をこすり、フィンが船長に櫂を振った。","はしけで運ぶ","重い箱だけ降ろす","深い港へ回す","沖に荷台を組む"),{enter:'two'});

event("convoy","等不齐的船队","rescue","护航船已经张帆，落在最后的盐船船长还在追着补帆的裁缝跑。",[
  v("等齐再走",0,2,{},{order:3,trust:2,sail:-2},"小船都能跟上，前队错过了顺风。"),
  v("借出备用帆",0,2,{stock:2},{sail:3,trust:2,order:1},"盐船有帆可用，裁缝能慢慢补那面旧帆。"),
  v("让盐船独行",0,3,{},{sail:3,money:1,order:-2},"大队准点，盐船失去护航。"),
  v("分雇两路护航",0,3,{money:1},{sail:2,order:3,money:-1},"快慢各有照应，两班都要付工钱。")],
  copy("One Boat Late","The escort raises sail. The salt ship’s captain is still chasing the sailmaker.","Wait for all","Lend a spare sail","Let it sail alone","Hire two escorts"),
  copy("遅れる一隻","護衛船が帆を上げた。塩船の船長はまだ帆職人を追っている。","全船を待つ","予備帆を貸す","塩船は単独で","護衛を二組雇う"),{enter:'two'});

event("fishrun","鱼群穿过航道","rescue","鱼群追着浪头钻进航道，撒网的船跟着横了过来。",[
  v("留一潮撒网",0,2,{},{stock:3,trust:2,sail:-2},"鱼筐装满了，过路船只能停一潮。"),
  v("贴岸开旁道",1,3,{stock:2},{sail:3,stock:1,order:2},"过船贴岸走，网留在深处。"),
  v("收网让路",0,2,{},{sail:3,order:1,trust:-2},"主航道畅通，鱼群却游出了网口。"),
  v("收购活鱼放岸池",1,2,{money:2},{stock:2,sail:2,trust:1},"岸上按整网收鱼，渔船不用再停下来分拣。")],
  copy("Across the Shoal","A shoal enters the channel and fishing boats turn broadside to cast.","Give fishers a tide","Mark a side lane","Order nets in","Buy live fish"),
  copy("航路を横切る魚群","魚群が航路に入り、漁船が横を向いて網を打ち始めた。","一潮だけ漁に譲る","岸沿いに道を取る","網を上げさせる","活魚を買って生けすへ"),{enter:'two'});

event("splitlot","一箱六家货","storage","六家铺子合买一箱玻璃杯，谁也不肯领走碎的那层。",[
  v("按份摊损",0,2,{},{order:2,stock:2,trust:-1},"仓位腾开，每家都得认下一点损失。"),
  v("开箱逐件验收",0,3,{},{stock:3,trust:2,sail:-2},"好杯全挑了出来，下一箱等着上桌。"),
  v("整箱退货",0,2,{},{money:2,order:2,stock:-2},"货款退回来了，六家铺子都没杯子卖。"),
  v("租台分装",1,3,{money:2},{stock:2,money:2,order:1},"碎玻璃卖给炉坊，好杯另装分送。")],
  copy("Six Buyers","Six shops share a crate of glasses. Nobody takes the broken layer.","Share the loss","Check each glass","Return the crate","Hire a packing bench"),
  copy("一箱に六軒分","六軒で買ったグラスの箱。割れた段だけ引き取り手がない。","損を分け合う","一個ずつ検める","箱ごと返す","小分け台を借りる"),{enter:'two'});

event("turnstile","回头用的票根","order","刚进场的男孩把票根从栅栏缝里递给了姐姐。",[
  v("进场剪角",0,2,{stock:1},{order:2,money:2,sail:-1},"票根不能再用，队尾却排到船边。"),
  v("改卖全家票",1,2,{money:1},{trust:3,order:1,money:1},"姐弟能一道进门，带孩子的人家也肯买票。"),
  v("开放侧门",0,2,{},{trust:2,sail:2,money:-2},"人群散开，票房少收了钱。"),
  v("装单向转门",2,3,{money:3},{works:2,order:3,money:2},"一票转一次，门口不用再追人。")],
  copy("Second Entry","A boy slips his ticket stub through the rail to his sister.","Clip tickets","Sell family passes","Open the side gate","Fit a one-way gate"),
  copy("使い回す半券","入ったばかりの男の子が柵の隙間から姉に半券を渡した。","角を切る","家族券に替える","脇門を開ける","一方通行の回転扉を付ける"),{enter:'two'});

event("parade","游行借道","service","鼓手试敲了两下，烛莓街的货马就不肯往前走了。",[
  v("让出货道",0,2,{},{trust:3,money:1,sail:-2},"玛蕾等到了游行，货车得等队尾过去。"),
  v("只走不敲鼓",0,2,{},{sail:2,order:2,trust:-1},"马肯往前走，孩子们却没听着鼓声。"),
  v("移到河堤",1,3,{money:2},{trust:2,sail:2,order:1},"沿堤也能看队伍，货车仍走原路。"),
  v("搭观礼台",2,3,{stock:3},{works:2,money:2,trust:2},"街边腾出车道，座位票贴补了节庆开支。")],
  copy("Parade Route","Two drumbeats stop the cart horses on Wickberry Row.","Yield to the parade","March without drums","Move to the bank","Build a grandstand"),
  copy("行列の通り道","太鼓が二度鳴ると、ウィックベリー通りの荷馬が足を止めた。","行列に道を譲る","太鼓を鳴らさず歩く","堤に移す","観覧席を組む"),{enter:'two'});

event("stables","驮马等车场","works","换车的驮马咬断了绳，挤到鱼摊前啃起草筐。",[
  v("圈起空坪",1,2,{stock:2},{works:2,order:3,trust:1},"马和鱼摊隔开，摊主敢把筐摆出来了。"),
  v("雇马童牵行",0,3,{},{order:2,sail:2,money:-2},"有人牵马接车，每班都要工钱。"),
  v("城外换车",0,2,{},{trust:2,order:2,sail:-2},"街上清静，货要多走一截。"),
  v("建收费马厩",2,3,{money:3,stock:1},{works:3,money:2,stock:-1},"驮马有了等车的地方，草料得天天添。")],
  copy("Restless Horses","Packhorses chew through their ties and start on the fish baskets.","Fence the yard","Hire handlers","Transfer outside","Open paid stables"),
  copy("荷馬の待ち場","荷馬が綱をかみ切り、魚屋のかごまでかじり始めた。","空き地を囲う","馬引きを雇う","町外れで積み替える","有料馬屋を建てる"),{enter:'two'});

event("charter","包船的空舱","trade","莉瑟算了三遍，离船主开出的保底货量还差两车。",[
  v("包下整船",0,3,{money:2},{money:3,sail:2,stock:-2},"船准点开，缺的两车从公仓补。"),
  v("邀邻港拼舱",1,3,{money:1},{money:2,stock:1,trust:2},"邻港补齐空舱，两边分账。"),
  v("改付散货价",0,2,{},{stock:2,trust:1,money:-2},"不用凑货，每只箱子的运价却高了。"),
  v("承包回程货",2,3,{stock:2},{money:3,sail:2,order:1},"回程也有货，船主肯把两程合起来算。")],
  copy("Charter Minimum","Lise counts three times. Still two cartloads short of the shipowner’s minimum.","Charter the ship","Split with neighbors","Pay by the crate","Book return freight"),
  copy("貸切船の空き","リーゼが三度数えても、貸切の最低荷量に荷車二台分足りない。","一隻借り切る","隣港と分ける","箱ごとに払う","帰り荷を請ける"),{enter:'single'});

event("granary","山上的分仓","storage","粮商愿借出山仓，车夫在坡上捡起一路漏下的豆子。",[
  v("改用硬箱",1,3,{stock:2},{works:2,stock:3,order:1},"车厢里钉住木箱，坡上不再撒豆。"),
  v("按到货量付钱",0,2,{},{stock:3,money:1,trust:-2},"漏掉的豆子由车夫赔，愿上坡的车少了。"),
  v("只存耐摔货",0,2,{},{order:2,stock:1,sail:-1},"盐砖不怕颠，没运走的豆袋却挡着卸货。"),
  v("雇沿途拾漏人",0,3,{},{stock:2,trust:2,money:-1},"沿路的住户拾豆换钱，碎豆也能喂马。")],
  copy("Uphill Store","A grain merchant offers a hilltop storehouse. The carter picks beans off the slope.","Use rigid crates","Pay for what arrives","Send sturdy goods","Hire gleaners"),
  copy("丘の上の倉","穀物商が丘の倉を貸してくれるという。御者は坂道で袋からこぼれた豆を拾っている。","木箱に替える","届いた量に応じて払う","丈夫な品だけ送る","拾い手を雇う"),{enter:'single'});

event("canal","两道闸的钱","trade","新运河刚通航。船才过头一道闸，第二个收钱人就伸出手来。",[
  v("卖一程通票",1,3,{money:2},{sail:3,money:2,order:1},"只收一回钱，两道闸对票分账。"),
  v("按船宽收费",0,2,{stock:1},{money:3,trust:1,sail:-1},"小艇少付，大船得停下量宽。"),
  v("先免第二道",0,3,{},{sail:3,trust:2,money:-2},"船肯改走运河，下游闸工的薪水由港里补。"),
  v("租给沿岸商会",2,3,{money:1},{money:3,works:2,trust:-1},"商会出钱修闸，自家的船却先过。")],
  copy("Two Lock Fees","The canal opens. A second toll collector waits just beyond the first lock.","Sell through passes","Charge by beam","Waive the second fee","Lease the locks"),
  copy("二重の水門料","運河が開通した。最初の水門を抜けるともう次の集金人が待っていた。","通し券を売る","船幅で通行料を決める","二つ目を無料に","商会に貸す"),{enter:'single'});

event("saltpan","潮地租期","trade","盐工刚把晒池整平，地主就来拔地界上的木桩。",[
  v("签长租保晒池",2,3,{money:4},{stock:3,works:2,trust:2},"盐工敢修石池，头批盐留在港里。"),
  v("逐潮分盐",0,3,{},{stock:2,money:2,order:-1},"双方都有盐卖，每回分堆都有人争数。"),
  v("到期还地",0,2,{},{money:2,order:1,stock:-2},"省去租钱，盐要另找来路。"),
  v("另辟小池短租",1,3,{stock:2},{money:2,trust:2,works:1},"小户各守一池，共用新修的田埂。")],
  copy("Salt Pan Lease","The salt beds are level. The landlord starts pulling up the boundary posts.","Secure a long lease","Share each harvest","Return the flats","Sublet small pans"),
  copy("塩田の借り期","塩田をならした途端、地主が境の杭を抜き始めた。","長く借りる","潮ごとに分ける","土地を返す","小区画を短期で貸す"),{enter:'single'});

event("drywall","石墙外的蛤滩","works","新岸墙的灰线穿过蛤滩，挖蛤人把篮子搁在线上。",[
  v("沿直线砌墙",1,3,{stock:2},{works:3,sail:2,trust:-2},"新岸能停长船，蛤滩却少了一半。"),
  v("绕开蛤滩",2,3,{money:3,stock:1},{works:2,stock:2,trust:3},"石墙多砌一段，挖蛤人每天照样能装满一篮。"),
  v("只立护岸桩",0,2,{stock:1},{trust:2,order:1,works:-1},"滩涂敞开，旧岸仍在掉土。"),
  v("留潮门租出内池",2,3,{money:2},{works:2,money:2,stock:1},"涨潮能进水，养蛤人租下了内池。")],
  copy("Clam Flats","A chalk line for the new wall crosses the clam beds. Diggers set their baskets on it.","Build straight","Bend around the flats","Drive piles only","Lease a tidal pool"),
  copy("石垣と干潟","岸壁の予定線が干潟を横切り、貝掘りたちが線の上にかごを置いた。","直線に積む","干潟を避ける","杭だけ打つ","潮門を設け池を貸す"),{enter:'single'});

event("foundry","飞过屋顶的火星","works","第一炉铁还没倒完，隔壁茅棚上就亮起了几颗红点。",[
  v("拆出隔火带",1,2,{money:1},{order:3,works:2,trust:-2},"火星落在空地上，棚户却要搬家。"),
  v("给邻舍换瓦",2,3,{stock:3,money:1},{works:3,trust:2,order:2},"红瓦挡住飞火，棚下照样住人。"),
  v("有风就停炉",0,3,{},{order:3,stock:1,money:-2},"省下炉料，欠交铁件要赔钱。"),
  v("雇人看守水车",0,2,{},{order:2,money:2,stock:-1},"铸坊照常接单，水桶和麻管耗得快。")],
  copy("Foundry Sparks","Before the first pour ends, sparks glow on the thatched roof next door.","Clear a firebreak","Tile nearby roofs","Stop on windy days","Staff the water cart"),
  copy("鋳物場の火花","鉄を流し終える前に、隣の茅屋根に赤い点が散った。","防火帯を空ける","近所を瓦葺きに","風の日は休む","水樽を積んだ車に番を置く"),{enter:'single'});

event("apprentice","船坞收徒","service","布兰特只空出一张工作台，门外却来了两对兄妹。",[
  v("免学费收徒",1,3,{},{trust:3,works:2,money:-2},"布兰特自己带徒，学费由港里贴。"),
  v("轮用工作台",1,2,{stock:1},{trust:2,works:1,order:2},"每人都有动手的时辰，工具按班清点。"),
  v("竞拍学徒名额",0,2,{},{money:3,works:1,trust:-2},"学费用来修台，穷孩子拎着工具回家。"),
  v("分派随船实习",2,3,{money:2},{sail:2,trust:2,works:2},"船上也能练手，回来就会做小修。")],
  copy("Yard Apprentices","Brant has one bench free. Two pairs of siblings wait outside.","Waive tuition","Share the bench","Auction the place","Train at sea"),
  copy("造船所の弟子","ブラントが空けた作業台は一つ。門の外には二組の兄妹がいる。","月謝を免除","作業台を交代で使う","席を競りに出す","船で実習する"),{enter:'single'});

event("boundary","新街的界钉","order","两户人家的新门同时打开，门扇在街心撞了个正着。",[
  v("重测地界",1,3,{money:2},{order:3,works:2,trust:1},"界钉落定，门槛各往里退了一步。"),
  v("改成推拉门",1,2,{stock:2},{works:2,sail:2,trust:1},"门沿墙走，送货车不用再停。"),
  v("按旧契拆门",0,2,{},{order:3,sail:1,trust:-2},"路让出来了，被拆门的人家不服。"),
  v("收占道租",0,3,{},{money:2,order:1,sail:-2},"门前这块地收了租，宽车仍得绕道走。")],
  copy("Boundary Nails","Two new doors swing open and collide in the middle of the street.","Survey again","Fit sliding doors","Enforce old deeds","Rent street space"),
  copy("新道の境界杭","向かい合う新しい扉が道の真ん中でぶつかった。","境を測り直す","引き戸に替える","古い証書に従う","道路使用料を取る"),{enter:'single'});

event("infirmary","最后两张床","service","外港送来伤员，烛莓街的医师把两张空床推到窗下。",[
  v("先收急伤",0,3,{},{trust:3,order:1,stock:-2},"最重的伤员住下了，绷带要多备几卷。"),
  v("留一床给本街",0,2,{},{trust:2,stock:1,sail:-1},"街坊有床位可用，一名伤员还得在船上等。"),
  v("请外港分担医费",1,3,{money:1},{money:2,stock:2,trust:1},"药费有了来路，医师能再接一班人。"),
  v("搭临时病房",2,3,{stock:3,money:2},{works:3,trust:3,order:1},"轻伤的病人搬进新棚，窗下两张床留给急症病人。")],
  copy("Two Beds Left","As the injured arrive, the doctor on Wickberry Row rolls two empty beds to the window.","Triage by need","Reserve a local bed","Share medical costs","Set up a tent ward"),
  copy("残る二床","外港から負傷者が運び込まれ、ウィックベリー通りの医師が空いた二床を窓際に寄せた。","重傷者から診る","地元に一床残す","外港と費用を分ける","仮病棟を建てる"),{enter:'single'});

event("insurance","联保箱见底","trade","同一阵风吹坏三条船，联保箱的钱只够赔两条。",[
  v("按损失比例赔",0,2,{},{order:2,trust:2,money:-2},"每船都拿到一份，缺口由港里垫。"),
  v("优先小船",0,3,{},{trust:3,stock:1,sail:-2},"小船主能少买些修船的料，大船还得停在港里。"),
  v("以材料抵赔款",0,2,{},{money:2,sail:2,stock:-2},"船主领料开工，公仓的木板见了底。"),
  v("重订联保份额",1,3,{money:2},{money:3,order:2,trust:-1},"大船多缴一份，船东抱怨新价太高。")],
  copy("Mutual Aid Fund","One gale damages three boats. The common fund covers only two.","Pay pro rata","Small boats first","Pay in supplies","Reset premiums"),
  copy("底をつく共済金","一度の大風で三隻が壊れた。共済金は二隻分しかない。","損害に応じて払う","小舟を優先","資材で補償する","掛け金を見直す"),{enter:'won'});

event("reserve","压在底下的旧粮","storage","仓门上盖了三次新封条，底层粮袋的旧绳还没解开。",[
  v("逐层倒仓",0,3,{},{stock:3,order:2,sail:-2},"旧粮先出，倒仓的车占着卸货坪。"),
  v("送厨房换新粮",1,3,{money:2},{stock:2,trust:3,order:1},"厨房用旧粮煮饭，新收的米补回仓里。"),
  v("拆包抽验",0,2,{},{order:2,sail:1,stock:-1},"不必停仓，取样拆开的几袋不能久放。"),
  v("装斜槽粮架",2,3,{stock:3,money:2},{works:3,stock:3,sail:1},"从上面添袋，最早的粮从底端滑出。")],
  copy("Oldest Sacks","The door has three new seals. The bottom sacks still wear their first knots.","Rotate every layer","Swap with kitchens","Sample the sacks","Fit gravity racks"),
  copy("底の古米","倉の封は三度替わったのに、底の米袋は昔の結び目のままだ。","順に積み直す","厨房で新米と交換する","抜き取り検査","傾斜棚を作る"),{enter:'won'});

event("charts","海图少画一块礁","rescue","伊沃把针扎进海图，针尖下本该是一块露头的礁石。",[
  v("免费发勘误",0,3,{},{sail:3,trust:2,money:-2},"伊沃逐船补上海图漏掉的礁石，纸墨钱由港里出。"),
  v("停卖回收旧版",0,2,{money:1},{order:3,trust:1,sail:-2},"旧图一收走，船家就得等新图送来。"),
  v("仅在港口公示",0,2,{stock:1},{order:2,sail:1,trust:-1},"过港船能抄位置，外岛船家没收到信。"),
  v("售新版测绘图",2,3,{money:3},{works:1,money:3,sail:2},"测绘员重新描出礁线，卖图能收回本钱。")],
  copy("Missing Reef","Ivo pins the chart where a rock breaks the surface. The paper shows open sea.","Give out corrections","Recall old charts","Post at the quay","Sell revised charts"),
  copy("海図にない岩","イーヴォが海図に針を刺した。岩が顔を出す場所が海になっている。","訂正を無料配布","旧版を回収する","岸だけに掲示","改訂版を売る"),{enter:'won'});

event("relay","换班船没到","rescue","守灯人提着箱子站在礁顶，海面上看不到来接班的帆。",[
  v("加钱留守",0,2,{},{sail:3,order:1,money:-2},"守灯人每多留一晚就领双份工钱，礁灯一夜也没灭过。"),
  v("从近岛调人",1,3,{money:2},{trust:2,sail:2,order:1},"岛上的熟手轮着来，守灯人总算上岸。"),
  v("改点长明油灯",0,2,{},{trust:2,sail:1,stock:-2},"小艇接回守灯人，大油盏一夜耗掉两壶油。"),
  v("建换班驿站",2,3,{stock:3},{works:3,trust:1,sail:2},"两班在半途碰头，接船不用再跑整程。")],
  copy("Late Relief","The keeper waits on the rock, case in hand. No sign of the relief boat’s sail.","Pay for extra duty","Call island keepers","Use a long-burn lamp","Build a relay hut"),
  copy("遅い交代船","灯台守が荷物を提げて岩の上で待つ。交代船の帆は見えない。","手当で残ってもらう","近くの島に頼む","長持ちの灯に替える","中継小屋を建てる"),{enter:'won'});

event("salvage","沉货怎么分","trade","潜水员捞出一箱铜，船主说箱底还有他父亲的印记。",[
  v("按重分给潜工",0,2,{},{trust:2,stock:2,money:-1},"潜工领铜，余铜入库，港里少收一笔佣金。"),
  v("拍卖平分货款",1,3,{money:1},{money:2,order:2,trust:1},"潜水员和船主平分货款，港里收一笔场租。"),
  v("归还原主",0,2,{},{order:3,trust:1,sail:-2},"旧印作了凭证，潜工不肯再下水清障。"),
  v("折价收作修料",1,3,{money:3},{stock:2,works:3,sail:1},"铜送进船坞，打捞船接着清航道。")],
  copy("Salvage Shares","A diver raises a chest of copper. The shipowner says his father’s mark is on the bottom.","Pay divers in copper","Split auction money","Return the chest","Buy for repairs"),
  copy("引き揚げ品の分け前","潜り手が銅の詰まった箱を引き揚げた。船主は箱の底に父の刻印があると言う。","重さで潜り手に分ける","競売代を折半","持ち主に返す","補修用に買う"),{enter:'won'});

event("tariff","邻港的免税印","trade","邻港送来两枚印章，盖过印的船往返都能少交税。",[
  v("两港互免",0,3,{},{sail:3,stock:2,money:-2},"两港之间运的货多起来，两边的税箱倒都轻了。"),
  v("限本地出产",1,2,{money:1},{money:2,order:2,trust:1},"验明是本地货才盖印，外来货照常收税。"),
  v("拒收印章",0,2,{},{money:3,order:1,sail:-2},"查税仍按旧章，过境船绕去外海。"),
  v("设联合验印站",2,3,{money:2,stock:2},{works:2,sail:3,order:2},"两边各派一人，过站一次就验清。")],
  copy("Reciprocal Duties","A neighboring port offers two stamps for lower duties both ways.","Waive both ways","Local goods only","Decline the pact","Open a joint desk"),
  copy("隣港の免税印","隣港から印が二つ届いた。押せば往復とも税が下がる。","相互に免税","地元産に限る","協定を断る","共同窓口を置く"),{enter:'won'});

event("subsidence","矮了一寸的岸墙","works","布兰特拉直水平线，昨天还平齐的石块今天矮了一寸。",[
  v("卸走岸边重箱",0,2,{},{order:2,works:2,sail:-2},"墙脚不再往下沉，工人运箱子得多走一程。"),
  v("灌浆托底",2,3,{stock:3,money:2},{works:3,order:2,sail:2},"空隙填满了，吊车能靠回岸边。"),
  v("立尺按班记录",0,3,{money:1},{order:2,sail:2,works:-1},"装卸照常，尺上的水印还在往上爬。"),
  v("另租浮台卸货",0,3,{},{sail:3,order:2,money:-2},"重车不碰岸墙，每天添一笔台租。")],
  copy("Sinking Quay","Brant stretches a level line. One stone has sunk an inch overnight.","Move heavy crates","Grout the footing","Log each shift","Rent a pontoon"),
  copy("沈む岸壁","ブラントが水糸を張ると、一晩で石が一寸沈んでいた。","重い箱を移す","土台を固める","当番ごとに測る","浮き台を借りる"),{enter:'won'});

event("pension","旧船员名册","service","芬恩来替老师傅领钱。名册却只认最后一条船上的年头。",[
  v("按年资发放",0,3,{},{trust:3,order:2,money:-2},"凭芬恩带来的旧船簿，老师傅还能补领一笔钱。"),
  v("人人同额",0,2,{},{order:2,money:1,trust:-1},"不用再逐年翻档，省了工钱，老船员却嫌领得少。"),
  v("改发口粮",0,3,{},{trust:2,money:2,stock:-2},"老人按月领米，仓里留不下多少余粮。"),
  v("聘为带班师傅",1,3,{money:3},{trust:2,sail:2,works:2},"老船员领工钱，教新人靠岸和补板。")],
  copy("Old Crew Roll","Finn comes for his mentor’s pension. Only the years on the last ship count.","Count all years","Pay equal shares","Give food instead","Hire as mentors"),
  copy("昔の乗組員名簿","フィンが師匠の手当を受け取りに来た。名簿には最後の船の年数しかない。","勤続年数で払う","一律に払う","食糧で渡す","指導役に雇う"),{enter:'won'});

event("archive","封存的港簿","order","两家人来查祖辈的船哪天出过海，旧港簿里还夹着借据。",[
  v("隐去私账再公开",1,3,{money:2},{order:3,trust:2,works:1},"另置抄本架，欠债人的名字留在原簿里。"),
  v("收费陪同查阅",0,2,{},{money:2,order:2,trust:-1},"管簿人陪着翻查船期，手头紧的人家却付不起查档钱。"),
  v("只答航次",0,3,{},{order:2,trust:1,money:-1},"两家人问到了船期，账房还得付查档的工钱。"),
  v("建公开阅览室",2,3,{stock:2,money:2},{works:3,trust:3,order:-1},"谁都能查原簿，旧债也引来争执。")],
  copy("Sealed Ledgers","Two families ask when their ancestors’ ships sailed. IOUs lie between the ledger pages.","Share redacted copies","Charge for a guide","Answer voyage queries","Open a reading room"),
  copy("封じた港の帳簿","二家族が先祖の航海を調べに来た。古い帳簿には借用証も挟まっている。","私事を伏せて公開する","有料で立ち会う","航海日だけ答える","閲覧室を作る"),{enter:'won'});

event("council","多出来的椅子","order","议事桌添了一把椅子，外岛渔民和街坊都把帽子搁了上去。",[
  v("街区轮坐",0,3,{},{trust:3,order:1,money:-1},"每条街都有机会，交接时得多请书记员。"),
  v("留给外岛",0,2,{},{sail:2,stock:2,trust:-1},"渔民替外岛的补给船说上了话，街坊们还得等。"),
  v("公开竞租席位",0,2,{},{money:3,sail:1,order:-2},"船行出钱租下席位，查货时就有人来替它说情。"),
  v("设旁听席联署",2,3,{money:2,stock:1},{works:2,trust:2,order:3},"没坐上主桌的人也能递上联名意见。")],
  copy("One More Seat","Island fishers and town folk put their hats on the same new council chair.","Rotate districts","Seat island fishers","Take bids on the seat","Add a public gallery"),
  copy("余った椅子","会議の新しい椅子に島の漁師と町の人が同時に帽子を置いた。","地区で持ち回る","離島の漁師に席を譲る","席を入札で貸す","傍聴席を設ける"),{enter:'won'});

event("overtime","攒下的休假","service","三班人同时递上休假条，正好赶上下一趟大船进港。",[
  v("全员补休",0,2,{},{trust:3,money:1,sail:-2},"省了夜班津贴，大船却得停在外面。"),
  v("按工种错休",1,3,{money:1},{order:2,trust:2,sail:1},"每班都有懂吊装的人，休假也排上了。"),
  v("加薪买回假日",0,3,{},{sail:3,trust:1,money:-2},"愿意留下的人领双薪，大船照常卸货。"),
  v("带出替班队",2,3,{stock:2,money:2},{sail:3,trust:2,order:2},"替班人认得各处绳结，整班轮休也不误船。")],
  copy("Days Owed","All three shifts request leave just as a big ship is due.","Grant all leave","Stagger by trade","Buy back leave","Train relief crews"),
  copy("たまった代休","大船が来る日に三班そろって休暇を願い出た。","全員休ませる","職種別に休む","休暇を買い取る","代番を育てる"),{enter:'won'});

event("waste","一车炉渣","works","铸坊的炉渣堆到墙头，清运车在填路场和海滩之间打转。",[
  v("筛渣铺路",1,3,{stock:1},{works:3,stock:2,sail:-1},"石料省下了，筛车占住半条路。"),
  v("运去外港",0,3,{},{trust:3,order:1,money:-2},"滩上见不到黑渣，清运费按船结。"),
  v("就地围存",0,2,{stock:2},{works:2,order:2,trust:-1},"矮墙拦住碎渣，邻居仍吃一嘴灰。"),
  v("炼取余铁",2,3,{money:3},{works:2,money:2,stock:3},"余铁回炉铸成扣件，卖掉一半补贴炉钱。")],
  copy("Slag Cart","Slag piles as high as the foundry wall. The cart shuttles between roadworks and beach.","Screen for road fill","Ship to another port","Contain on site","Recover iron"),
  copy("鉱滓の荷車","鉱滓が鋳物場の塀の高さまで積み上がり、荷車が道の工事現場と浜を行き来している。","ふるって道に敷く","外港へ運ぶ","敷地で囲う","鉄分を取り出す"),{enter:'won'});

// Direction order follows the original illustrations and rules (up/right/down/left).
const upgrades={
 tower:{
  zh:{name:'灯塔扩台',lore:'星冠岬要拓宽灯塔的平台。伊沃指指岸边的石料，又指指候船的人。',lines:[
   '渡船装满了石料，旅客得等它从岬角回来。','工匠把滑轮架上船梁，塔下多了一座吊台。','伊沃放下跳板让旅客上船，扩台的石料留在岸上。','客船靠岸时，石匠已经把下一班的石料码齐。'],
   policy:{2:'客渡每多开一天，扩台的石料就多等一天。'}},
  en:{...copy('Tower Extension','The tower at Starcrown Point needs a wider platform. Ivo eyes the stone, then the queue.','Load up with stone','Build a hoist','Keep passenger runs','Split the runs'),lines:[
   'Stone fills the ferry. Passengers wait for its return from the point.','A pulley on a deck beam lifts stone to the tower.','Ivo lets the passengers aboard. Stone for the platform stays ashore.','As passengers step off, masons stack stone for the next run.'],
   policy:{2:'Each extra day of ferry service delays the stone by a day.'}},
  ja:{...copy('灯台の足場拡張','星冠岬の灯台の足場を広げる。イーヴォは岸の石材と船を待つ客を見比べた。','石を満載する','吊り台を組む','旅客便を続ける','客と石で便を分ける'),lines:[
   '石が甲板を埋め、客は岬から船が戻るのを待つ。','船の梁に滑車を掛け、灯台の下で石を吊り上げる。','イーヴォが客に渡し板を下ろす。足場の石材は岸に残った。','客が降りる頃には、石工が次の便の石を積み終えている。'],
   policy:{2:'旅客便を一日延ばすと、足場用の石材も一日遅れます。'}}
 },
 buoy:{
  zh:{...copy('新航道设标','大船要赶晚潮进港，引航员沿着旧浮标量出一条更宽的水路。','重设浮标','临时设灯','岸上警示','双线标记'),lines:[
   '锚链沉到水底，浮标在新航道口立稳了。','小艇紧挨着浮标，船头一盏灯照出了新水路。','岸上燃起警火，提醒来船改道。候船人还在打听消息。','两列浮标在浪尖起伏，进港和出港的船各走一边。']},
  en:{...copy('Channel Markers','A big ship is due on the evening tide. Pilots sound a wider route along the old buoys.','Move the buoy','Rig a spare light','Warn from shore','Mark both lanes'),lines:[
   'The chain drops. The buoy settles at the new entrance.','A boat beside the buoy lights the new passage with a bow lamp.','A shore fire signals the detour. Passengers still wait for news.','Two rows of buoys separate incoming and outgoing ships.']},
  ja:{...copy('新航路の浮標','夕潮に大型船が入る。水先人が古い浮標に沿って広い水路を測った。','浮標を移す','仮灯を置く','岸から知らせる','二航路に印を置く'),lines:[
   '鎖が沈み、新しい水路の入口に浮標が立った。','浮標に寄せた小舟の舳先から灯りが新しい水路を照らす。','岸のかがり火が迂回を知らせる。船を待つ客にはまだ話が届かない。','波に揺れる二列の浮標が、入る船と出る船を分ける。']}
 },
 breakwater:{
  zh:{...copy('防波堤备汛','大潮将至，守堤人趁退潮把堤石间的接缝一道道标了出来。','封实接缝','加固内堤','标记观察','分段加固'),lines:[
   '潮水还没漫过石脚，填缝用的石块已摆在手边。','第一排斜撑顶住了石墙，堤内的住户赶来搭手。','接缝两头钉下木桩，船只绕开测量的水面。','工匠沿潮线分段填缝，赶在涨潮前多封了一段。'],
   policy:{0:'一动工就得把接缝封严，同一段只封一次。',3:'每段做完都能停，标好的堤段有限，不能续期。'}},
  en:{...copy('Spring Tide Defences','A spring tide is due. At low water the keeper marks the joints in the seawall.','Seal the joints','Brace the inside','Mark and watch','Brace in stages'),lines:[
   'The stones are ready before the tide reaches the foot of the wall.','As the first braces go in, neighbours come to lend a hand.','Stakes mark each end of the joint. Ships steer clear of the survey.','The crew seals one more stretch before the tide turns.'],
   policy:{0:'A joint must be sealed once work starts. Each stretch is done once.',3:'Stop after any section. Work can’t extend past the markers.'}},
  ja:{...copy('防波堤の大潮対策','大潮に備え、堤の番人が干潮のうちに石の継ぎ目に印を付けた。','継ぎ目を塞ぐ','内側を補強する','印を付けて見守る','区間ごとに補強する'),lines:[
   '潮が堤の根元に届く前に、詰め石が手元に並ぶ。','最初の支柱が石壁を支え、堤の内側の住人も手伝いに来た。','継ぎ目の両端に杭を打つ。船は測量中の水面を避けて進む。','潮が満ちる前に、職人たちはもう一区間の継ぎ目を塞いだ。'],
   policy:{0:'着工した継ぎ目は必ず塞ぎます。同じ箇所の施工は一度だけです。',3:'一区間ごとに中止できます。印を付けた範囲に限るため延長はできません。'}}
 },
 dock:{
  zh:{...copy('木栈换铺','铃帆码头添了重货车。布兰特掀起一块样板，比了比新木的厚度。','换新木板','搭临时桥','限流通行','先铺主路'),lines:[
   '旧板撬起，厚实的新木还透着松脂香。','一块厚板横跨施工处，两端钉牢，行人先走便桥。','木栏围住半幅栈道，商船只能分批卸货。','新板沿车辙铺到水边，两侧的旧木留给行人。'],
   policy:{0:'新板一经固定就不能拆回，同一段只铺一次。',1:'备料即承接搭桥，通行期间无需每天重搭。',3:'主路铺完即交工，不重复铺设。'}},
  en:{...copy('Pier Resurfacing','Heavy carts have come to Bellwake Quay. Brant compares the boards with thicker planks.','Replace planks','Rig a footbridge','Limit traffic','Lay the main path'),lines:[
   'The old boards lift away. Thick new planks smell of pine.','A plank nailed at both ends carries walkers over the work site.','Rails close half the pier. Merchant ships unload in shifts.','New planks follow the wheel tracks. Walkers take the old boards on either side.'],
   policy:{0:'Once fixed, the new planks stay in place. Each section counts once.',3:'Once the main path is laid, the job ends. It can’t be renewed.'}},
  ja:{...copy('桟橋の張り替え','ベルウェイク埠頭に重い荷車が増えた。ブラントが今の板と新材の厚さを比べる。','板を張り替える','仮橋を架ける','通行を制限する','中央から敷く'),lines:[
   '古い板を剥がす。新しい厚板からは松脂の香りが漂う。','工事中の区間に厚板を渡して両端を留め、人を仮橋に通す。','柵で桟橋の半分を閉じ、商船が順番に荷を降ろす。','車輪の跡に沿って新材が並ぶ。両側の古い板は人が歩く。'],
   policy:{0:'新しい板は固定済みです。同じ区間は一度だけ張り替えます。',3:'中央の道を敷き終えれば完了です。重ねて敷くことはできません。'}}
 }
};

// Effects in internal direction order (up, right, down, left). Chinese lives on each variant.
function notes(id, ...rows) {
  const pair = translations.get(id);
  pair.en.notes = rows.map(row => row[0]);
  pair.ja.notes = rows.map(row => row[1]);
}
notes('bells',
  ["The deep note carries offshore. Crews know which bell means sail.","低い音は湾の外まで届き、出船の合図が聞き分けられます。"],
  ["Crews hear their bell. Fewer buyers bid where the shed hides the flag.","出航の鐘はよく響きますが、旗の見えない小屋の裏は客が減ります。"],
  ["Ships keep the bell. The market refunds stall fees.","鐘は船に譲り、魚市は出店料を返します。"],
  ["Fish sell out, but early boats must wait for the last bell.","魚は売り切れますが、朝の船は最後の鐘まで出られません。"]);
notes('well',
  ["Crews fill up at the quay, leaving the well free for the neighbors.","船が岸で水をくめるので、路地の井戸はもう混みません。"],
  ["Marelle bakes the first loaves on time. Early boats sail late.","マレルのパンは朝食に間に合いますが、朝の船は出遅れます。"],
  ["The queue shrinks. Bread gets dearer.","列は短くなり、パンは値上がりします。"],
  ["Ships and shops get water, but the buckets stay out on the carts.","船にも店にも水が届きますが、桶は配達に出たきりです。"]);
notes('swing',
  ["A faster bridge gets boats and carts to market in time.","橋が素早く回り、船も荷車も朝市に間に合います。"],
  ["Carters time their trips so they no longer race the ships.","荷車は時刻に合わせて橋を渡り、船と先を争わずに済みます。"],
  ["Greens arrive fresh. Tall ships wait for the next tide.","野菜は新鮮なうちに倉へ。帆柱の高い船は次の潮を待ちます。"],
  ["Captains pay to go first. Produce carts take the long way.","船が料金を払って先に通り、野菜の荷車は遠回りです。"]);
notes('dye',
  ["Traders pave the bank. Families must wash upstream.","商人が岸を石で固め、洗濯には上流まで行くことに。"],
  ["The ponds trap the dye. White sheets can still dry by the river.","染料は池に残るので、川辺で白いシーツを干せます。"],
  ["Neighbors share the wash stand. The harbor pays to clear the ditch.","洗い場は交代で使い、溝さらいは港の負担です。"],
  ["Cloth is dyed elsewhere. Only the drying needs our sea breeze.","染めるのはよそで、ここでは潮風に干すだけです。"]);
notes('rats',
  ["Raised sacks expose the rat runs underneath.","袋を持ち上げると、棚の下の鼠道が見えます。"],
  ["The crew checks every pile for leaks and draws nightly pay.","夜番が山ごとに漏れを調べ、一晩ごとに手当を受け取ります。"],
  ["Neighbors take home the grain at a bargain, leaving less in store.","近所の人が安く買える分、倉の蓄えは減ります。"],
  ["Grain stays safe, but the borrowed boat misses work.","穀物は無事でも、借りた船は仕事に出られません。"]);
notes('twins',
  ["A board ashore lets clerks match numbers and clear ships fast.","岸の一覧板で番号を照合すれば、すぐ出港できます。"],
  ["The agent follows the sailor’s lead and finds the right ship.","船乗りの案内で、荷受人は目当ての船にたどり着きます。"],
  ["Goods stay in store and ships wait for an owner’s reply.","荷は倉に残り、船は荷主の返事待ちです。"],
  ["One storage fee. A mix-up could mean chasing the cargo to another port.","保管料は一回分。誤って渡せば、よその港まで追うことに。"]);
notes('mirror',
  ["Slats cut the glare without shutting the windows.","羽板で横からの光を遮り、窓は開けておけます。"],
  ["The rocks go dark. Inside, it’s too stuffy for anyone to sleep.","岩場は暗くなりますが、家中が蒸して眠れません。"],
  ["The watch guards the entrance. Late boats wait until dawn.","見張りが湾口を守り、夜の船は夜明けまで錨を下ろします。"],
  ["A skiff guards the rocks at the cost of one oil jug a night.","小舟が岩場を守り、毎晩油を一壺使います。"]);
notes('steps',
  ["The landing rises with the tide, one step from shore.","足場が潮に合わせて上下し、一歩で岸に渡れます。"],
  ["The rail gives a grip and marks the submerged steps.","手すりにつかまれば、水中の段数も分かります。"],
  ["No more climbing on fish baskets. Boats stay tied up longer.","魚籠を踏まずに済む分、船は長く岸につなぎます。"],
  ["The harbor pays porters to wade out for cargo.","水に入って荷を受け取る人足の賃金は港持ちです。"]);
notes('supper',
  ["A meal keeps the night crew unloading. The barley comes from stores.","夜番は食べて荷下ろしを続け、大麦は港の倉から出ます。"],
  ["Crews take turns at the stove. No more open fires by the cargo.","かまどを交代で使い、荷のそばのたき火も消えます。"],
  ["Everyone gets hot soup. Late ships wait till morning.","全員が温かい汁にありつけ、夜の船は朝まで待ちます。"],
  ["Supper draws customers, but tables block the unloading lane.","香りに客が集まり、卓が荷下ろしの道をふさぎます。"]);
notes('barrels',
  ["Flowers get new pots and the barrels make the sailing.","花は新しい鉢に収まり、樽は船積みに間に合います。"],
  ["One token buys one barrel. Lose it and go home empty-handed.","札一枚で樽一つ。なくした人は手ぶらで帰ります。"],
  ["Buying the barrel saves time but adds a charge to every load.","樽ごと買えば待たずに済みますが、毎回樽代がかかります。"],
  ["The shop makes its own barrels and sells spares to the next port.","自前の樽を作り、余りは隣港へ売ります。"]);
notes('sample',
  ["Pepper fills the store, but less rent goes toward shop repairs.","倉に胡椒は増えても、店の修繕に回す家賃が減ります。"],
  ["Pepper soup attracts buyers. Samples use up provisions.","胡椒のスープで客が集まり、試食で食糧を使います。"],
  ["The rent is easy to track. Small traders can’t raise the cash.","家賃は明瞭でも、小商人には現金が足りません。"],
  ["Bulk sales under cover let freighters leave as soon as they unload.","屋根の下でまとめて売れ、貨物船は荷下ろし後すぐ出られます。"]);
notes('scale',
  ["The sealed base keeps the needle in plain view of both sides.","台を固定し、売り手にも買い手にも針が見えます。"],
  ["Stallholders lose half a day watching the scales and pay half rent.","秤当番の店は半日休む分、出店料も半額です。"],
  ["Old slips can be checked, but cargo queues at the bow.","古い伝票を追える一方、計量待ちの荷が船首にたまります。"],
  ["A clerk reweighs each lot. Vendors resent weighing shrimp twice.","係の量り直しに、店主は「エビ一籠で二度も」とぼやきます。"]);
notes('gutter',
  ["Shops dry out. Freight carts must skirt the trench.","店先の水が引き、荷車は溝を迂回します。"],
  ["The basket catches debris and plenty of reusable rope.","籠でごみと一緒に使える麻縄も回収できます。"],
  ["Carts can pass again. Pump rent is due daily.","荷車は通れますが、ポンプの借り賃が毎日かかります。"],
  ["The hook hangs by the door. The shopkeeper on duty opens late.","鉤を戸口に掛けておきます。当番の店は開店が遅れます。"]);
notes('flags',
  ["Crews can tell stripes apart even at a distance.","遠くからでも縦縞と横縞を見分けられます。"],
  ["Crews hear the signal. So do the sleeping children ashore.","船に合図が届くと、岸の子どもまで目を覚まします。"],
  ["Only nearby crews hear the call. The queue stretches out to sea.","声は近くにしか届かず、船の列が湾の外まで続きます。"],
  ["Crews read arm positions even if they can’t tell colors apart.","腕の高さで合図が分かり、色を区別できなくても入港できます。"]);
notes('awning',
  ["Stretchers pass straight through. Fewer tavern tables mean less rent.","担架は通れますが、酒場の卓が減り家賃も下がります。"],
  ["One shout and the stools fold away. Usually every seat can be filled.","声が掛かれば椅子を片づけ、普段は満席にできます。"],
  ["A wider path leaves older passengers nowhere to rest.","道は広がっても、船を待つお年寄りの休む場所がありません。"],
  ["The alley leads straight to the clinic, clear of tavern tables.","裏道から診療所へ直行でき、担架が酒場を通らずに済みます。"]);
notes('mail',
  ["The mail boat pays rent on time. Produce boats go to the next port.","郵便船の賃料は期日通り。野菜の船は隣港に移ります。"],
  ["Dawn deliveries leave time to clear the quay before evening mail.","朝に野菜を下ろせば、夕方の郵便が届くまでに岸を空けられます。"],
  ["Produce prices hold steady. Stray letters need a hired boat.","野菜の値は安定しますが、残った手紙には別の船が要ります。"],
  ["Passing bags afloat gets letters to both households and vendors.","水上で郵袋を渡し、家々にも八百屋にも手紙が届きます。"]);
notes('boatyard',
  ["The freighter clears the channel. Fishmongers are asking Finn for their catch.","貨物船が航路を離れますが、魚屋がフィンに魚を催促しています。"],
  ["A hired hand watches the tide. As the ship floats clear, the skiff comes in.","雇った見張りが水位を見て、商船が浮いたら漁船と交代させます。"],
  ["Once Finn’s way is clear, the fishmongers disperse. The ship waits in the bay.","小舟の道を空けると魚屋は引き上げますが、商船は湾で待ちます。"],
  ["Timber goes into a second slip so each rope has its own run.","木材で隣にも船台を作り、二本の綱が別々に通ります。"]);
notes('auction',
  ["The owner has more time to claim the crate. It still takes up shelf space.","遅れた荷主にも猶予ができ、木箱は倉の一角を占めます。"],
  ["The inspector checks the seal. The claimant can describe the sample’s pattern.","封印を確かめて見本を取ると、名乗り出た人の話どおりの柄です。"],
  ["A bulk sale frees space. Owners must track down the buyer.","一括で売ると倉は空きますが、荷主は買い手を追うことに。"],
  ["Perishables go first. Keep the slips and charge only commission.","傷みやすい物から売り、控えを残して手数料だけ取ります。"]);
notes('credit',
  ["A shelf empties before the fish payments trickle in.","棚が一列空いたあと、魚代が少しずつ入ります。"],
  ["The cloth merchant releases the goods once a guarantor signs.","保証人の署名を受けて、布商が荷を渡します。"],
  ["Linen stays in storage. Island tailors wait in vain.","麻布は倉に残り、島の仕立屋は待ちぼうけです。"],
  ["Fresh fish comes back, but the boat waits for another weighing.","鮮魚は届きますが、船はもう一度計量を待ちます。"]);
notes('resin',
  ["The walkway stays dry. Ships wait in dock for supplies.","通路への油漏れは止まり、材料待ちの船は出られません。"],
  ["The hull seams hold. The oil still needs another container.","船の継ぎ目は塞がり、油は別の容器に移すことに。"],
  ["Wax seals the jars, leaving all the resin for the yard.","壺は蝋で封じ、松脂はすべて造船所に回します。"],
  ["The second batch covers both jobs with some left to sell.","二釜目で両方に足り、余りは売れます。"]);
notes('hay',
  ["Spreading hay cools it but squeezes out the carts.","草を広げると熱は引き、荷車の場所がなくなります。"],
  ["Families earn drying fees. The ground stays clear for carts.","家々には乾燥代が入り、地面は荷車に空けられます。"],
  ["Hot hay goes outside, costing the stables several feeds.","熱を持った草を外に出し、厩の餌が数食分減ります。"],
  ["Air flows under the racks. The groom needn’t turn the hay at midnight.","棚の下を風が通り、夜中に草を返さずに済みます。"]);
notes('kiln',
  ["Bakers sell by day. At night the smoke shuts every window.","昼はパンが売れても、夜は煙で窓を開けられません。"],
  ["Smoke clears the roofs. A fire lane runs beside the kiln.","煙は屋根を越え、窯の脇に防火の道もできます。"],
  ["Fuel lasts longer. Repair bricks arrive late.","薪は節約できても、壁を直す煉瓦は遅れます。"],
  ["Sorting old bricks for reuse keeps smoke off the street.","古い煉瓦を選んで使い直し、通りの煙が減ります。"]);
notes('mooring',
  ["The post holds, but ships must skirt the fresh fill.","杭は安定し、船は埋めたばかりの所を避けて接岸します。"],
  ["The boat stays if its neighbor gives up half a berth.","船は残れますが、隣の船が場所を半分譲ります。"],
  ["The stone holds. Two ships move to the outer bay.","石は安定し、二隻は湾の外へ移ります。"],
  ["Rings share the pull so three ships needn’t crowd one post.","鉄輪で力を分け、三隻が一本の杭に集中せずに済みます。"]);
notes('lodging',
  ["Stairs stay clear. The harbor pays for nightly cleaning.","階段は空き、夜ごとの清掃代は港が払います。"],
  ["Fishing families provide bedding and earn meal money.","漁師の家が寝具を足し、客から食事代も入ります。"],
  ["The inn is quiet. Sleep comes hard in damp cabins.","宿の前は静かでも、湿った船室では眠れません。"],
  ["A new row upstairs earns rent by the bunk.","二階に寝台が一列増え、一床ずつ宿代が入ります。"]);
notes('nursery',
  ["Helpers make the first bake. Public stores feed the children.","手伝いは朝一番の窯に間に合い、子どもの朝食は公倉から出ます。"],
  ["There’s care every day. Each parent on duty misses half a day’s work.","毎日預けられますが、当番は半日仕事を休みます。"],
  ["Families leave together. The bread boat waits.","家族そろって出かけられ、パンを運ぶ朝の船は待ちます。"],
  ["A low gate keeps children clear of the oven as they watch the kneading.","低い柵で火から離れ、子どもは窓辺からパン作りを見られます。"]);
notes('lostfound',
  ["The boot takes up a cubby while the claimants look for its mate.","もう片方を探しに戻る間、長靴が棚を一つふさぎます。"],
  ["The cobbler knows the stitches, freeing a locker.","靴屋が自分の縫い目に気づき、保管棚が空きます。"],
  ["Separate storage comes with a daily charge.","別に保管する分、毎日保管料がかかります。"],
  ["A witness at pickup means fewer fights at the counter.","受け取りに立会人を付け、窓口の言い争いが減ります。"]);
notes('tow',
  ["Both boats clear the rapids, nearly wearing through the towline.","二隻とも急流を越え、曳き綱は切れかけます。"],
  ["The rope holds. The second boat waits another trip.","綱はもちますが、二隻目は次の便まで待ちます。"],
  ["The rope is spared. The shore crew waits half a day for nothing.","綱は傷まず、岸で待つ人は半日を無駄にします。"],
  ["Boats take turns so the line no longer spans the bend.","順に引けば、曲がり角を綱でふさがずに済みます。"]);
notes('soundings',
  ["Both channel edges are mapped. Passing boats slow down.","深みの両端が分かり、通る船は徐行します。"],
  ["The deep course is known, but the fishing line is lost.","深い航路は見つかっても、釣り糸は戻りません。"],
  ["Skiffs keep sailing. Loaded ships seek another port.","小舟は通れますが、満載の船はほかの港へ向かいます。"],
  ["New depth tables help pilots spare crews a detour.","新しい水深表が水先人に渡り、船の遠回りが減ります。"]);
notes('driftwood',
  ["Whole logs stay in the bay. Crews must loosen ropes before sailing.","丸太を湾に留めるため、出船のたびに綱を緩めます。"],
  ["Skiffs race to clear the lane for a fee per log.","一本ごとに報酬が出るので、小舟が競って航路を空けます。"],
  ["Checking each brand before release slows clearance.","焼き印を確かめて渡すため、航路がなかなか空きません。"],
  ["The ebb carries logs aside, clearing the middle for boats.","引き潮が丸太を入江に運び、船は中央を通れます。"]);
notes('broker',
  ["Even small stalls can talk prices. The harbor pays the interpreter.","小さな店でも値段の相談ができ、通訳の給金は港が払います。"],
  ["Bulk deals close fast. Small traders can’t afford commission.","大口の商談は早くても、小商人には仲介料が重荷です。"],
  ["Buyers take samples. Filling a hold takes half a day longer.","客が見本を持ち帰り、船一杯そろえるのに半日余計にかかります。"],
  ["Both sides point to matching prices on the two lists and settle up.","売り手も買い手も、二枚の表で同じ値段を指して精算できます。"]);
notes('lime',
  ["Mortar dries fully. Carts take a longer route.","目地は乾ききり、荷車は遠回りになります。"],
  ["Wheels brush the screen and spare the wall.","車輪が仕切りをかするだけで壁は無事です。"],
  ["Cargo leaves on time. Another layer flakes off the wall.","荷は時間通りに出て、壁はもう一層はがれます。"],
  ["The wall dries fast at the cost of extra bags of sand.","壁が早く乾く分、細砂が数袋余計に要ります。"]);
notes('lettersack',
  ["Only the addressee hears each letter. Readers earn daily pay.","本人だけに読み聞かせ、読み手には日当が出ます。"],
  ["The curtain keeps people outside from hearing the letter.","幕の外まで手紙の中身が聞こえずに済みます。"],
  ["The boat leaves sooner. Replies wait another crossing.","船は代読を待たずに出られますが、返事は次の便になります。"],
  ["Readers also write replies, delaying the duty boat.","返事も代筆するため、当番の船は出発が遅れます。"]);
notes('curfew',
  ["The guard sees the pass and waves the cart through. Milk makes breakfast.","通行証を見せて門を抜け、朝食に牛乳が届きます。"],
  ["The milk arrives, but the side gate is one guard short.","牛乳は届いても、脇門の番が一人減ります。"],
  ["Night pay is saved. Several cans of milk turn sour.","夜勤代は浮いても、牛乳が数缶傷みます。"],
  ["The milk keeps on ice. The driver needn’t call for the guard.","保冷箱に牛乳を預ければ、御者は門番を呼ばずに済みます。"]);
notes('dice',
  ["Workers get their own pay, but the queue delays loading.","賃金は本人に渡りますが、列ができて船積みが遅れます。"],
  ["The two agree on repayment. The office can take payments again.","返済の話がまとまり、窓口で集金を再開できます。"],
  ["With the table gone there’s room to pass, but the two still dispute the debt.","卓をどけて通り道は空いても、借金のもめ事は残ります。"],
  ["Workers can lock up wages and collect them after their shift.","賃金に鍵を掛け、仕事帰りに受け取れます。"]);
notes('keys',
  ["The store stays locked until a witness arrives. Ships wait.","立会人が来るまで倉を開けられず、船は岸で待ちます。"],
  ["Each crew has its own door. No need to wait for every keeper.","班ごとに扉を任せ、全員を待たずに荷を出せます。"],
  ["One keeper opens every door without a second check.","一人でどの扉も開けられますが、ほかに確かめる人がいません。"],
  ["Each new keeper breaks the seal, leaving a record of every handover.","交代する人が自ら封を切り、受け取りの記録が残ります。"]);
notes('advance',
  ["Crews unload at full strength. Interest accrues daily.","人手がそろって荷を下ろせますが、毎日利息がつきます。"],
  ["Workers take grain home, emptying two rows of public stores.","働き手が穀物を持ち帰り、公倉が二列空きます。"],
  ["Pay matches each day’s work. Ships queue in the outer bay.","その日の仕事分だけ払い、湾の外に船の列が延びます。"],
  ["Deposits cover the gap. Booked ships compete with regulars for space.","手付金で不足を補い、予約船と常連が場所を取り合います。"]);
notes('bond',
  ["Lise crosses out the interest, leaving more cash each day.","リーゼが利息の行を消し、毎日手元に残るお金が増えます。"],
  ["The lender sends masons and shares repair costs instead of taking interest.","債権者が石工を送り、利息の代わりに堤の費用を分け持ちます。"],
  ["Cash stays available for labor and supplies. Daily interest continues.","工賃と材料費は残せますが、利息は毎日払います。"],
  ["Buyers settle the debt. Small boats give up berths.","買い手が港の借金を返す代わりに、小舟は場所を譲ります。"]);
notes('ration',
  ["Skiffs bring grain overnight for an extra fee per crossing.","小舟が夜通し穀物を運び、一便ごとに割増賃を払います。"],
  ["Portioning by household puts even cracked wheat to use.","世帯ごとに袋詰めし、割れた麦も料理に使えます。"],
  ["Public rations stretch further. Sailors without pots go hungry.","配給は足りますが、鍋を持たない船員は空腹のままです。"],
  ["Crews sail fed at the expense of next year’s seed.","当番はおなかいっぱいで出港できますが、来年まく種麦が減ります。"]);
notes('surplus',
  ["Families get seed, leaving fewer sacks for bakers.","家々に種麦を配り、パン屋の分が減ります。"],
  ["A visiting ship buys in bulk and empties the store.","よその船がまとめ買いして倉が空きます。"],
  ["Milling only sound grain helps flour keep longer.","良い麦を選んでひくと、粉が数日長もちします。"],
  ["As the grain sprouts, taverns place orders for malt.","発芽床を整えると、酒場から麦芽の注文が入ります。"]);
notes('shoal',
  ["The current cuts through the sand, wearing out baskets in the process.","流れが砂州を割り、竹籠がいくつも擦り切れます。"],
  ["The empty boat floats free. Passengers wade through mud.","空船は浮きますが、乗客は泥を踏んで渡ります。"],
  ["No digging wages to pay. The ferry stays tied up.","砂を掘る賃金は浮いても、渡し船は岸につないだままです。"],
  ["Mats guide the current to deepen the crossing over time.","沈めた木材に沿って水が流れ、渡し場が少しずつ深くなります。"]);
notes('tidewindow',
  ["Passengers catch the market. Late ships must refund the shipping fee.","客は開市に間に合い、遅れた荷の運賃は払い戻します。"],
  ["Goods arrive on time. Passengers miss the morning market.","荷は時間通りに入り、乗客は朝市を逃します。"],
  ["Skiffs hug the shore, leaving deep water for freighters.","小舟が岸沿いを走り、深みを貨物船に空けます。"],
  ["Ships queue by waterline. The last passengers miss their boat.","喫水順に並ぶため、最後の乗客は乗り遅れます。"]);
notes('capstan',
  ["The winch turns again, but each shift wears out a set of teeth.","巻き上げ機は動きますが、交代ごとに木の歯を取り替えます。"],
  ["The new teeth engage firmly. Workers can let go of the lever.","歯がしっかりかみ合い、長い棒を押さえずに済みます。"],
  ["The ship is empty. The porters’ shoulders are swollen.","荷は下りても、運んだ人の肩は腫れています。"],
  ["Oxen pull the ropes for a daily hire fee.","牛が綱を引き、港は毎日借り賃を払います。"]);
notes('heavyload',
  ["While Brant checks the sling, the next ship waits to unload.","ブラントが吊り綱を調べている間、後続の船は荷下ろしを待ちます。"],
  ["Two slings share the weight and land the stone lion safely.","二本の綱で重さを分け、石の獅子が無事に着地します。"],
  ["The old sling will still do for light cargo. Heavy lift fees are refunded.","古い綱で軽い荷は吊れますが、重い荷の料金は返します。"],
  ["The lion rolls ashore. The new ramp can take the next load.","獅子をころで運び、次の荷にも新しい坂を使えます。"]);
notes('recruits',
  ["The late shift fills up. The kitchen needs extra rice.","夜番がそろい、炊く米が余計に要ります。"],
  ["Shopkeepers can stand watch, but the road crew falls short.","店主も当番に出られますが、道を直す人が足りません。"],
  ["Skilled hands guard the yard and mend doors for cash each day.","熟練者は見張りも戸の修理もでき、賃金は現金払いです。"],
  ["Volunteers take quay shifts. Even the last boat has someone to meet it.","岸の当番が決まり、夜の船も迎えられます。"]);
notes('volunteers',
  ["Marelle leads the street watch. Night crews find their own berths.","マレルが街を巡り、夜の船は自力で泊地を探します。"],
  ["Calls at sea get an answer. The far end of the street goes unpatrolled.","海の呼び声には応えられますが、通りの端は見回れません。"],
  ["Both lamps burn. Sea and street each have a crew.","二つの灯がともり、海にも街にも人がつきます。"],
  ["One crew up high can see both the street and the bay.","高台なら一班で通りも湾も見渡せます。"]);
notes('missingnets',
  ["Stolen nets are harder to move. Carts clog the exit.","盗んだ網は持ち出しにくくなり、出口に荷車が詰まります。"],
  ["Tips reach the watch and the nets come back one by one.","詰所に情報が入り、網が一つずつ戻ります。"],
  ["Finn can sail as usual. Public stores must replace the nets.","フィンは漁に出られますが、公倉の網を補充する必要があります。"],
  ["Knots identify the owner, even on old nets.","古い網でも結び目から持ち主が分かり、返せます。"]);
notes('spotcheck',
  ["Less smuggled cargo gets through. Finn is still waiting his turn.","隠し荷は減っても、フィンの順番はまだです。"],
  ["Empty baskets pass fast, hiding anything under a false bottom.","空籠は早く通り、二重底の荷は見つかりません。"],
  ["Only the crates picked by lot come off the ship. No one jumps the queue.","くじに当たった箱だけ下ろし、割り込みもできません。"],
  ["The extra desk brings in fees. Small operators call it unfair.","別窓口で料金が入りますが、小舟の船主は不公平だと訴えます。"]);
notes('anchorage',
  ["Each chain has room to swing, marked by posts on the bottom.","海底に目印を立て、錨鎖ごとに回る余地ができます。"],
  ["Divers untangle the chains and charge by the ship.","潜り手が鎖をほどき、一隻ごとに料金を取ります。"],
  ["Ships can swing freely. Late arrivals anchor outside the bay.","船が向きを変えられる分、後着の船は湾の外へ回ります。"],
  ["No need to let out a long chain. Each boat pays to tie up at a buoy.","長い鎖が要らず、浮標につなぐたびに料金が入ります。"]);
notes('lighter',
  ["Finn helps transfer cargo. Several sacks tear in transit.","フィンが積み替えを手伝い、運ぶ途中で麻袋が何枚か破れます。"],
  ["Heavy crates go into storage first. The ship rides high enough to dock.","重い箱を先に倉に入れると、船が浮いて自力で接岸できます。"],
  ["The shoal clears, but the harbor must refund the freight.","浅瀬は空き、受け取った運賃は返します。"],
  ["The ship stays in deep water. Smaller boats ferry cargo from the wharf.","大船は深みに残り、桟橋から小舟が荷を運びます。"]);
notes('convoy',
  ["The skiffs keep up. The leaders miss the fair wind.","小舟が追いつく間に、先頭は追い風を逃します。"],
  ["The salt ship keeps up, giving the sailmaker time to mend the old sail.","塩船は遅れずに済み、帆職人もゆっくり元の帆を直せます。"],
  ["The convoy keeps time. The salt ship loses its escort.","船団は定刻通り、塩船には護衛がつきません。"],
  ["Fast and slow ships have cover. Both crews need wages.","速い船にも遅い船にも護衛がつき、二班分の給金が要ります。"]);
notes('fishrun',
  ["Baskets fill up. Passing ships wait a tide.","魚籠は満ち、通りがかりの船は一潮待ちます。"],
  ["Traffic hugs the bank and nets stay in deep water.","船は岸沿いに走り、網は深みに残せます。"],
  ["The channel is clear, but the fish slip past the nets.","航路は空きますが、魚は網を逃れます。"],
  ["Buyers ashore take whole netfuls. Boats needn’t stop to sort the catch.","岸で網一杯ずつ買い取るので、船を止めて魚を選り分けずに済みます。"]);
notes('splitlot',
  ["Space opens up. Each shop absorbs a small loss.","倉が空く代わりに、各店が損を少しずつ負担します。"],
  ["Every intact glass is saved. The next crate waits.","無傷のグラスを一つずつ選り出す間、次の箱は順番待ちです。"],
  ["The money comes back. Six shops have no glasses to sell.","代金は戻りますが、六軒とも売るグラスがありません。"],
  ["The glassworks buys the shards. Whole glasses go out in separate lots.","破片は炉場が買い取り、無傷のグラスは詰め直して各店に届けます。"]);
notes('turnstile',
  ["Stubs can’t be reused. The queue reaches the boat.","半券の使い回しは止まり、列は船まで延びます。"],
  ["Siblings enter together, bringing more families to the ticket office.","姉弟が一緒に入れるので、子連れの家族も切符を買います。"],
  ["The crowd disperses, taking ticket revenue with it.","混雑は解け、切符の売り上げは減ります。"],
  ["One turn per ticket saves staff from chasing gatecrashers.","切符一枚で一回転し、係が人を追わずに済みます。"]);
notes('parade',
  ["Marelle gets her parade. Carts wait for the last marcher.","マレルは念願の行進を迎え、荷車は最後尾が通るまで待ちます。"],
  ["Horses move again. Children miss the drums.","馬は進みますが、子どもは太鼓を聞けません。"],
  ["Spectators line the bank. Carts keep their usual route.","堤で行進が見られ、荷車もいつもの道を使えます。"],
  ["Seats clear a lane and ticket sales help pay for the festival.","車道が空き、席料で祭りの出費を補えます。"]);
notes('stables',
  ["With horses fenced off, vendors dare set out fish baskets.","馬と柵で隔てられ、魚屋が安心して籠を並べられます。"],
  ["Handlers meet the carts for wages each shift.","荷馬を引いて荷車を迎える係に、交代ごとに賃金を払います。"],
  ["The street is quiet. Freight travels farther.","街は静かになり、荷物の移動距離が延びます。"],
  ["The horses have a place to wait for the carts. They’ll need feed every day.","荷馬に荷車を待つ場所ができ、毎日まぐさが要ります。"]);
notes('charter',
  ["The ship sails on time. Public stores supply the two missing cartloads.","不足した荷車二台分を公倉から出し、船は定刻に出ます。"],
  ["The next port fills the hold and shares the proceeds.","隣港が空いた船倉を埋め、収入を分け合います。"],
  ["No need to fill the hold, but each crate costs more to ship.","満載を待たずに済み、箱ごとの運賃は上がります。"],
  ["With a load for the return trip, the shipowner quotes one round-trip price.","帰り荷があるので、船主が往復まとめて値をつけます。"]);
notes('granary',
  ["Fixed crates keep beans from spilling on the slope.","荷台に箱を固定し、坂でも豆がこぼれません。"],
  ["Drivers pay for spills. Fewer will take the hill.","こぼした分は御者が弁償するため、坂を上る車が減ります。"],
  ["Salt can take the jolts. Sacks left behind get in the way of unloading.","塩は崩れずに運べますが、残った豆袋が荷下ろしを妨げます。"],
  ["Neighbors earn money gathering spills. Broken beans feed horses.","近所の人が豆拾いで稼ぎ、割れた豆は馬の餌になります。"]);
notes('canal',
  ["Ships pay once. The locks split the proceeds by ticket.","船は一度だけ払い、二つの水門で券を照合して分けます。"],
  ["Skiffs pay less. Large ships stop to have their width measured.","小舟は安くなり、大船は幅を測るために止まります。"],
  ["Ships use the canal. The harbor covers downstream wages.","運河を通る船が増え、下流の係の給金は港が補います。"],
  ["The guild pays for repairs and sends its own ships through first.","商会が修理代を出し、身内の船を先に通します。"]);
notes('saltpan',
  ["Workers can invest in stone pools. The first salt stays here.","安心して石の池を直せるようになり、初物の塩は港に残ります。"],
  ["Both parties sell salt, but every division starts a dispute.","双方に売る塩ができても、分けるたびに量でもめます。"],
  ["Rent is saved. Salt has to come from elsewhere.","賃料は浮き、塩は別の所から仕入れます。"],
  ["Each family tends a pool. All share the new banks.","各戸が一池ずつ受け持ち、新しい畦は共同で使います。"]);
notes('drywall',
  ["Long ships can berth. Half the clam flats disappear.","長い船が着ける代わりに、貝の干潟は半分になります。"],
  ["A longer wall lets gatherers fill their baskets every day.","石垣を遠回りさせれば、貝掘りは毎日籠をいっぱいにできます。"],
  ["The flats stay open. The old bank keeps crumbling.","干潟は開いたまま、古い岸は崩れ続けます。"],
  ["High tides feed the inner pool. Clam growers pay rent for it.","満潮で水が入り、貝の養殖業者が内池を借ります。"]);
notes('foundry',
  ["Sparks land on bare ground. Families must move.","火の粉は空き地に落ちますが、住人は引っ越します。"],
  ["Tile stops the sparks so families can stay.","瓦が火の粉を防ぎ、住人はそのまま暮らせます。"],
  ["The foundry saves fuel but must pay for late deliveries.","燃料代は浮きますが、鉄製品の納期に遅れると賠償が要ります。"],
  ["Orders continue. Buckets and hoses wear out fast.","注文は断らずに済みますが、桶と麻のホースが早く傷みます。"]);
notes('apprentice',
  ["Brant teaches in person. The harbor covers tuition.","ブラントが直接教え、月謝は港が負担します。"],
  ["Everyone gets a turn. Tools are counted each shift.","全員が実習でき、交代ごとに道具を数えます。"],
  ["Fees repair the slip. Poorer children take their tools home.","授業料で船台を直し、払えない子は道具を抱えて帰ります。"],
  ["Trainees return from sea able to make small repairs.","船上で腕を磨き、戻る頃には小さな修理ができます。"]);
notes('boundary',
  ["With markers in place, both doorsteps move back a pace.","境の印を打ち、両方の戸口が一歩ずつ下がります。"],
  ["Doors slide along the wall so delivery carts needn’t stop.","戸が壁沿いに動き、配達の車が止まらずに済みます。"],
  ["The road clears. Families who lost doors object.","道は空き、戸を外された家から不満が出ます。"],
  ["Rented space is marked out. Wide carts still detour.","戸口の貸し区画を定めても、幅広の荷車は迂回します。"]);
notes('infirmary',
  ["The worst cases get beds. More bandages are needed.","重傷者が入院し、包帯を余分に用意します。"],
  ["One bed is held for the neighborhood. An injured sailor still waits aboard.","住民の寝台を確保し、負傷者が一人船で待ちます。"],
  ["Medicine is funded. The doctor can see another group.","薬代のめどが立ち、医師がもう一組診られます。"],
  ["Minor cases move to the tent. The window beds are free for emergencies.","軽傷者を新棟へ移し、窓際の寝台を急患に空けます。"]);
notes('insurance',
  ["Every ship gets a share. The harbor covers the shortfall.","全船に行き渡り、不足分は港が立て替えます。"],
  ["Small boat owners need fewer repair supplies. Big ships stay in port.","小舟の修理材の負担が減り、大船はまだ停泊します。"],
  ["Owners start work, using up nearly all the public planks.","船主は修理に着手し、公倉の板は底をつきます。"],
  ["Large ships pay extra. Owners protest the new rate.","大船が余計に払い、船主から高すぎると声が上がります。"]);
notes('reserve',
  ["Old grain goes first. Transfer carts crowd the unloading yard.","古い穀物から出し、積み替えの車が荷下ろし場を占めます。"],
  ["Kitchens use the older grain and fresh rice takes its place.","厨房が古い穀物を引き取り、新米が倉に入ります。"],
  ["Stores stay open, but sampled sacks won’t keep long.","倉は閉めずに済みますが、開封した袋は長もちしません。"],
  ["Fill from above and the oldest grain slides out first.","上から袋を足すと、一番古い穀物が下から出ます。"]);
notes('charts',
  ["Ivo marks the reef on each ship’s chart. The harbor pays for ink and paper.","イーヴォが各船の海図に礁を記し、紙と墨は港が持ちます。"],
  ["Crews hand in their old charts and wait for the new ones.","古い海図を返した船は、新しい海図が届くのを待ちます。"],
  ["Passing crews copy the position. Outlying islands get no word.","寄港船は位置を写せても、離島の船には伝わりません。"],
  ["The surveyors redraw the reef line. Chart sales cover their costs.","礁の線を描き直し、海図の売り上げで費用を回収します。"]);
notes('relay',
  ["The light stays lit. The keeper earns double for each extra night.","灯を絶やさずに済み、灯台守には残った夜ごとに倍の手当が出ます。"],
  ["Island hands rotate in so the keeper can finally come ashore.","島の熟練者が交代で来て、灯台守がようやく岸へ戻れます。"],
  ["A skiff brings the keeper back. The lamp burns two jugs a night.","小舟が灯台守を連れ帰り、大灯は一晩に油を二壺使います。"],
  ["The crews meet halfway, sparing the relief boat a full trip.","二班が途中で落ち合い、迎えの船は全行程を走らずに済みます。"]);
notes('salvage',
  ["Divers take copper. The rest goes to stores, costing the harbor a commission.","潜り手に銅を渡して残りを倉へ。港は手数料を取り損ねます。"],
  ["The diver and shipowner split the proceeds. The harbor gets the hall rent.","両者が帳場で代金を分け、港には場所代が入ります。"],
  ["The mark proves ownership. Divers won’t go back down to clear the channel.","刻印が持ち主の証しとなり、潜り手は航路の片づけを断ります。"],
  ["Copper goes to the yard. The salvage boat keeps clearing the channel.","銅は造船所に渡り、引き揚げ船は航路の片づけを続けます。"]);
notes('tariff',
  ["More goods move, but both ports collect less tax.","荷の往来は増え、両港の税収は減ります。"],
  ["Only verified local goods get a stamp. Imports still pay duty.","産地を確かめて押印し、よその品には従来通り課税します。"],
  ["Old duties stay. Passing ships take the offshore route.","税は従来通りで、通過する船は沖を回ります。"],
  ["One inspector from each port clears cargo in a single stop.","両港から一人ずつ派遣し、一度の停船で検査が済みます。"]);
notes('subsidence',
  ["The footing holds. Crates travel farther from the quay.","沈下は止まり、離した箱を運ぶ手間が増えます。"],
  ["Filling the gaps lets cranes work by the edge again.","隙間が埋まり、クレーンをまた岸際に寄せられます。"],
  ["Loading continues as the water mark climbs the gauge.","荷役は続き、物差しの水跡が上がり続けます。"],
  ["Heavy carts avoid the wall. Pontoon rent is due daily.","重い荷車は岸壁を避け、浮き台の賃料が毎日かかります。"]);
notes('pension',
  ["Finn brings the old crew rolls. The veteran is owed back pay.","フィンが持ってきた古い船員簿で、追加の支給額が分かります。"],
  ["Less time and money go to records. Veterans feel shortchanged.","調査の手間と費用は減りますが、古参には少なすぎます。"],
  ["Monthly rice rations leave little grain in storage.","毎月米を支給すると、倉に残る穀物はわずかです。"],
  ["Veterans earn wages teaching docking and plank repairs.","古参が給金を受け取り、接岸と板の修理を教えます。"]);
notes('archive',
  ["Copies get their own shelf. Debtors’ names stay in the originals.","写し専用の棚を設け、借り手の名は原簿だけに残します。"],
  ["A clerk turns the pages. Poorer families can’t afford to look up their ships.","係が付き添い、貧しい家族には調査料が払えません。"],
  ["Families get the sailing dates. The office pays for each search.","家族は日付を知ることができ、帳場は調査の賃金を払います。"],
  ["Open books give everyone access and revive old debt disputes.","誰でも原簿を読めるようになり、昔の借金でもめ始めます。"]);
notes('council',
  ["Every street gets a turn. Handovers require extra clerks.","どの通りにも順番が来て、引き継ぎには書記を増やします。"],
  ["Someone speaks for the island supply crews. The neighbors still have to wait.","島の補給船の声は届きますが、地元の住民はまだ順番待ちです。"],
  ["A shipping house rents the seat. Someone puts in a word at inspections.","船会社が席を借り、積み荷の検査に口利きを頼む人が現れます。"],
  ["People without a seat can file joint petitions.","席のない人も連名で意見を届けられます。"]);
notes('overtime',
  ["Night pay is saved. The big ship waits outside.","夜勤手当は浮き、大船は沖で待ちます。"],
  ["Every shift has a rigger on hand, and everyone gets time off.","各班に吊り上げの熟練者が残り、休みも取れます。"],
  ["Those who stay earn double. The big ship unloads on schedule.","残る人は倍の賃金で、大船は予定通り荷を下ろせます。"],
  ["Relief hands know the ropes. Whole crews can rest without delaying ships.","代番が綱の結び方を覚え、一班丸ごと休んでも船は遅れません。"]);
notes('waste',
  ["Slag saves stone. The screening cart blocks half the road.","石は節約でき、ふるい車が道の半分をふさぎます。"],
  ["The beach stays clean. Each boatload costs a hauling fee.","浜に黒い滓は残らず、一船ごとに運賃がかかります。"],
  ["The wall stops fragments, but neighbors still breathe dust.","低い壁で破片は止まっても、近所には粉塵が届きます。"],
  ["Recovered iron makes fasteners. Selling half helps pay for the furnace.","残った鉄で留め具を作り、半分売って炉の費用に充てます。"]);

return Object.freeze({extra, text});
});
