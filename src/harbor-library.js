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
function text(id, lang) {
  if (lang !== 'en' && lang !== 'ja') return null;
  const pair = translations.get(id);
  return pair ? pair[lang] : null;
}

translate('tower',
  copy('Stone Ferry','Stone for Starcrown Point sits on the quay. Ivo’s ferry still has passengers to carry.','Ship all the stone','Build a hoist','Keep the ferry','Split the runs'),
  copy('灯台の石材','星冠岬の灯台の石が岸に積まれ、イーヴォの渡し船には乗客も待っている。','石を満載する','吊り台を組む','客船のまま使う','客と石で便を分ける'));
translate('pilot',
  copy('Pilots on Duty','The tide lantern by Starcrown Point reef is glowing. Who will stand watch?','Send more pilots','Rotate pilots','Keep shifts','Cover fog runs'),
  copy('水先人の当番','星冠岬の暗礁で潮灯が光り始めた。誰が見張りに立つ？','水先人を増やす','交代で案内する','当番はそのまま','霧の日も案内する'));
translate('warehouse',
  copy('Packed Storehouse','Salt sacks and crates spill out under the awning.','Open a new store','Expand by section','Put off repairs','Clear it at night'),
  copy('満杯の倉庫','塩袋と木箱が軒下まであふれた。','倉庫を新設する','区画ごとに広げる','改修を見送る','夜に片づける'));
translate('merchant',
  copy('Night Arrival','A returning trader wants supplies and a berth set aside.','Book a night berth','Take a small load','Decline bulk cargo','Stagger arrivals'),
  copy('夜着の商船','帰港する商船から、物資と泊まる場所を押さえてほしいと頼まれた。','夜の岸壁を空ける','少量だけ受ける','大口は断る','帰港をずらす'));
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
  copy('Grain for Timber','A grain dealer offers grain for ship planks.','Trade for grain','Pay in labor','Pass on the deal','Resupply both ways'),
  copy('穀物船の取引','穀物商が船板と穀物を取り替えたいという。','穀物と交換する','働いて支払う','取引を断る','互いに補給する'));
translate('clinic',
  copy('Lamplit Clinic','After the storm, the clinic on Wickberry Row is nearly out of medicine.','Open at night','Seek volunteers','Emergencies only','Free mobile clinic'),
  copy('灯下の診療所','嵐のあと、ウィックベリー通りの診療所は薬が底をつきかけている。','夜も診る','手伝いを募る','救急だけ受ける','無料で巡回する'));
translate('buoy',
  copy('Buoy Adrift','The tide swept a buoy off the old channel.','Reset the buoy','Rig a spare light','Warn from shore','Mark both lanes'),
  copy('流された浮標','潮が古い航路の浮標を押し流した。','元に戻す','仮の灯りを置く','岸から知らせる','二航路に印を置く'));
translate('dock',
  copy('Damp Pier','Brant tapped the planks at Bellwake Quay. Several sounded hollow.','Replace planks','Rig a footbridge','Limit traffic','Fix main path first'),
  copy('湿った桟橋','ブラントがベルウェイク埠頭の古板を叩くと、何枚かは空洞の音がした。','板を張り替える','仮橋を架ける','通行を制限する','本道から直す'));
translate('school',
  copy('Tide Lessons','Fishers’ children want to learn charts and tides.','Start classes','Rotate captains','Give out atlases','Teach on board'),
  copy('潮の教室','漁師の子たちが海図と潮の読み方を習いたがっている。','教室を開く','船長が交代で教える','図帳を配る','船上で教える'));
translate('tax',
  copy('Harbor Dues','Traders and fishers disagree over a temporary toll.','Post a flat rate','Cut return fees','Collect later','Set tiered rates'),
  copy('臨時の入港税','商人と漁師で臨時の入港税に賛否が分かれた。','定額を公示する','帰港時は軽減する','徴収を延ばす','段階制にする'));
translate('coldstore',
  copy('Thawing Icehouse','Worn seals put the catch at risk of spoiling.','Fix the seals','Set aside a bay','Sell out first','Share nearby space'),
  copy('氷室の隙間','戸の目張りが剥がれ、魚が傷みそうだ。','氷室を直す','予備の場所を取る','先に売り切る','隣の倉庫を借りる'));
translate('fire',
  copy('Fire Drill','Warehouse hands ask to practice fighting fires.','Drill all day','Train in teams','Hand out rules','Run night checks'),
  copy('消火訓練','倉庫の荷役人たちが消火の練習をしたいという。','終日訓練する','班ごとに練習する','心得を配る','夜に見回る'));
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
  v('拍卖改摇旗',0,2,{stock:1},{sail:2,order:2,money:-1},'船听清了，棚后看不见旗的买家少了。'),
  v('雾中停拍',0,2,{},{sail:2,trust:1,money:-2},'留钟给船报信，鱼市退还摊费。'),
  v('错时开拍',1,3,{money:1},{money:2,order:2,sail:-1},'鱼卖得齐，早船得等尾钟过后再走。')],
  copy('Twin Bells','Boats in the fog weigh anchor at the fish auction bell.','Cast a deeper bell','Use auction flags','Halt fog auctions','Stagger the bells'),
  copy('二つの鐘','魚の競りの鐘で、霧の中の船まで錨を上げた。','低い鐘を鋳る','競りは旗で合図','霧の日は競り休み','鐘の時刻をずらす'));

event('well','井边长队','service','水手把桶排到巷口，玛蕾还没打到和面的水。',[
  v('接管到船边',2,3,{money:3,stock:2},{works:3,sail:2,trust:1},'船在岸边接水，巷里的井空了出来。'),
  v('清早留给居民',0,2,{},{trust:3,order:1,sail:-1},'早炉赶上了，早船得晚些走。'),
  v('按桶收钱',0,3,{},{money:2,order:1,trust:-2},'队伍短了，面包也涨了价。'),
  v('雇车送水',0,2,{money:2},{sail:2,trust:2,stock:-1},'船和铺子都能开工，周转桶却一直在外头。')],
  copy('Well Queue','Sailors line the alley with pails. Marelle still needs water for her bread.','Pipe to the quay','Locals at dawn','Charge per pail','Hire water carts'),
  copy('井戸の列','船乗りの桶が路地を埋め、パン屋のマレルはまだ水をくめない。','岸まで管を引く','朝は住民優先','桶ごとに課金','水売りを雇う'),{route:'service'});

event('swing','桥下等潮','works','运菜车刚上转桥，桥下的高桅船就吹响了哨子。',[
  v('换快转齿轮',2,3,{money:3,stock:2},{works:3,sail:3,order:1},'桥转得快，船车都赶得上早市。'),
  v('按刻开桥',1,3,{money:1},{order:2,sail:2,trust:1},'车夫照钟点赶路，不再和船抢道。'),
  v('早市不开桥',0,2,{},{stock:2,trust:1,sail:-2},'鲜菜及时入库，高桅船等下一潮。'),
  v('收加急过桥费',0,2,{},{money:3,sail:1,trust:-2},'船主掏钱就能先过，菜车只好绕远。')],
  copy('Swing Bridge','A tall ship whistles as a produce cart rolls onto the bridge.','Fit faster gears','Time openings','Keep market access','Sell priority'),
  copy('旋回橋','野菜の荷車が橋に乗った途端、帆柱の高い船が笛を鳴らした。','歯車を替える','定時に開ける','朝市の間は閉める','有料で船を優先'),{min:{sail:16},enter:'two'});

event('dye','染坊相中河口','trade','蓝布商想租下河口。洗衣妇指了指下游的白床单。',[
  v('整岸出租',0,3,{},{money:3,works:1,trust:-2},'商人铺了石岸，居民只好去上游洗衣。'),
  v('合建沉淀池',2,3,{money:3,stock:1},{works:3,money:2,trust:2},'染水留在池里，白床单仍在河边晒。'),
  v('留作公用洗场',0,2,{money:1},{trust:3,order:1,money:-1},'居民轮流用洗台，清沟钱由港里出。'),
  v('只租晒布架',1,2,{stock:2},{money:2,works:1,trust:1},'布在别处染好，带来这里只借海风。')],
  copy('Indigo Offer','A dyer wants the river mouth. A washer points to white sheets downstream.','Lease the bank','Build settling tanks','Keep public wash','Rent drying racks'),
  copy('藍染めの誘い','染物屋が河口を借りたいという。洗濯中の女が下流の白いシーツを指した。','岸を丸ごと貸す','沈殿池を共に造る','洗い場を残す','干し台だけ貸す'),{route:'trade',once:true,enter:'single'});

event('rats','破袋的谷子','storage','猫追到粮堆底下，守仓人这才看见一串漏下来的谷粒。',[
  v('垫高粮架',1,3,{stock:2,money:1},{works:2,stock:3,order:1},'粮袋离地，架底的鼠道也看得清了。'),
  v('雇人守夜',0,2,{},{stock:2,order:2,money:-1},'夜班逐堆查漏，工钱按夜结。'),
  v('破袋折卖',0,2,{},{money:2,trust:1,stock:-2},'挑净的散粮便宜卖给居民，仓里余粮少了。'),
  v('借空船存粮',0,3,{money:1},{stock:3,trust:1,sail:-1},'粮袋保住了，借来的船不能接活。')],
  copy('Grain Trail','A cat dives under the sacks. The keeper spots a trail of grain.','Raise the racks','Pay night guards','Sell loose grain','Store on boats'),
  copy('こぼれた穀物','猫が袋の下に潜り、倉番は点々と落ちた穀物に気づいた。','棚を高くする','夜番を雇う','ばらで安く売る','空き船に積む'));

event('twins','同名两条船','order','两位船长都说自己开的是白鸥号，提货人只带了一张单。',[
  v('给船头钉号牌',1,3,{money:2,stock:1},{order:3,sail:2,works:1},'验号就能放行，岸上也挂起了对照牌。'),
  v('请老水手认船',0,2,{money:2},{trust:2,order:2,sail:1},'老人认得旧帆上的补丁，提货人找对了船。'),
  v('扣货等回信',0,2,{},{stock:1,order:2,sail:-2},'货留在库里，船得等货主回话。'),
  v('收押金先放船',0,2,{},{money:1,sail:3,order:-1},'只收一笔保管费，错领的货要追到外港。')],
  copy('Two White Gulls','Two captains claim the White Gull. The agent has one slip.','Number the bows','Ask old sailors','Hold the cargo','Take a deposit'),
  copy('二隻の白鴎丸','船長が二人とも白鴎丸を名乗った。荷受人の伝票は一枚だ。','船首に番号を打つ','古参に見分けてもらう','返事まで荷を留める','保証金で出港を許す'));

event('mirror','窗上假灯','rescue','西楼新装的玻璃映着灯塔，夜船朝着石滩拐了弯。',[
  v('加装百叶窗',1,3,{money:2,stock:1},{works:2,sail:3,trust:1},'叶片挡住横光，楼里仍能开窗。'),
  v('夜里挂帆布',0,2,{stock:1},{sail:2,order:1,trust:-1},'石滩暗了，整楼也闷得睡不着。'),
  v('封西湾夜航',0,2,{},{order:3,trust:1,sail:-2},'巡夜人守住湾口，晚船抛锚等天亮。'),
  v('派艇举红灯',0,3,{money:1},{sail:3,order:2,stock:-1},'小艇守在滩前，每晚添一壶灯油。')],
  copy('False Beacon','New windows reflect the beacon. A boat turns toward the rocks.','Fit shutters','Hang canvas','Close bay at night','Send a lantern boat'),
  copy('窓のにせ灯台','西館の新しい窓に灯台の光が映り、夜船が岩場へ舵を切った。','よろい戸を付ける','夜は帆布で覆う','西湾の夜航を止める','赤灯の舟を出す'),{once:true,enter:'two'});

event('steps','没水的石阶','works','涨潮淹了末三级台阶，搬运工正踩着倒扣的鱼筐上岸。',[
  v('铺浮动踏板',2,3,{stock:3,money:1},{works:3,sail:2,trust:2},'踏板随潮升降，搬运工一步跨上岸。'),
  v('钉扶手刻水线',1,2,{stock:1},{works:2,order:2,trust:1},'手有了抓处，也看得出水下还有几级。'),
  v('等退潮再卸',0,2,{},{order:2,trust:1,sail:-1},'不用再踩鱼筐，船却得多靠半晌。'),
  v('雇人下水接货',0,2,{},{sail:2,trust:2,money:-2},'搬运工涉水接货，工钱由港里付。')],
  copy('Sunken Steps','The tide covers three steps. Porters climb ashore on upturned baskets.','Lay floating steps','Fit marked rails','Wait for low tide','Hire wading crews'),
  copy('沈む石段','満潮で下三段が沈み、荷担ぎが伏せた魚籠を踏んで上がる。','浮き板を渡す','目盛り付きの手すり','干潮まで待つ','荷受け人を雇う'),{max:{works:18}});

event('supper','迟到的晚饭','service','夜班卸完最后一箱，街上只剩酒馆厨师在刷锅。',[
  v('包下夜宵',0,3,{money:2},{trust:3,sail:2,stock:-1},'夜班吃饱了接着卸船，大麦从港仓出。'),
  v('砌公用灶',2,3,{stock:2},{works:2,trust:3,order:1},'各班轮流用灶，货堆旁的野火也灭了。'),
  v('饭前收工',0,2,{},{trust:2,order:1,sail:-2},'人人赶上热汤，晚船要等明早。'),
  v('出租夜市摊位',1,3,{money:1},{money:2,trust:2,order:-1},'饭香引来了客人，摊桌也占了卸货道。')],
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
  v('搭棚办批市',2,3,{stock:3,money:1},{money:3,works:2,sail:1},'棚下能整批成交，货船卸完就走。')],
  copy('Pepper Rent','A trader opens a box of pepper. Will it cover the first rent?','Take pepper','Offer tastings','Cash rent only','Build a bulk market'),
  copy('胡椒で店賃','商人が胡椒の小箱を開いた。初回の店賃はこれでどうかと。','品で受け取る','試食屋台を出す','現金だけ受ける','卸売の小屋を建てる'),{route:'trade'});

event('scale','秤下的铜片','order','卖虾的姑娘扫出一片铜，公秤的指针忽然回到了零。',[
  v('重做封秤台',1,3,{money:2,stock:2},{works:2,order:3,trust:2},'秤座封死，买卖双方都看得见指针。'),
  v('摊主轮流监秤',0,2,{},{order:2,trust:2,money:-1},'看秤的摊主少做半天生意，减一半摊费。'),
  v('封秤查旧账',0,2,{},{order:3,trust:1,sail:-2},'旧单能追查，等过秤的货堵在船头。'),
  v('增设收费复秤',1,3,{money:2},{money:2,order:2,trust:-1},'复秤有专人，小贩嫌一筐虾要称两回。')],
  copy('Rigged Scales','A shrimp seller sweeps out a copper shim. The needle slips back to zero.','Seal the base','Rotate witnesses','Stop and audit','Sell second checks'),
  copy('秤の下の銅片','エビ売りの娘が銅片を掃き出すと、共同秤の針がゼロに戻った。','台座を密閉する','店主が交代で立会う','秤を止めて調べる','有料で量り直す'),{once:true,enter:'single'});

event('gutter','咕噜响的暗沟','works','杂货铺门前冒起一串泡，沟口吐出半张旧渔网。',[
  v('揭板清淤',0,3,{money:2},{works:3,trust:2,sail:-1},'铺前水退了，卸货车得绕开沟槽。'),
  v('装提篮滤网',2,3,{stock:2},{works:3,order:2,stock:1},'提篮捞得出杂物，也收回不少麻绳。'),
  v('封沟架泵',0,2,{},{trust:2,sail:1,money:-2},'路面能走车了，水泵按天收租。'),
  v('请铺主轮捞',0,2,{stock:1},{works:1,order:2,trust:-1},'钩子挂在门边，轮到谁谁就得晚开门。')],
  copy('Bubbling Drain','Bubbles rise by the grocer’s door. Half a net pops out of the drain.','Dig out silt','Fit basket traps','Rent a pump','Rotate shop crews'),
  copy('泡立つ側溝','雑貨屋の前で泡が立ち、排水口から古い網が半分飛び出した。','蓋を開けてさらう','ごみ受けを付ける','ポンプを借りる','店主が交代ですくう'),{max:{works:22}});

event('flags','褪色的旗','rescue','旗手举起两面晒白的旗。海上看去，进港和停船一个样。',[
  v('换成条纹旗',1,3,{stock:2},{sail:3,order:2,trust:1},'远处也分得清横条和竖条。'),
  v('配哨报数',0,2,{money:1},{sail:2,order:2,trust:-1},'船家听得懂，岸边的孩子却被吵醒。'),
  v('逐船喊话',0,2,{},{order:2,trust:1,sail:-2},'等船靠近才喊得清，后船排到了湾外。'),
  v('架双臂信号杆',2,3,{money:3,stock:2},{works:3,sail:3,order:2},'两臂高低错开，不辨颜色也能进港。')],
  copy('Faded Flags','Sun bleached both flags. From sea, enter and stop look alike.','Sew striped flags','Add whistle codes','Hail boats in turn','Build a semaphore'),
  copy('色あせた旗','旗手の両手に白く焼けた旗。沖からは入港も停止も同じに見える。','縞の旗に替える','笛の数で伝える','一隻ずつ呼ぶ','腕木信号機を建てる'));

event('awning','酒馆的长凳','order','酒客把长凳挪到了街上，抬担架的人在拐角卡住了。',[
  v('划出救急道',0,3,{stock:1},{order:3,trust:2,money:-1},'担架直过，酒馆少摆几桌，租金也降了。'),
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
  v("延长认领期",0,3,{},{trust:3,order:1,stock:-1},"迟来的船主还有机会，箱子却占着货位。"),
  v("凭印拆箱",1,2,{money:1},{order:3,stock:1,trust:1},"验过封印才取样，认领人说得出箱里的花纹。"),
  v("照常拍卖",0,2,{},{money:3,stock:1,trust:-2},"整批卖出腾了位，失主只能追着买家跑。"),
  v("寄卖留款",1,3,{money:2},{money:1,order:2,stock:2},"先卖易坏货，留好回执，只收寄卖费。")],
  copy("Unclaimed Crates","Lise raises the gavel. Someone waves half a claim slip outside.","Extend claims","Check the seal","Sell as listed","Hold sale proceeds"),
  copy("引き取り手のない箱","リーゼが木槌を上げると、戸口で誰かが半券を振った。","期限を延ばす","封印を確かめる","競りを続ける","売上を預かる"));

event("credit","空手来的买主","trade","外岛来的客商要先带走麻布，等卖了鱼再付钱。",[
  v("赊出整批",1,3,{},{money:3,trust:2,stock:-2},"鱼款陆续到账，货架先空了一排。"),
  v("请同行作保",1,2,{money:1},{money:2,order:2,trust:1},"担保人签下名字，布商才肯放货。"),
  v("只认现钱",0,2,{},{stock:2,order:1,trust:-1},"麻布留在库里，岛上裁缝空等。"),
  v("收鱼抵一半",0,2,{stock:1},{stock:2,money:1,sail:-1},"带回鲜鱼，船得多停一轮过秤。")],
  copy("On Credit","An island trader wants linen now and will pay after selling his fish.","Offer full credit","Seek a guarantor","Cash only","Take fish in part"),
  copy("掛け買いの客","島の商人が魚を売るまで麻布の代金を待ってくれと言う。","全量を掛け売り","同業者に保証を頼む","現金に限る","半分は魚で受け取る"));

event("resin","最后一锅松脂","storage","油罐口在漏，布兰特也提着空桶来领捻缝料。",[
  v("先封油罐",0,2,{},{stock:3,order:1,sail:-1},"油不再滴到过道，等料的船没能出坞。"),
  v("留给船坞",0,3,{},{sail:2,works:2,stock:-1},"船缝填实了，油罐仍要倒换。"),
  v("买蜡代封",1,2,{money:2},{stock:2,sail:2,trust:1},"罐口用蜡，松脂全送去船坞。"),
  v("搭炉熬新脂",2,3,{stock:2},{works:3,stock:2,money:1},"第二炉够两处用，余料还有人买。")],
  copy("Pitch Pot","Oil jars leak. Brant brings an empty pail for caulking pitch.","Seal the jars","Save for the yard","Buy sealing wax","Build a pitch kiln"),
  copy("最後の松やに","油壺が漏れる。ブラントも隙間を埋める松やにを取りに来た。","油壺を封じる","造船所に回す","代わりに蝋を買う","やに窯を築く"));

event("hay","冒热气的草垛","storage","马夫伸手摸了摸草垛，掌心又湿又烫。",[
  v("摊满卸货坪",0,2,{},{stock:3,order:2,sail:-2},"草摊薄后凉了下来，货车挤不进来。"),
  v("借屋顶晾晒",1,3,{money:2},{stock:2,order:2,trust:1},"各家收了晒草钱，地面仍留给车马。"),
  v("弃掉热草芯",0,2,{},{order:3,trust:1,stock:-2},"热草移到空地，马厩少了几顿口粮。"),
  v("架通风草棚",2,3,{stock:3},{works:3,stock:3,order:1},"风从架底穿过，马夫不再半夜翻草。")],
  copy("Hot Hay","The stable hand pulls a hot, damp hand from the haystack.","Dry on the quay","Rent roof space","Discard the core","Vent the hayloft"),
  copy("熱を持つ干し草","馬丁が干し草に手を入れると、手のひらが熱く湿った。","荷場で広げる","屋根を借りる","熱い芯を捨てる","風通しのよい棚を組む"));

event("kiln","顶风的砖窑","works","风一转，烛莓街刚出炉的白面包上落满了灰。",[
  v("趁夜烧砖",0,2,{},{works:3,money:1,trust:-2},"白天能卖面包，夜里却没人敢开窗。"),
  v("加高烟囱",2,3,{stock:2,money:1},{works:3,trust:2,order:1},"烟越过屋顶，窑边也留出了防火道。"),
  v("停窑等风",0,2,{},{trust:3,stock:1,works:-1},"省下柴火，补墙的砖晚到。"),
  v("收购旧砖",1,2,{money:2},{works:2,trust:1,stock:2},"拆房的旧砖挑过再用，街上少了烟。")],
  copy("Kiln Smoke","The wind turns. Ash settles on fresh bread in Wickberry Row.","Fire by night","Raise the stack","Wait for wind","Buy used bricks"),
  copy("窯の煙","風向きが変わり、ウィックベリー通りの焼きたてパンに灰が降った。","夜に焼く","煙突を高くする","風を待って休む","古い煉瓦を買う"));

event("mooring","一桩三缆","works","三根缆绳绷向三边，系船桩底下的石头动了。",[
  v("拔桩重埋",1,3,{stock:2},{works:3,order:2,sail:-1},"桩脚坐稳了，靠泊还得绕开新填的土。"),
  v("分缆上邻桩",0,2,{money:1},{sail:2,order:2,trust:-1},"船能留下，邻船却得让出半边。"),
  v("只留一条缆",0,2,{},{order:2,works:1,sail:-2},"石头稳住，两船移去外湾。"),
  v("铸联排铁环",2,3,{money:3},{works:2,sail:3,order:2},"几只铁环分担拉力，三船不再挤一桩。")],
  copy("Three Lines","Three lines pull apart. A stone shifts under the bollard.","Reset the post","Share nearby posts","Keep one line","Cast linked rings"),
  copy("杭一本に綱三本","三方に綱が張り、係船柱の根石が動いた。","柱を埋め直す","隣の柱に分ける","一本だけ残す","鉄輪を並べる"));

event("lodging","客栈满房","service","夜船误了潮，水手抱着铺盖坐在客栈楼梯上。",[
  v("腾出会堂",0,2,{stock:1},{trust:3,order:2,money:-1},"楼梯清了，港里按夜付清扫钱。"),
  v("借宿渔家",1,3,{money:2},{trust:2,money:1,order:1},"渔家添了铺盖，客人也留下饭钱。"),
  v("回船过夜",0,2,{},{order:2,stock:1,trust:-2},"客栈门口清静下来，湿舱里睡不好觉。"),
  v("改阁楼通铺",2,3,{stock:2},{works:2,trust:2,money:2},"楼上多了一排铺位，按铺收钱。")],
  copy("No Beds Left","The night boat missed the tide. Sailors sit on the stairs with bedrolls.","Open the hall","Pay host families","Sleep aboard","Fit attic bunks"),
  copy("満室の宿","潮を逃した船の水夫が寝具を抱え、宿の階段に座り込んだ。","集会所を開く","漁師の家に頼む","船で寝る","屋根裏に寝台を置く"));

event("nursery","头炉前的孩子","service","玛蕾要赶头炉，小学徒的妹妹还裹着毯子睡在门槛上。",[
  v("开早班托儿所",0,3,{money:1},{trust:3,money:1,stock:-1},"帮工赶上头炉，孩子们的早餐从公仓领。"),
  v("家长轮值",1,2,{},{trust:2,order:2,money:-1},"每天有人照看，轮值的人少做半天工。"),
  v("推迟开炉",0,2,{},{trust:2,stock:1,sail:-1},"一家人能一起出门，带面包的早船得等。"),
  v("隔出游戏间",2,3,{stock:2,money:1},{works:2,trust:3,order:1},"矮门隔开炉火，孩子在窗边看揉面。")],
  copy("Before Dawn","Marelle starts the oven. Her apprentice’s sister sleeps on the doorstep.","Open dawn care","Rotate parents","Bake later","Build a playroom"),
  copy("夜明け前の子供","マレルが窯に火を入れる頃、見習いの妹は戸口で眠っている。","早朝保育を始める","親が交代で見る","火入れを遅らせる","遊び場を仕切る"));

event("lostfound","两人认一只靴","order","捡来的长靴里藏着银币，两个人都说靴子是自己的。",[
  v("请拿另一只",0,2,{},{order:3,trust:1,stock:-1},"等人回去找鞋，失物柜又占一格。"),
  v("比对补丁",1,2,{money:1},{order:2,trust:2,stock:1},"鞋匠认出自己的针脚，失物柜空了。"),
  v("先交给失物行",0,3,{},{order:2,stock:1,money:-1},"失物另有地方放，每天都得付保管费。"),
  v("设见证领物台",2,3,{stock:2},{works:2,order:3,trust:1},"领物要有旁人见证，柜前少了争吵。")],
  copy("One Boot","A found boot holds silver. Two people claim it.","Match the pair","Ask the cobbler","Pay a custodian","Add a witness desk"),
  copy("片方の長靴","拾った長靴から銀貨が出た。持ち主だと二人が名乗る。","もう片方を求める","靴屋に聞く","保管人に任せる","立会所を設ける"));

event("tow","逆流拖船","rescue","伊沃带回两条空船，偏偏只有一根好拖缆。",[
  v("双船并拖",0,2,{},{sail:3,trust:1,stock:-2},"两条船都过了急流，拖缆快磨穿了。"),
  v("分两趟拖",0,3,{money:1},{order:2,stock:1,sail:-1},"拖缆经得住，第二条船却得多等一趟。"),
  v("等顺流再走",1,2,{},{stock:2,sail:1,trust:-1},"省下拖缆，岸上的接船人白等了半天。"),
  v("岸边设绞车",2,3,{stock:2,money:1},{works:2,sail:3,order:1},"两船依次借力，弯道不再横着拖缆。")],
  copy("Against the Current","Ivo has two empty boats to tow upriver and one good line.","Tow side by side","Make two trips","Wait for the turn","Rig a shore winch"),
  copy("逆流の二隻","イーヴォが空船を二隻連れ帰ったが、使える曳き綱は一本だ。","並べて曳く","二度に分ける","流れを待つ","岸に巻き機を据える"));

event("soundings","探深绳不够长","rescue","探深员放完最后一圈绳，铅锤还没碰到底。",[
  v("横船复测",0,2,{stock:1},{order:2,works:2,sail:-1},"量出了深槽两岸，过船只能慢行。"),
  v("借渔线接长",0,2,{},{sail:2,order:1,stock:-1},"找到了深水线，渔线却收不回来。"),
  v("只引浅吃水船",0,3,{},{order:2,sail:1,money:-2},"小舟照走，满载的大船改投别港。"),
  v("雇测深队",1,3,{money:3},{sail:3,works:1,trust:2},"领航员拿到新水深表，船家少跑冤枉路。")],
  copy("Beyond the Lead","The last coil runs out before the sounding lead touches bottom.","Survey broadside","Splice fishing line","Shallow craft only","Hire surveyors"),
  copy("届かぬ測鉛","測深係が綱を出し切っても鉛が底に届かない。","船を横にして測る","釣り糸を継ぐ","浅い船だけ通す","測量班を雇う"));

event("driftwood","浮木堵湾","rescue","暴雨冲下一湾木头，芬恩在木头上认出了林场的烙印。",[
  v("横索拦木",0,2,{stock:1},{stock:3,order:2,sail:-2},"整木留在湾内，出船得先松索。"),
  v("按根付打捞钱",0,3,{},{sail:3,stock:2,money:-2},"小艇抢着清道，捞一根就付一笔钱。"),
  v("交林场来收",1,2,{},{order:2,trust:2,sail:-1},"烙印对上才交货，航道清得慢。"),
  v("设潮汐导木栅",2,3,{stock:2},{works:3,sail:2,stock:1},"退潮把木头推入侧湾，船走中间。")],
  copy("Drifting Logs","Storm runoff fills the bay with logs. Finn spots a mill brand.","Stretch a boom","Pay per log","Call the mill","Build a log chute"),
  copy("流木の湾","大雨で湾に丸太が流れ込んだ。フィンが材木屋の焼き印に気づく。","綱でせき止める","一本ずつ買い取る","材木屋に任せる","流木柵を組む"));

event("broker","听不懂的叫价","trade","外乡买主伸出两根手指，译员说他要收两成佣金。",[
  v("港里雇通译",0,3,{},{trust:3,order:2,money:-2},"小摊也能问价，薪水从港里出。"),
  v("逐笔抽佣",0,2,{},{money:3,sail:1,trust:-2},"大宗买卖谈得快，小摊付不起抽成。"),
  v("改用实物比价",0,2,{stock:1},{trust:2,stock:2,sail:-1},"客商带走样品，挑齐一船要多半天。"),
  v("办双语报价桌",1,3,{money:2},{money:2,order:2,trust:1},"买卖双方指着同一张价目表交钱。")],
  copy("Lost in Bidding","A buyer holds up two fingers. The interpreter asks for a fifth of the sale.","Pay interpreters","Charge per deal","Trade by sample","Open a price desk"),
  copy("競りの通訳","旅の買い手が指を二本立てた。通訳は二割の手数料を求める。","港で通訳を雇う","一件ずつ手数料","見本で比べる","二言語の窓口を置く"));

event("lime","未干的灰浆","works","墙刚抹好，赶车人已经把轮子蹭白了。",[
  v("封路养护",0,3,{},{works:3,order:2,sail:-2},"灰缝干透，卸货车改走远路。"),
  v("立隔板通车",1,2,{stock:1},{works:2,sail:2,order:1},"车轮擦着隔板过，墙面留住了。"),
  v("先开路再补",0,2,{},{sail:3,money:1,works:-2},"货照时发走，墙皮又脱了一层。"),
  v("添料快干",0,2,{money:2},{works:2,sail:1,stock:-1},"墙面很快干了，细砂得再添几袋。")],
  copy("Wet Mortar","A cart wheel clips the new wall and comes away white.","Close the lane","Fit screens","Patch after traffic","Buy quicklime"),
  copy("乾かぬ漆喰","塗ったばかりの壁に荷車が触れ、車輪が白くなった。","道を閉じて乾かす","仕切りを立てる","通した後に補修","速乾材を買う"));

event("lettersack","家书压在袋底","service","水手把家书塞回袋底，不愿让同伴知道他不识字。",[
  v("雇人单独念信",0,3,{},{trust:3,order:1,money:-1},"每封信只念给收信人听，读信人按天领钱。"),
  v("隔出读信角",1,3,{stock:2},{works:2,trust:2,order:1},"隔着帘子念信，外面的人听不见。"),
  v("随船带回问家人",0,2,{},{sail:2,stock:1,trust:-1},"船不必等人读信，回话却要再隔一趟。"),
  v("请识字水手轮班",0,2,{},{trust:2,order:2,sail:-1},"读完还帮写回信，值班的船晚些走。")],
  copy("Unread Letters","A sailor hides his letter rather than admit he cannot read.","Hire a reader","Screen a corner","Send letters home","Pair shipmates"),
  copy("読めない手紙","字が読めないと知られたくなくて、水夫が手紙を袋の底に隠した。","個別に代読する","朗読の小部屋を作る","家に持ち帰る","仲間が交代で読む"));

event("curfew","宵禁后的门环","order","宵禁已过，送鲜奶的车夫还在敲侧门。",[
  v("发夜行牌",1,2,{money:1},{order:2,stock:2,trust:1},"守门人认牌放车，鲜奶赶上早饭。"),
  v("守卫押车进街",0,2,{},{stock:2,trust:1,order:-1},"奶送到了，侧门却少了一个人。"),
  v("天亮再开门",0,2,{},{order:3,money:1,stock:-2},"省了夜班费，车上几桶奶发了酸。"),
  v("门外设冷柜",2,3,{stock:2,money:2},{works:2,order:2,stock:3},"货进冷柜，车夫不用再叫门。")],
  copy("After the Bell","Curfew has passed. A milk cart driver rattles the side gate.","Issue night passes","Escort the cart","Wait till dawn","Build a cool locker"),
  copy("夜門の音","門限を過ぎても牛乳屋が脇門をたたいている。","夜間札を出す","番人が付き添う","夜明けまで閉める","門外に保冷箱を置く"));

event("dice","骰桌上的工钱","order","搬运工押上还没拿到的工钱，赢家堵在账房门口。",[
  v("当面结薪",0,2,{money:1},{order:3,trust:1,sail:-1},"工钱交到本人手上，排队耽误装货。"),
  v("请人调解",1,3,{money:2},{trust:2,order:2,money:1},"两人议定还款，账房恢复收款。"),
  v("赶走赌桌",0,2,{},{order:2,sail:2,trust:-1},"门前空了，欠钱的纠纷还没解开。"),
  v("开自愿寄存柜",2,3,{stock:2},{works:2,trust:2,order:2},"工人可把钱先锁好，下班再取。")],
  copy("Wages at Stake","A porter bets unpaid wages. The winner blocks the pay office.","Pay in person","Hire a mediator","Clear the tables","Offer wage lockers"),
  copy("賽の目と日当","荷役人が未払いの日当を賭け、勝った男が会計室をふさいだ。","本人に手渡す","仲裁人を雇う","賭け台を撤去","給金の預かり箱を置く"));

event("keys","一串库门钥匙","order","莉瑟来收夜班钥匙，两班人都说已经交过了。",[
  v("双人交钥匙",0,3,{},{order:3,stock:2,sail:-2},"见证人不到就不开库，货船等在岸边。"),
  v("换锁分区",1,3,{money:2},{works:2,order:2,sail:1},"各班只管自己的库门，提货不再等齐人。"),
  v("交给一个管事",0,2,{},{sail:2,money:1,order:-2},"一人开齐所有门，少了旁人核对。"),
  v("设封签柜",1,2,{stock:1},{order:2,trust:2,works:1},"封条由交班人亲手揭开，谁领过都有凭据。")],
  copy("One Key Ring","Lise asks for the night keys. Both shifts say they handed them over.","Require a witness","Divide the locks","Name one keeper","Seal a key box"),
  copy("倉の鍵束","リーゼが夜番の鍵を求めると、両番とも渡したと言う。","二人で引き継ぐ","区画ごとに鍵を替える","一人に預ける","封印箱を置く"));

event("advance","发薪差一袋","trade","卸货的钟响了，莉瑟数出还差一袋工钱。",[
  v("向货行借钱",0,3,{},{sail:3,trust:2,money:-2},"人齐了就能卸船，垫款按日计息。"),
  v("用粮抵薪",0,2,{},{trust:2,sail:1,stock:-2},"工人领粮回家，公仓先空出两排。"),
  v("只开半班",0,3,{},{money:2,order:1,sail:-2},"当天挣多少发多少，外湾的船排长了。"),
  v("预售泊位",1,2,{stock:1},{money:3,sail:2,order:-1},"定钱补上缺口，预约的船和老客争位。")],
  copy("Short on Payday","The unloading bell rings. Lise is one bag short of payroll.","Borrow from agents","Pay in grain","Run half shifts","Presell berths"),
  copy("足りない給金","荷揚げの鐘が鳴った。リーゼが数えると給金が一袋足りない。","問屋から借りる","穀物で払う","半日だけ雇う","岸壁を前売り"),{exit:'money'});

event("bond","到期前的港债","trade","债主愿少收利息，条件是今天就把本金收回。",[
  v("提前还债",0,3,{money:5},{money:3,trust:2,order:1},"莉瑟划掉利息，往后每天能多留一笔钱。"),
  v("换成修堤份额",1,3,{stock:2},{works:3,money:1,trust:1},"债主派来石匠，收息改为分摊堤费。"),
  v("继续付息",0,3,{},{works:2,stock:2,money:-2},"现款留给工料，利息仍逐日付。"),
  v("卖出优先泊权",0,2,{},{money:3,sail:1,trust:-2},"买家替港里还钱，小船只好让位。")],
  copy("Harbor Bonds","A lender offers to waive interest if the port pays up today.","Repay early","Fund the seawall","Keep paying interest","Sell priority"),
  copy("港の借用証","今日元金を返せば利息をまけると貸主が言う。","繰り上げ返済","堤防への出資に替える","利息を払い続ける","優先権を売る"),{enter:'money'});

event("ration","粥锅见底","storage","玛蕾把勺子立在锅里，勺柄倒向最后一碗粥。",[
  v("高价调粮",0,3,{money:3},{stock:3,trust:2,money:-1},"小船连夜送粮，每趟还要补脚钱。"),
  v("收购碎麦",1,2,{money:1},{stock:2,trust:2,order:1},"按户分袋，碎麦也能下锅。"),
  v("水手自备",0,2,{},{stock:2,order:1,trust:-2},"公粮够分了，没带锅的水手饿肚子。"),
  v("借用种粮",0,2,{},{trust:3,sail:1,stock:-2},"当班人吃饱出船，来年的种粮少了。")],
  copy("Thin Porridge","Marelle tips the pot. Just one bowl of porridge remains.","Buy emergency grain","Buy cracked wheat","Crews bring food","Open seed stores"),
  copy("粥の残り","マレルが鍋を傾けた。粥はあと一杯しかない。","急ぎで穀物を買う","砕き麦を買う","船員は自炊","種もみを借りる"),{exit:'stock'});

event("surplus","仓里的春天","storage","粮堆冒出绿芽，玛蕾说再不分拣就磨不成粉了。",[
  v("分发种粮",0,3,{},{trust:3,order:1,stock:-2},"种粮送到各家，留给面包铺的麦袋少了。"),
  v("折价出清",0,2,{},{money:3,sail:1,stock:-2},"外船成批买走，库里一下空了。"),
  v("烘干磨粉",1,3,{money:2},{stock:2,money:2,trust:1},"挑出的好麦进磨坊，面粉能多存几天。"),
  v("改作麦芽",2,3,{stock:2},{works:2,money:3,trust:1},"铺好发芽床，酒馆开始来订麦芽。")],
  copy("Seed or Sale","Grain sprouts in storage. Marelle needs it sorted before milling.","Share seed grain","Sell at a discount","Dry and mill","Make malt"),
  copy("種か売り物か","倉で麦が芽吹いた。マレルが粉にする分を急いで選り分けている。","種麦を配る","安売りする","乾かしてひく","麦芽を仕込む"),{enter:'stock'});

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
  copy("One Tide","Marketgoers and laden boats wait for Ivo to clear the shallows.","Ferries first","Freight first","Buy small boats","Sort by draft"),
  copy("一潮一組","市へ行く客も満載の荷船もイーヴォの合図を待つ。","渡し船を優先","荷船を優先","小舟に乗り分ける","喫水順に並べる"),{enter:'sail'});

event("capstan","绞盘缺齿","works","一颗铁齿掉进水里，六个工人还扳不动绞盘。",[
  v("垫上硬木齿",0,2,{},{works:2,sail:2,stock:-2},"绞盘又转起来，木齿一班换一副。"),
  v("请铁匠翻铸",2,3,{money:2,stock:1},{works:3,sail:3,order:1},"新齿咬得紧，工人不必再压住长杆。"),
  v("拆包肩扛",0,2,{},{sail:2,money:1,trust:-2},"货卸完了，扛包人的肩膀都肿了。"),
  v("租牛拉索",0,3,{},{sail:2,trust:2,money:-1},"牛替人拉索，港里每天付租。")],
  copy("Broken Cog","A cog falls into the water. Six hands cannot turn the capstan.","Fit wooden teeth","Recast the gear","Carry small loads","Hire oxen"),
  copy("欠けた歯車","歯が一つ海に落ち、六人がかりでも巻き上げ機が動かない。","木の歯をはめる","歯車を鋳直す","小分けにして担ぐ","牛を借りる"),{exit:'works'});

event("heavyload","悬空的石狮","works","石狮才离船板，布兰特就看见吊索绽出白丝。",[
  v("停机验载",0,3,{},{order:3,works:2,sail:-2},"布兰特逐股查索，后面的船等着卸货。"),
  v("换双索起吊",1,2,{stock:2},{sail:3,order:2,works:1},"两索分力，石狮稳稳落座。"),
  v("退回重货",0,2,{},{order:2,stock:1,money:-2},"旧索还能吊轻货，重货的吊费退还。"),
  v("加设滚木坡",2,3,{money:2,stock:2},{works:3,sail:2,money:2},"石狮沿滚木上岸，新坡也能接下一单。")],
  copy("Hanging Lion","A stone lion lifts off deck. Brant sees strands part on the sling.","Stop for tests","Double the sling","Reject heavy loads","Build a roller ramp"),
  copy("宙づりの石獅子","石獅子が浮いた途端、ブラントは吊り綱のほつれに気づいた。","止めて荷重試験","綱を二重にする","重量物を断る","ころの斜路を造る"),{enter:'works'});

event("recruits","空白签到簿","service","玛蕾挂出招募簿，到了收摊也只有她一个名字。",[
  v("给帮工发饭票",0,3,{},{trust:3,order:2,stock:-1},"晚班有了人，厨房要多下几把米。"),
  v("缩成短班",1,2,{},{trust:2,order:1,works:-1},"铺主抽空来值守，修路的人却凑不齐。"),
  v("花钱雇熟手",0,2,{},{order:3,works:1,money:-2},"熟手能看场也能修门，工钱要现结。"),
  v("挨家说明差事",1,3,{money:1},{trust:2,order:2,sail:1},"有人认领码头的班次，晚船也有人接。")],
  copy("No Volunteers","Marelle posts a volunteer sheet. By closing, only her name is on it.","Offer meal tickets","Shorten shifts","Hire trained hands","Visit households"),
  copy("空白の当番表","マレルが手伝いを募ったが、閉店まで名前は自分の一つだけ。","食券を配る","短い当番にする","経験者を雇う","家々を訪ねる"),{exit:'trust'});

event("volunteers","一队两盏灯","service","夜巡要提灯，救生艇也要灯，志愿队只有一班人。",[
  v("支援夜巡",0,3,{},{order:3,trust:2,sail:-1},"玛蕾带队巡街，夜船要自己找泊位。"),
  v("随艇救助",0,2,{},{sail:3,trust:2,order:-2},"海上的呼声有人应，街尾空了一班。"),
  v("补贴第二班",1,3,{money:3},{trust:2,sail:2,order:2},"两盏灯一齐点亮，海上街上都有了人。"),
  v("设共用瞭望台",2,3,{stock:2},{works:3,order:2,sail:1},"一班人在高处同时看见街口和海湾。")],
  copy("Two Lanterns","The patrol and lifeboat both need lights. One crew has signed up.","Join the patrol","Crew the lifeboat","Pay a second crew","Build a lookout"),
  copy("二つの灯り","夜回りにも救命艇にも灯りが要る。手伝いは一班だけだ。","夜回りを手伝う","救命艇に乗る","二班目に手当を出す","見張り台を建てる"),{enter:'trust'});

event("missingnets","空了的晒网架","order","芬恩的网一夜不见，架上只留下一截割断的绳。",[
  v("封出口搜车",0,2,{},{order:3,trust:1,sail:-2},"赃网难运出去，货车堵在出口。"),
  v("悬赏寻网",1,2,{money:2},{order:2,trust:2,stock:1},"线索送到值房，失网一张张拿回来。"),
  v("先借公网",0,2,{},{trust:2,sail:2,stock:-2},"芬恩照样出海，公仓要补网。"),
  v("编入船家绳结",1,3,{stock:1},{order:3,stock:1,trust:1},"绳结能认船主，旧网也好归还。")],
  copy("Missing Nets","Finn’s net vanished overnight. A cut cord hangs from the rack.","Search carts","Post a reward","Lend spare nets","Knot owner marks"),
  copy("消えた網","一晩でフィンの網が消え、干し台に切れた綱が残った。","出口で荷車を調べる","懸賞を出す","予備網を貸す","持ち主の結び目を編む"),{exit:'order'});

event("spotcheck","出港抽检","order","芬恩拎着空篮排在十车货后头，太阳已经升起来了。",[
  v("逐船查验",0,3,{},{order:3,stock:1,sail:-2},"私带货少了，芬恩还没轮到。"),
  v("放行空篮",0,2,{},{sail:3,trust:1,order:-1},"空篮走得快，夹层里的货没人查。"),
  v("抽签开箱",1,2,{money:1},{order:2,sail:2,trust:1},"抽到签才卸箱，谁也不能插队。"),
  v("加开收费快道",1,3,{stock:1},{money:3,sail:2,trust:-2},"另桌验货收钱，小船主嫌不公平。")],
  copy("Outbound Checks","Finn waits with an empty basket behind ten carts. The sun is up.","Check every boat","Wave empties through","Inspect by lot","Sell express checks"),
  copy("出港検査","空かごのフィンが荷車十台の後ろに並ぶうちに日が昇った。","全船を調べる","空かごを通す","くじで開ける","有料の速達検査"),{enter:'order'});

event("anchorage","锚链缠在一起","rescue","北风把两船吹了个头尾相接，起锚时另一条船也动了。",[
  v("划长短链区",1,3,{stock:2},{order:3,sail:2,works:1},"锚链各有回转的余地，海底界桩也立好了。"),
  v("派潜水员解链",0,2,{},{sail:3,order:2,money:-2},"链子分开了，潜水员按船收钱。"),
  v("隔位下锚",0,3,{},{order:3,trust:1,sail:-2},"留空的水面足够转身，后来船得去湾外。"),
  v("出租固定浮筒",2,3,{money:3},{works:2,money:3,sail:1},"不用再放长链，系一次浮筒收一次钱。")],
  copy("Tangled Chains","A northerly turns two ships end to end. Both move when one weighs anchor.","Zone by chain length","Hire divers","Skip alternate bays","Rent mooring buoys"),
  copy("絡む錨鎖","北風で船が縦に並び、一隻が錨を上げると隣まで動いた。","鎖の長さで分ける","潜り手を雇う","一つおきに泊める","係留浮標を貸す"),{enter:'two'});

event("lighter","大船靠不了岸","trade","大船的龙骨擦了底，芬恩朝船长晃晃自己的小船桨。",[
  v("驳船接货",0,2,{money:1},{sail:3,money:2,stock:-1},"芬恩帮着倒货，转运的麻袋磨破了几只。"),
  v("只卸压舱重货",1,2,{stock:1},{stock:3,sail:2,order:1},"重箱先入库，大船浮高后自己靠岸。"),
  v("改投深水港",0,2,{},{order:2,sail:1,money:-2},"浅滩腾了出来，到手的运费也退了。"),
  v("搭外湾卸货台",2,3,{stock:3,money:2},{works:3,money:2,sail:2},"大船停在深处，货从台上分船运回。")],
  copy("Too Deep to Dock","A keel scrapes bottom. Finn waves his oar at the captain.","Send lighters","Unload heavy crates","Divert the ship","Build an outer wharf"),
  copy("岸に届かぬ大船","大船の竜骨が底をこすり、フィンが船長に櫂を振った。","はしけで運ぶ","重い箱だけ降ろす","深い港へ回す","沖に荷台を組む"),{enter:'two'});

event("convoy","等不齐的船队","rescue","护航船已经张帆，末尾的盐船还在追着补帆的裁缝跑。",[
  v("等齐再走",0,2,{},{order:3,trust:2,sail:-2},"小船都能跟上，前队错过了顺风。"),
  v("借出备用帆",0,2,{stock:2},{sail:3,trust:2,order:1},"盐船接上队尾，裁缝能慢慢补帆。"),
  v("让盐船独行",0,3,{},{sail:3,money:1,order:-2},"大队准点，盐船失去护航。"),
  v("分雇两路护航",0,3,{money:1},{sail:2,order:3,money:-1},"快慢各有照应，两班都要付工钱。")],
  copy("One Boat Late","The escort sets sail. The salt skipper is still chasing the sailmaker.","Wait for all","Lend a spare sail","Let it sail alone","Hire two escorts"),
  copy("遅れる一隻","護衛船が帆を上げた。塩船の船長はまだ帆職人を追っている。","全船を待つ","予備帆を貸す","塩船は単独で","護衛を二組雇う"),{enter:'two'});

event("fishrun","鱼群穿过航道","rescue","鱼群追着浪头钻进航道，撒网的船跟着横了过来。",[
  v("留一潮撒网",0,2,{},{stock:3,trust:2,sail:-2},"鱼筐装满了，过路船只能停一潮。"),
  v("贴岸开旁道",1,3,{stock:2},{sail:3,stock:1,order:2},"过船贴岸走，网留在深处。"),
  v("收网让路",0,2,{},{sail:3,order:1,trust:-2},"主航道畅通，鱼群却游出了网口。"),
  v("收购活鱼放岸池",1,2,{money:2},{stock:2,sail:2,trust:1},"岸边有人整网收鱼，渔船不再停着分拣。")],
  copy("Across the Shoal","A shoal enters the channel and fishing boats turn broadside to cast.","Give fishers a tide","Mark a side lane","Order nets in","Buy live fish"),
  copy("航路を横切る魚群","魚群が航路に入り、漁船が横を向いて網を打ち始めた。","一潮だけ漁に譲る","岸沿いに道を取る","網を上げさせる","生けすで買い取る"),{enter:'two'});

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
  copy("使い回す半券","入ったばかりの男の子が柵の隙間から姉に半券を渡した。","角を切る","家族券に替える","脇門を開ける","回転扉を付ける"),{enter:'two'});

event("parade","游行借道","service","鼓手试敲了两下，烛莓街的货马就不肯往前走了。",[
  v("让出货道",0,2,{},{trust:3,money:1,sail:-2},"玛蕾等到了游行，货车得等队尾过去。"),
  v("请鼓手步行静默",0,2,{},{sail:2,order:2,trust:-1},"马肯走了，孩子们没听到鼓声。"),
  v("移到河堤",1,3,{money:2},{trust:2,sail:2,order:1},"沿堤也能看队伍，货车仍走原路。"),
  v("搭观礼台",2,3,{stock:3},{works:2,money:2,trust:2},"街边腾出车道，座位票贴补了节庆开支。")],
  copy("Parade Route","Two drumbeats stop the cart horses on Wickberry Row.","Yield to the parade","March in silence","Move to the bank","Build a grandstand"),
  copy("行列の通り道","太鼓が二度鳴ると、ウィックベリー通りの荷馬が足を止めた。","行列に道を譲る","太鼓を休む","堤に移す","観覧席を組む"),{enter:'two'});

event("stables","驮马等车场","works","换车的驮马咬断了绳，挤到鱼摊前啃起草筐。",[
  v("圈起空坪",1,2,{stock:2},{works:2,order:3,trust:1},"马和鱼摊隔开，摊主敢把筐摆出来了。"),
  v("雇马童牵行",0,3,{},{order:2,sail:2,money:-2},"有人牵马接车，每班都要工钱。"),
  v("城外换车",0,2,{},{trust:2,order:2,sail:-2},"街上清静，货要多走一截。"),
  v("建收费马厩",2,3,{money:3,stock:1},{works:3,money:2,stock:-1},"有了固定等车位，马料得按日添。")],
  copy("Restless Horses","Packhorses chew through their ties and start on the fish baskets.","Fence the yard","Hire handlers","Transfer outside","Open paid stables"),
  copy("荷馬の待ち場","荷馬が綱をかみ切り、魚屋のかごまでかじり始めた。","空き地を囲う","馬引きを雇う","町外れで積み替える","有料馬屋を建てる"),{enter:'two'});

event("charter","包船的空舱","trade","莉瑟算了三遍，离船主开出的保底货量还差两车。",[
  v("包下整船",0,3,{money:2},{money:3,sail:2,stock:-2},"船准点开，缺的两车从公仓补。"),
  v("邀邻港拼舱",1,3,{money:1},{money:2,stock:1,trust:2},"邻港补齐空舱，两边分账。"),
  v("改付散货价",0,2,{},{stock:2,trust:1,money:-2},"不用凑货，每只箱子的运价却高了。"),
  v("承包回程货",2,3,{stock:2},{money:3,sail:2,order:1},"回程也有货，船主肯把两程合起来算。")],
  copy("Charter Minimum","Lise counts again. The charter is two carts short of its minimum.","Charter the ship","Split with neighbors","Pay by the crate","Book return freight"),
  copy("貸切船の空き","リーゼが三度数えても、貸切の最低荷量に荷車二台分足りない。","一隻借り切る","隣港と分ける","箱ごとに払う","帰り荷を請ける"),{enter:'single'});

event("granary","山上的分仓","storage","粮商愿借出山仓，车夫在坡上捡起一路漏下的豆子。",[
  v("改用硬箱",1,3,{stock:2},{works:2,stock:3,order:1},"车厢里钉住木箱，坡上不再撒豆。"),
  v("按到货量付钱",0,2,{},{stock:3,money:1,trust:-2},"漏掉的豆子由车夫赔，愿上坡的车少了。"),
  v("只存耐摔货",0,2,{},{order:2,stock:1,sail:-1},"山仓改放盐砖，豆袋还挤在卸货处。"),
  v("雇沿途拾漏人",0,3,{},{stock:2,trust:2,money:-1},"沿路的住户拾豆换钱，碎豆也能喂马。")],
  copy("Uphill Store","A hill store is on offer. The carter picks spilled beans off the slope.","Use rigid crates","Pay on delivery","Send sturdy goods","Hire gleaners"),
  copy("丘の上の倉","丘の倉を貸すという。御者が坂にこぼれた豆を拾っている。","木箱に替える","到着量で払う","丈夫な品だけ送る","拾い手を雇う"),{enter:'single'});

event("canal","两道闸的钱","trade","新运河通了。船才过头一道闸，第二个收钱人就伸出了手。",[
  v("卖一程通票",1,3,{money:2},{sail:3,money:2,order:1},"只收一回钱，两道闸对票分账。"),
  v("按船宽收费",0,2,{stock:1},{money:3,trust:1,sail:-1},"小艇少付，大船得停下量宽。"),
  v("先免第二道",0,3,{},{sail:3,trust:2,money:-2},"船肯改走运河，下游闸工的薪水由港里补。"),
  v("租给沿岸商会",2,3,{money:1},{money:3,works:2,trust:-1},"商会出钱修闸，自家的船却先过。")],
  copy("Two Lock Fees","The canal opens. A second toll collector waits just beyond the first lock.","Sell through passes","Charge by beam","Waive the second fee","Lease the locks"),
  copy("二重の水門料","運河が開通した。最初の水門を抜けるともう次の集金人が待っていた。","通し券を売る","船幅で課金","二つ目を無料に","商会に貸す"),{enter:'single'});

event("saltpan","潮地租期","trade","盐工刚把晒池整平，地主就来拔租界的木桩。",[
  v("签长租保晒池",2,3,{money:4},{stock:3,works:2,trust:2},"盐工敢修石池，头批盐留在港里。"),
  v("逐潮分盐",0,3,{},{stock:2,money:2,order:-1},"双方都有盐卖，每回分堆都有人争数。"),
  v("到期还地",0,2,{},{money:2,order:1,stock:-2},"省去租钱，盐要另找来路。"),
  v("另辟小池短租",1,3,{stock:2},{money:2,trust:2,works:1},"小户各守一池，共用新修的田埂。")],
  copy("Salt Pan Lease","The salt beds are level. The landlord starts pulling up the boundary posts.","Secure a long lease","Share each harvest","Return the flats","Sublet small pans"),
  copy("塩田の借り期","塩田をならした途端、地主が境の杭を抜き始めた。","長く借りる","潮ごとに分ける","土地を返す","小区画を短期で貸す"),{enter:'single'});

event("drywall","石墙外的蛤滩","works","新岸墙的灰线穿过蛤滩，挖蛤人把篮子搁在线上。",[
  v("沿直线砌墙",1,3,{stock:2},{works:3,sail:2,trust:-2},"新岸能停长船，蛤滩却少了一半。"),
  v("绕开蛤滩",2,3,{money:3,stock:1},{works:2,stock:2,trust:3},"多绕一段石墙，蛤篮仍能天天装满。"),
  v("只立护岸桩",0,2,{stock:1},{trust:2,order:1,works:-1},"滩涂敞开，旧岸仍在掉土。"),
  v("留潮门收租",2,3,{money:2},{works:2,money:2,stock:1},"涨潮能进水，养蛤人租下了内池。")],
  copy("Clam Flats","The new seawall cuts across the clam beds. Diggers set baskets on the line.","Build straight","Bend around the flats","Drive piles only","Lease a tidal gate"),
  copy("石垣と干潟","岸壁の予定線が干潟を横切り、貝掘りたちが線の上にかごを置いた。","直線に積む","干潟を避ける","杭だけ打つ","潮門を貸す"),{enter:'single'});

event("foundry","飞过屋顶的火星","works","第一炉铁还没倒完，隔壁茅棚上就亮起了几颗红点。",[
  v("拆出隔火带",1,2,{money:1},{order:3,works:2,trust:-2},"火星落在空地上，棚户却要搬家。"),
  v("给邻舍换瓦",2,3,{stock:3,money:1},{works:3,trust:2,order:2},"红瓦挡住飞火，棚下照样住人。"),
  v("有风就停炉",0,3,{},{order:3,stock:1,money:-2},"省下炉料，欠交铁件要赔钱。"),
  v("雇人守水车",0,2,{},{order:2,money:2,stock:-1},"铸坊照常接单，水桶和麻管耗得快。")],
  copy("Foundry Sparks","Before the first pour ends, red sparks dot a neighboring thatch roof.","Clear a firebreak","Tile nearby roofs","Stop in high winds","Pay a pump crew"),
  copy("鋳物場の火花","鉄を流し終える前に、隣の茅屋根に赤い点が散った。","防火帯を空ける","近所を瓦葺きに","風の日は休む","水車に番を置く"),{enter:'single'});

event("apprentice","船坞收徒","service","布兰特只空出一张工作台，门外却来了两对兄妹。",[
  v("收免费学徒",1,3,{},{trust:3,works:2,money:-2},"布兰特自己带徒，学费由港里贴。"),
  v("轮用工作台",1,2,{stock:1},{trust:2,works:1,order:2},"每人都有动手的时辰，工具按班清点。"),
  v("竞价买名额",0,2,{},{money:3,works:1,trust:-2},"学费用来修台，穷孩子拎着工具回家。"),
  v("分派随船实习",2,3,{money:2},{sail:2,trust:2,works:2},"船上也能练手，回来就会做小修。")],
  copy("Yard Apprentices","Brant has one bench free. Two pairs of siblings wait outside.","Waive tuition","Share the bench","Auction the place","Train at sea"),
  copy("造船所の弟子","ブラントが空けた作業台は一つ。門の外には二組の兄妹がいる。","月謝を免除","作業台を交代で使う","席を競りに出す","船で実習する"),{enter:'single'});

event("boundary","新街的界钉","order","两户人家的新门同时打开，门扇在街心撞了个正着。",[
  v("重测地界",1,3,{money:2},{order:3,works:2,trust:1},"界钉落定，门槛各往里退了一步。"),
  v("改成推拉门",1,2,{stock:2},{works:2,sail:2,trust:1},"门沿墙走，送货车不用再停。"),
  v("按旧契拆门",0,2,{},{order:3,sail:1,trust:-2},"路让出来了，被拆门的人家不服。"),
  v("收占道租",0,3,{},{money:2,order:1,sail:-2},"门口划了租界，宽车还得绕行。")],
  copy("Boundary Nails","Two new doors swing open and collide in the middle of the street.","Survey again","Fit sliding doors","Enforce old deeds","Rent street space"),
  copy("新道の境界杭","向かい合う新しい扉が道の真ん中でぶつかった。","境を測り直す","引き戸に替える","古い証書に従う","道路使用料を取る"),{enter:'single'});

event("infirmary","最后两张床","service","外港送来伤员，烛莓街的医师把两张空床推到窗下。",[
  v("先收急伤",0,3,{},{trust:3,order:1,stock:-2},"最重的伤员住下了，绷带要多备几卷。"),
  v("留一床给本街",0,2,{},{trust:2,stock:1,sail:-1},"街坊有了着落，一名伤员仍在船上等。"),
  v("请外港分担医费",1,3,{money:1},{money:2,stock:2,trust:1},"药费有了来路，医师能再接一班人。"),
  v("搭临时病房",2,3,{stock:3,money:2},{works:3,trust:3,order:1},"轻伤转去新棚，窗下的床留给急症。")],
  copy("Two Beds Left","Injured sailors arrive. The Wickberry Row doctor has two beds left.","Triage by need","Reserve a local bed","Share medical costs","Build a ward"),
  copy("残る二床","外港から負傷者が届き、ウィックベリー通りの医師が空いた二床を窓際に寄せた。","重傷者から診る","地元に一床残す","外港と費用を分ける","仮病棟を建てる"),{enter:'single'});

event("insurance","联保箱见底","trade","同一阵风吹坏三条船，联保箱的钱只够赔两条。",[
  v("按损失比例赔",0,2,{},{order:2,trust:2,money:-2},"每船都拿到一份，缺口由港里垫。"),
  v("优先小船",0,3,{},{trust:3,stock:1,sail:-2},"小船主少买了修料，大船还得停靠。"),
  v("以材料抵赔款",0,2,{},{money:2,sail:2,stock:-2},"船主领料开工，公仓的木板见了底。"),
  v("重订联保份额",1,3,{money:2},{money:3,order:2,trust:-1},"大船多缴一份，船东抱怨新价太高。")],
  copy("Mutual Aid Fund","One gale damages three boats. The common fund covers only two.","Pay pro rata","Small boats first","Pay in supplies","Reset premiums"),
  copy("底をつく共済金","一度の大風で三隻が壊れた。共済金は二隻分しかない。","損害に応じて払う","小舟を優先","資材で補償する","掛け金を見直す"),{enter:'won'});

event("reserve","压在底下的旧粮","storage","仓门上盖了三次新封条，底层粮袋的旧绳还没解开。",[
  v("逐层倒仓",0,3,{},{stock:3,order:2,sail:-2},"旧粮先出，倒仓的车占着卸货坪。"),
  v("送厨房换新粮",1,3,{money:2},{stock:2,trust:3,order:1},"厨房用旧粮煮饭，新收的米补回仓里。"),
  v("拆包抽验",0,2,{},{order:2,sail:1,stock:-1},"不必停仓，取样拆开的几袋不能久放。"),
  v("装斜槽自流架",2,3,{stock:3,money:2},{works:3,stock:3,sail:1},"从上面添袋，最早的粮从底端滑出。")],
  copy("Oldest Sacks","The door has three new seals. The bottom sacks still wear their first knots.","Rotate every layer","Swap with kitchens","Sample the sacks","Fit gravity racks"),
  copy("底の古米","倉の封は三度替わったのに、底の米袋は昔の結び目のままだ。","順に積み直す","台所と交換する","抜き取り検査","傾斜棚を作る"),{enter:'won'});

event("charts","海图少画一块礁","rescue","伊沃把针扎进海图，针尖下本该是一块露头的礁石。",[
  v("免费发勘误",0,3,{},{sail:3,trust:2,money:-2},"伊沃挨船标出错礁，油墨纸张由港里付。"),
  v("停卖回收旧版",0,2,{money:1},{order:3,trust:1,sail:-2},"错图收走了，没图的船等着换新。"),
  v("仅在港口公示",0,2,{stock:1},{order:2,sail:1,trust:-1},"过港船能抄位置，外岛船家没收到信。"),
  v("售新版测绘图",2,3,{money:3},{works:1,money:3,sail:2},"测绘台重绘了礁线，卖图能收回本钱。")],
  copy("Missing Reef","Ivo pins the chart where a rock breaks the surface. The paper shows open sea.","Give out corrections","Recall old charts","Post at the quay","Sell revised charts"),
  copy("海図にない岩","イーヴォが海図に針を刺した。岩が顔を出す場所が海になっている。","訂正を無料配布","旧版を回収する","岸だけに掲示","改訂版を売る"),{enter:'won'});

event("relay","换班船没到","rescue","守灯人提着箱子站在礁顶，海面上看不到来接班的帆。",[
  v("加钱留守",0,2,{},{sail:3,order:1,money:-2},"灯没断过，留守的钱按夜加倍。"),
  v("从近岛调人",1,3,{money:2},{trust:2,sail:2,order:1},"岛上的熟手轮着来，守灯人总算上岸。"),
  v("改点自动油灯",0,2,{},{trust:2,sail:1,stock:-2},"小艇接回守灯人，大油盏一夜耗掉两壶油。"),
  v("建换班驿站",2,3,{stock:3},{works:3,trust:1,sail:2},"两班在半途碰头，接船不用再跑整程。")],
  copy("Late Relief","The keeper waits on the rock with a bag. No relief sail is in sight.","Pay for extra duty","Call island keepers","Use a long-burn lamp","Build a relay hut"),
  copy("遅い交代船","灯台守が荷物を提げて岩の上で待つ。交代船の帆は見えない。","手当で残ってもらう","近くの島に頼む","長持ちの灯に替える","中継小屋を建てる"),{enter:'won'});

event("salvage","沉货怎么分","trade","潜水员捞出一箱铜，船主说箱底还有他父亲的印记。",[
  v("按重分给潜工",0,2,{},{trust:2,stock:2,money:-1},"潜工领铜，余铜入库，港里少收一笔佣金。"),
  v("拍卖平分货款",1,3,{money:1},{money:2,order:2,trust:1},"两方在账房分款，港里收场租。"),
  v("归还原主",0,2,{},{order:3,trust:1,sail:-2},"旧印作了凭证，潜工不肯再下水清障。"),
  v("折价收作修料",1,3,{money:3},{stock:2,works:3,sail:1},"铜送进船坞，打捞船接着清航道。")],
  copy("Salvage Shares","A diver lifts a chest of copper. The owner points to his father’s stamp.","Pay divers in copper","Split auction money","Return the chest","Buy for repairs"),
  copy("引き揚げ品の分け前","潜り手が銅の箱を揚げた。船主が父の刻印を指す。","重さで潜り手に分ける","競売代を折半","持ち主に返す","補修用に買う"),{enter:'won'});

event("tariff","邻港的免税印","trade","邻港送来两枚印章，盖过印的船往返都能少交税。",[
  v("两港互免",0,3,{},{sail:3,stock:2,money:-2},"往来货多了，两边税箱都轻了。"),
  v("限本地出产",1,2,{money:1},{money:2,order:2,trust:1},"验明产地才盖印，外来货仍照收。"),
  v("拒收印章",0,2,{},{money:3,order:1,sail:-2},"查税仍按旧章，过境船绕去外海。"),
  v("设联合验印站",2,3,{money:2,stock:2},{works:2,sail:3,order:2},"两边各派一人，过站一次就验清。")],
  copy("Reciprocal Duties","A neighboring port offers two stamps for lower duties both ways.","Waive both ways","Local goods only","Decline the pact","Open a joint desk"),
  copy("隣港の免税印","隣港から印が二つ届いた。押せば往復とも税が下がる。","相互に免税","地元産に限る","協定を断る","共同窓口を置く"),{enter:'won'});

event("subsidence","矮了一寸的岸墙","works","布兰特拉直水平线，昨天还平齐的石块今天矮了一寸。",[
  v("卸走岸边重箱",0,2,{},{order:2,works:2,sail:-2},"墙脚不再往下沉，搬远的箱子得多走一程。"),
  v("灌浆托底",2,3,{stock:3,money:2},{works:3,order:2,sail:2},"空隙填满了，吊车能靠回岸边。"),
  v("立尺按班记录",0,3,{money:1},{order:2,sail:2,works:-1},"装卸照常，尺上的水印还在往上爬。"),
  v("另租浮台卸货",0,3,{},{sail:3,order:2,money:-2},"重车不碰岸墙，每天添一笔台租。")],
  copy("Sinking Quay","Brant stretches a level line. One stone has sunk an inch overnight.","Move heavy crates","Grout the footing","Log each shift","Rent a pontoon"),
  copy("沈む岸壁","ブラントが水糸を張ると、一晩で石が一寸沈んでいた。","重い箱を移す","土台を固める","当番ごとに測る","浮き台を借りる"),{enter:'won'});

event("pension","旧船员名册","service","芬恩替老师傅领钱，名册上却只认最后一条船的年头。",[
  v("按年资发放",0,3,{},{trust:3,order:2,money:-2},"芬恩带来旧船簿，补发的钱也多了。"),
  v("人人同额",0,2,{},{order:2,money:1,trust:-1},"核算快，省下查档钱，老船员嫌少。"),
  v("改发口粮",0,3,{},{trust:2,money:2,stock:-2},"老人按月领米，仓里留不下多少余粮。"),
  v("聘为带班师傅",1,3,{money:3},{trust:2,sail:2,works:2},"老船员领工钱，教新人靠岸和补板。")],
  copy("Old Crew Roll","Finn collects a veteran’s pay. The roll counts only his last ship.","Count all years","Pay equal shares","Give food instead","Hire as mentors"),
  copy("昔の乗組員名簿","フィンが師匠の手当を受け取りに来た。名簿には最後の船の年数しかない。","勤続年数で払う","一律に払う","食糧で渡す","指導役に雇う"),{enter:'won'});

event("archive","封存的港簿","order","两个家族来查祖船的航次，旧账里还夹着欠债的字据。",[
  v("抄去私账再公开",1,3,{money:2},{order:3,trust:2,works:1},"另置抄本架，欠债人的名字留在原簿里。"),
  v("收费陪同查阅",0,2,{},{money:2,order:2,trust:-1},"专人翻页，想查祖船的穷人付不起钱。"),
  v("只答航次",0,3,{},{order:2,trust:1,money:-1},"家人拿到日期，账房添了查档的工钱。"),
  v("建公开阅览室",2,3,{stock:2,money:2},{works:3,trust:3,order:-1},"谁都能查原簿，旧债也引来争执。")],
  copy("Sealed Ledgers","Two families seek old voyages. Debt notes lie between the pages.","Redact and copy","Charge for a guide","Answer voyage queries","Open a reading room"),
  copy("封じた港の帳簿","二家族が先祖の航海を調べに来た。古い帳簿には借用証も挟まっている。","私事を伏せて写す","有料で立ち会う","航海日だけ答える","閲覧室を作る"),{enter:'won'});

event("council","多出来的椅子","order","议事桌添了一把椅子，外岛渔民和街坊都把帽子搁了上去。",[
  v("街区轮坐",0,3,{},{trust:3,order:1,money:-1},"每条街都有机会，交接时得多请书记员。"),
  v("留给外岛",0,2,{},{sail:2,stock:2,trust:-1},"岛上的补给船有了发言人，本街还得等。"),
  v("公开竞租席位",0,2,{},{money:3,sail:1,order:-2},"船行出钱买下席位，查货时开始有人说情。"),
  v("设旁听席联署",2,3,{money:2,stock:1},{works:2,trust:2,order:3},"没坐上主桌的人也能递上联名意见。")],
  copy("One More Seat","Island fishers and town folk put their hats on the same new council chair.","Rotate districts","Seat the islands","Lease the seat","Add a public gallery"),
  copy("余った椅子","会議の新しい椅子に島の漁師と町の人が同時に帽子を置いた。","地区で持ち回る","島に席を譲る","席を貸し出す","傍聴席を設ける"),{enter:'won'});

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
  copy("Slag Cart","Slag reaches the foundry wall. The cart circles between roadworks and beach.","Screen for road fill","Ship it away","Contain on site","Recover iron"),
  copy("鉱滓の荷車","鉱滓が塀まで積もり、荷車が道路工事場と浜を行き来している。","ふるって道に敷く","外港へ運ぶ","敷地で囲う","残りの鉄を取る"),{enter:'won'});

return Object.freeze({extra, text});
});
