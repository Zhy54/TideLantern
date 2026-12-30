(function (root) {
  'use strict';
  // Each scene follows the card's internal order: up, right, down, left.
  const scenes = {
    tower: [
      ['渡船吃水渐深，塔石一排排压满了甲板。', 'The ferry settles lower under rows of stone.', '石が甲板を埋め、渡船が深く沈む。'],
      ['船梁上架起滑轮，岸边的塔石还等着起吊。', 'A pulley goes up. The stones still wait ashore.', '船の梁に滑車を掛け、岸の石を吊る支度をする。'],
      ['伊沃放下跳板，旅人绕过石堆上船。', 'Ivo lowers the gangplank. Travelers skirt the stones to board.', 'イーヴォが渡し板を下ろし、旅人が石の山を回って乗り込む。'],
      ['这趟船载石，候船的人等着下一声铃。', 'Stone goes first. Passengers wait for the next bell.', '今度の便は石を運び、客は次の鐘を待つ。']
    ],
    pilot: [
      ['礁边又亮起一盏灯，两条引航船前后出湾。', 'Two pilot boats slip out in single file, lamps lit.', '礁に灯が一つ増え、水先船が二隻続いて湾を出る。'],
      ['换班时，引航员接过一盏还带着余温的提灯。', 'The next pilot takes the still-warm lantern.', '交代の水先人がまだ温かい灯りを受け取る。'],
      ['还是那条引航船，照着老钟点绕过礁尖。', 'The same pilot boat rounds the reef on the bell.', 'いつもの鐘に合わせ、水先船が礁を回る。'],
      ['雾墙逼近，引航员把船头的灯高高举起。', 'A pilot lifts a lamp high as fog closes in.', '霧が迫り、水先人が舳先で灯りを高く掲げる。']
    ],
    warehouse: [
      ['新仓的门扇推开，盐包正从雨棚下搬来。', 'The new warehouse doors swing open. In come the salt sacks from under the awning.', '新しい倉の扉が開き、雨よけの下から塩袋が届く。'],
      ['隔板一块块竖起，盐包和木箱各占一边。', 'Partitions go up between salt sacks and crates.', '塩袋と木箱の間に仕切り板が並んでいく。'],
      ['锤子收回箱里，雨棚下的盐包又垒高一层。', 'Hammers go back in the box. The salt pile grows.', '金槌をしまい、雨よけの下に塩袋を積み足す。'],
      ['夜灯下，一车车木箱从雨棚底下运出。', 'Cartloads of crates roll out by lamplight.', '夜の灯りの下、木箱を積んだ荷車が次々と出てくる。']
    ],
    merchant: [
      ['空泊位的缆桩上挂起了接夜船的灯。', 'A lantern marks the empty berth for the night ship.', '夜の船を待つ空き岸壁に灯がともる。'],
      ['船舷外只吊起一小筐，余货还盖着帆布。', 'One basket hangs over the rail. The rest stays covered.', '舷側に小籠が一つ揺れ、残りの荷は帆布の下だ。'],
      ['岸上摆手谢绝，满载的大船正调转船头。', 'At a wave from shore, the laden ship turns back.', '岸から手を振って断ると、満載の船が向きを変える。'],
      ['头船收帆等着靠岸，后船还远在湾口。', 'The first ship waits to dock. The next is far astern.', '先の船が帆を畳んで待ち、次の船はまだ湾口にいる。']
    ],
    rescue: [
      ['桨声从两侧逼近，断桅的小艇在浪间起伏。', 'Oars close in from both sides of the stricken boat.', '帆柱を失った小舟の両側から櫂の音が迫る。'],
      ['两声短哨，救生艇沿着滑道冲向浪头。', 'Two short blasts. A lifeboat slides toward the surf.', '笛が短く二度鳴り、救命艇が波へ滑り出す。'],
      ['岸灯一明一灭，把暗礁的方位报给小艇。', 'A shore light flashes the reef’s bearing to the boat.', '岸の灯が明滅し、小舟に暗礁の位置を知らせる。'],
      ['岸上绞盘咔咔作响，救援船的拖缆绷紧了。', 'The shore winch clicks. The rescue boat’s line tightens.', '岸の巻き上げ機が鳴り、救助船の綱が張る。']
    ],
    market: [
      ['两只空桶架起长板，鲜鱼又摆开一溜。', 'A plank across two barrels makes room for more fish.', '樽二つに板を渡し、鮮魚がもう一列並ぶ。'],
      ['这家刚卷起油布，下一家就抬来了鱼筐。', 'One vendor rolls up the cloth as the next brings fish.', '一人が油布を巻くそばから、次の店主が魚籠を運んでくる。'],
      ['老摊桌上挤满了鱼，剩下的筐只好搁在地上。', 'Fish fill the old stall. Baskets crowd the ground.', '古い店台は魚でいっぱいで、籠は地べたに並ぶ。'],
      ['硬刷蹭过池底，鱼鳞跟着浑水打转。', 'Brushes rasp. Scales swirl in the cloudy basin.', '底をこするたび、水槽の濁りに鱗が舞う。']
    ],
    breakwater: [
      ['补缝的石块摆在手边，潮水还在往里渗。', 'Patching stones lie ready. The tide still seeps in.', '補修の石を並べる間も、ひびから潮がにじむ。'],
      ['堤内侧响起锤声，一排斜撑顶住了石墙。', 'Hammer blows seat the braces inside the seawall.', '堤の内側で槌が鳴り、斜めの支柱が石壁を支える。'],
      ['裂缝两头钉下木桩，守堤人蹲下量了量。', 'The watchman measures between stakes flanking the crack.', '堤の番人がひびの両端に杭を打ち、間隔を測る。'],
      ['这段还在填缝，下一段的石料已码齐。', 'While one stretch gets patched, stones await the next.', '一段を埋める脇に、次の区間の石が積んである。']
    ],
    patrol: [
      ['又一队提灯赶来，靴声一直响到栈桥尽头。', 'More boots drum all the way to the pier head.', '巡回の灯が増え、桟橋の先まで靴音が続く。'],
      ['两班人在栈桥当中碰头，认准各自要巡的那一段。', 'Two patrols meet halfway to divide the route.', '二班が桟橋の半ばで落ち合い、持ち場を確かめる。'],
      ['巡灯照旧在街角折回，远处只听见潮声。', 'The patrol turns back at the corner. Beyond it, only the sound of the tide.', '見回りの灯はいつもの角で引き返し、その先には潮騒だけ。'],
      ['沿街的住户推开门，提灯照向栈桥。', 'Neighbors hold lamps out over the pier from their doors.', '近所の人が戸を開け、手元の灯りで桟橋を照らす。']
    ],
    grain: [
      ['粮袋在船舷边晃荡，岸上的木板还等着装船。', 'Grain sacks swing over planks waiting on the quay.', '舷側で穀物の袋が揺れ、岸の板材は積み込みを待つ。'],
      ['粮商收起钱秤，码头工挽袖下舱搬货。', 'The merchant stows the scales. Dockhands head below to work off the bill.', '商人が秤をしまい、荷役人たちが袖をまくって船倉に下りる。'],
      ['木板还捆在岸上，粮商把样粮倒回袋里。', 'Planks stay ashore. The trader bags the sample grain.', '板材は岸に残り、商人が見本の穀物を袋に戻す。'],
      ['两船隔水相望，一船载粮，一船摞满木板。', 'Two ships wait bow to bow, one with grain, one with planks.', '穀物を積んだ船と板材を積んだ船が向かい合って待つ。']
    ],
    clinic: [
      ['烛莓街的窗灯都熄了，诊室还在捣药。', 'The street goes dark. A pestle taps in the clinic.', '通りの灯が消えても、診療所から薬をすり潰す音がする。'],
      ['来帮忙的街坊挎着药篮，在诊室门前候着。', 'Neighbors wait outside with baskets of medicine.', '手伝いに来た近所の人が薬籠を手に戸口で待つ。'],
      ['门边的长凳往旁一挪，只给担架留了道。', 'Benches move aside. Only stretchers pass through.', '長椅子を脇へ寄せ、急患の担架だけを通す。'],
      ['医师提箱挨家叩门，轻轻推回递来的铜币。', 'The doctor goes door to door, waving coins away.', '家々を回る医師が、差し出された銅貨をそっと返す。']
    ],
    buoy: [
      ['锚链哗啦啦沉下去，浮标回到旧航道口。', 'Chain rattles down at the old channel entrance.', '鎖が音を立てて沈み、浮標が元の水路口へ戻る。'],
      ['小艇贴近漂偏的浮标，船头正架起一盏灯。', 'A crew rigs a lamp beside the wayward buoy.', '流された浮標に小舟を寄せ、舳先に灯りを据える。'],
      ['岸上燃起警火，提醒来船浮标已偏了位。', 'A shore brazier warns ships of the drifting buoy.', '岸でかがり火をたき、浮標のずれを船に知らせる。'],
      ['两串浮标在浪尖起伏，各领出一条水路。', 'Two strings of buoys rise and fall, one per channel.', '浮標が二列、波に揺れながら別々の水路を示す。']
    ],
    dock: [
      ['旧板撬起，新铺的厚木还透着松脂香。', 'Old boards lift away. Fresh planks smell of pine.', '古い板を剥がすと、新しい厚板から松脂が香る。'],
      ['一块厚板横跨破口，两头正往实处钉。', 'A thick plank spans the gap. Nails tap at both ends.', '穴に厚板を渡し、両端を丈夫な板に打ち付ける。'],
      ['木栏拦住半幅栈道，脚步声排成了一列。', 'A rail closes half the pier. Feet pass in single file.', '柵が桟橋の半分を塞ぎ、足音が一列に続く。'],
      ['中间几块新板泛着浅黄，两边还是旧木。', 'Pale new boards run between two worn edges.', '真ん中に真新しい板が並び、両端には古い板が残る。']
    ],
    school: [
      ['海图铺满课桌，孩子们沿着潮线描了一遍。', 'Children trace tide lines on a chart across the desks.', '机に広げた海図を子どもたちが指でなぞる。'],
      ['两位船长在讲台边碰头，商量谁先讲潮汐。', 'Two captains decide who’ll teach the tides first.', '教壇の脇で船長二人が潮の話をする順番を決める。'],
      ['孩子们一人抱一本图册，蹲在堤边翻看。', 'Each child opens a new atlas by the seawall.', '一人一冊ずつ図帳を抱え、子どもたちが堤で開く。'],
      ['孩子们围坐在摇晃的船舱里，听老师讲潮汐。', 'Children sit in a rocking cabin for a lesson on tides.', '揺れる船室で子どもたちが輪になり、潮の話を聞く。']
    ],
    tax: [
      ['税亭外贴出统一的税额，渔民和商户都挤上前看。', 'Fishers and traders crowd around a single posted rate.', '徴税所に一律の額が貼られ、漁師と商人が寄ってくる。'],
      ['税吏数出返港船能少缴的几枚铜币，拨到一旁。', 'A clerk sets aside the coins returning crews won’t have to pay.', '徴税人が帰港時に差し引く銅貨を脇へよける。'],
      ['收钱的匣子先合上，船名仍逐一记着。', 'The clerk closes the cashbox but keeps noting down each ship’s name.', '集金箱はいったん閉じ、船名だけを控えていく。'],
      ['税吏指着费率表，一档一档讲给船主听。', 'A clerk traces the tiers of fees for a shipowner.', '徴税人が船主に料金表を一段ずつ指して見せる。']
    ],
    coldstore: [
      ['冷风钻过门缝，工匠正把新封条压进去。', 'A cold draft slips past the seal being fitted.', '冷気の漏れる戸の隙間に新しい詰め物を押し込む。'],
      ['冰库深处腾出一角，空鱼架正往里搬。', 'Empty racks go into a spare corner of the icehouse.', '氷室の奥に一角を空け、魚を置く棚を運び込む。'],
      ['鱼筐上还沾着碎冰，伙计们已在市口叫卖。', 'Ice still clings to the baskets as the hawkers call.', '氷のかけらが付いた籠ごと、魚を市に出す。'],
      ['隔壁仓门开了，两边伙计接力传鱼筐。', 'Workers pass baskets of fish into the warehouse next door.', '隣の倉の戸が開き、両方の倉の作業員が魚籠を手渡しで運ぶ。']
    ],
    fire: [
      ['从晨钟练到暮钟，水桶在手里传了又传。', 'From dawn bell to dusk, buckets pass down the line.', '朝の鐘から夕の鐘まで、何度も桶を手渡す。'],
      ['两队人隔着空地站好，各自脚边一只水桶。', 'Two teams line up in the yard, a pail at each end.', '二班が広場の両側に並び、足元に桶を一つずつ置く。'],
      ['防火须知递到手里，纸上还带着油墨味。', 'The fire rules smell of fresh ink as they go round.', '配られた火の用心の心得はまだインクの匂いがする。'],
      ['夜巡的提灯挨个照过仓门边的炭盆。', 'A watch lamp passes over each brazier by the doors.', '夜回りの灯が倉の戸口の火鉢を一つずつ照らす。']
    ],
    fuel: [
      ['初霜还没落，满载的煤车已在仓门口等着。', 'Coal carts wait to unload before the first frost.', '初霜の前に、石炭を満載した荷車が倉の前で待つ。'],
      ['大炉旁摆着满满一筐煤，小炉旁只有半筐。', 'A full basket for the big furnace, half for the small.', '大きな炉には籠いっぱい、小さな炉には半分の石炭。'],
      ['煤铲刮过旧仓地面，黑灰簌簌落进桶里。', 'A shovel scrapes the old coal bin. Dust fills the pail.', '古い貯炭庫でシャベルが床をこすり、黒い粉が落ちる。'],
      ['仓管拿木条刮平煤筐，筐筐都齐着边。', 'A keeper levels each basket of coal to the brim.', '倉番が板で石炭をならし、どの籠も縁までそろえる。']
    ],
    ferry: [
      ['末班铃后又响一声，伊沃重新放下跳板。', 'One more bell after the last call. Ivo lowers the gangplank again.', '最終便の鐘がもう一度鳴り、イーヴォが再び渡し板を下ろす。'],
      ['头批旅客挪到岸边，下一批还在棚底避雾。', 'One group steps out. The next waits under cover.', '先の客が岸に出て、次の客はまだ屋根の下で待つ。'],
      ['钟楼敲到老时辰，伊沃才解开船缆。', 'Ivo waits for the usual bell before casting off.', 'いつもの時刻に鐘が鳴り、イーヴォがようやく綱を解く。'],
      ['候船人退开一步，让救援队先抬担架上船。', 'Passengers step aside as rescuers carry a stretcher aboard.', '客が一歩下がり、救助隊の担架を先に通す。']
    ],
    exchange: [
      ['粗绳一捆捆码在岸边，整排零件箱等着交货。', 'Coils of rope and rows of parts await handover.', '岸には綱の束と部品箱がずらりと並び、引き渡しを待つ。'],
      ['跳板前只摆了一捆新绳和一小箱零件。', 'Just one coil and a small parts box wait by the plank.', '渡し板の前には新しい綱が一束と部品の小箱が一つ。'],
      ['绳卷推回货架，零件箱重新扣上搭扣。', 'Rope goes back on the shelf. The parts chest clicks shut.', '綱を棚に戻し、部品箱の留め金を掛け直す。'],
      ['两边的船员凑在一张报关单前核对货号。', 'Both crews check cargo marks on one customs form.', '両船の乗組員が一枚の申告書で荷印を確かめる。']
    ],
    ledger: [
      ['莉瑟用尺压住账页，核完一笔挪下一行。', 'Lise moves her ruler down the ledger, checking one sale at a time.', 'リーゼが一件確かめるたびに、帳簿に当てた定規を一行ずつ下げる。'],
      ['朝街的木架旁，莉瑟正把长长的清单展开。', 'Lise unrolls the long list by the noticeboard facing the street.', '通りに面した掲示板の脇で、リーゼが長い明細を広げる。'],
      ['旧账本合上了，漏记的回执还搁在一旁。', 'The ledger shuts. The unrecorded receipt lies beside it.', '帳簿を閉じても、記入漏れの受領書は脇に残る。'],
      ['莉瑟把回执搁在账页旁，用手指逐行比对。', 'Lise lays the receipt beside the ledger and runs a finger between the two.', 'リーゼが帳簿の横に受領書を置き、指でたどりながら照らし合わせる。']
    ],
    advance: [
      ["货行掌柜把钱袋往前一推，铜子哗啦一响。", "Coins jingle as the merchant slides a purse across.", "商人が金袋を押し出すと、銅貨がじゃらりと鳴る。"],
      ["工人双手接过粮袋，袖口沾了几粒麦子。", "A worker takes the sack, catching a few grains in his cuff.", "荷役人が両手で袋を受け取り、袖口に麦粒が残る。"],
      ["两把货钩刚摘走，剩下两把还在墙上晃。", "Two hooks come off the wall. The other two still sway.", "荷鉤を二本外すと、壁に残る二本がまだ揺れている。"],
      ["账房挑出一枚船形木筹，等船主付定钱。", "The clerk picks out a berth token and waits for the deposit.", "帳場係が船の印の木札を選び、船主の手付金を待つ。"]
    ],
    anchorage: [
      ["船工沿甲板量开两条锚链，一长一短。", "Deckhands measure out two anchor chains, one long, one short.", "甲板で船乗りたちが長短二本の錨鎖を測る。"],
      ["水下传来两声闷响，潜水员扳开了链环。", "Two dull knocks underwater as the diver works the chains apart.", "水底でごつごつと二度鳴り、潜り手が鎖の絡みを解く。"],
      ["两边的锚先后落水，中间空出一船的宽。", "Anchors splash down a ship’s width apart.", "左右で錨が次々に沈み、間に船一隻分の水面が空く。"],
      ["水手蹲在浮筒旁，给短缆的一头编绳眼。", "A sailor crouches by a buoy, splicing an eye in a short line.", "水夫が浮標のそばにかがみ、短いもやい綱の端に輪を編む。"]
    ],
    apprentice: [
      ["师傅把学费袋推回去，俯身调起刨刀。", "The master pushes the fee back and sets the plane blade.", "親方は月謝の袋を押し返し、かんなの刃を調える。"],
      ["孩子们围着那张工作台，挨个报上时辰。", "Around the lone bench, each child calls out a time.", "一台きりの作業台を囲み、子どもたちが順に希望の時刻を告げる。"],
      ["最沉的钱袋落在台上，木刨换了双手。", "The heaviest purse lands on the bench. The plane changes hands.", "一番重い金袋が台に載り、かんなが新しい手に渡る。"],
      ["两个学徒在跳板前扎紧各自的工具卷。", "Two apprentices tie up their tool rolls at the gangplank.", "渡し板の手前で、見習い二人がそれぞれの道具包みを結ぶ。"]
    ],
    archive: [
      ["抄手用纸条盖住债主和欠债人的姓名。", "The copyist covers both names on the debt slip with paper.", "写字生が細い紙で貸し手と借り手の名を隠す。"],
      ["铜币搁上桌角，管簿人这才翻开厚册。", "A coin lands on the desk. Only then does the clerk open the ledger.", "机の隅に銅貨が置かれ、ようやく係が厚い台帳を開く。"],
      ["账房递出一页船期，手肘还压着原簿。", "The clerk hands over the sailing dates, one elbow on the ledger.", "帳場係は原簿を肘で押さえたまま、出航日の控えを渡す。"],
      ["书架旁腾出一片空地，长桌刚抬到门口。", "Space clears by the shelves as the first long table reaches the door.", "書棚の脇が片づき、最初の長机が戸口まで運ばれてくる。"]
    ],
    auction: [
      ["拍卖槌收回腰间，封箱还留在原架上。", "The auctioneer tucks the gavel away. The sealed crate stays put.", "競り人が木槌を腰に戻し、封をした箱は棚に残る。"],
      ["验货人把半张提单凑到箱上的蜡印旁。", "The inspector holds the torn bill of lading beside the wax seal.", "検査人が半分に裂けた船荷証券を箱の封蝋に寄せる。"],
      ["“成交！”槌头敲上圆木垫，箱子归了买主。", "“Sold!” The gavel cracks down and the buyer claims the lot.", "「落札！」丸い台に木槌が響き、箱は買い手のものになる。"],
      ["账房另备了只空钱袋，袋口夹着寄卖单。", "The clerk clips a consignment slip to a separate empty purse.", "帳場係が空の金袋を別に用意し、口に委託販売の伝票を挟む。"]
    ],
    awning: [
      ["酒客贴墙收拢长凳，担架顺着石板转过弯。", "Drinkers slide the bench against the wall as the stretcher rounds the bend.", "客が長椅子を壁に寄せ、担架が石畳の角を曲がる。"],
      ["木匠把两条凳腿交叉，拿锥子点出轴眼。", "The carpenter crosses two stool legs and marks the pivot with an awl.", "木工が腰掛けの脚を交差させ、きりで軸穴の位置をつける。"],
      ["最后一张长凳抬进屋，担架直穿街心。", "The last bench goes indoors. The stretcher passes straight through.", "最後の長椅子が店に入り、担架が通りの真ん中を抜ける。"],
      ["石匠在侧门两旁弹上墨线，要砌道拱门通往后巷。", "The mason snaps chalk lines on either side of the alley door.", "石工が裏路地に面した脇戸の両側にアーチの墨を打つ。"]
    ],
    barrels: [
      ["花根连土挪进陶盆，空桶咚咚滚上车。", "Roots and soil go into pots. Empty barrels rumble onto the cart.", "花を土ごと鉢に移し、空樽をごろごろと荷車に載せる。"],
      ["绿窗下，领桶人翻出木牌，拭去沾着的泥。", "Under the green shutters, a man wipes soil off his barrel token.", "緑の窓の下で、樽を受け取る人が木札の泥をぬぐう。"],
      ["满载油桶的车压过石缝，桶盖纹丝不动。", "A cart of oil jolts over the cobbles. Every lid holds fast.", "油樽を積んだ荷車が石畳で跳ねても、蓋はびくともしない。"],
      ["货棚里挪走两摞箱子，给箍桶台腾地方。", "Two stacks of crates come out to make room for the cooper’s bench.", "荷小屋から木箱を二山運び出し、樽職人の作業台の場所を空ける。"]
    ],
    bells: [
      ["铸钟匠张开两臂，量出新钟宽阔的钟腹。", "The bell founder spreads both arms to gauge the new bell’s girth.", "鋳物師が両腕を広げ、新しい鐘の胴の幅を測る。"],
      ["彩旗在鱼筐上方一抖，前排齐齐举起手。", "A flag snaps above the fish baskets. The front row bids as one.", "魚籠の上で旗がはためき、最前列の手が一斉に上がる。"],
      ["雾气漫过空拍台，只听见远堤的船钟。", "Fog rolls over the empty auction block. Only the harbor bell sounds.", "空の競り台を霧が包み、遠い堤の船鐘だけが響く。"],
      ["拍卖人先用红布裹紧钟舌，试了试绳结。", "The auctioneer wraps the clapper in red cloth and tests the knot.", "競り人が鐘の舌を赤布で包み、結び目を引いて確かめる。"]
    ],
    boatyard: [
      ["粗缆绷紧，商船的龙骨稳稳坐上木架。", "The hawser goes taut. The merchant ship’s keel settles on the cradle.", "太綱が張り、商船の竜骨が木の船台にすっと収まる。"],
      ["棚工蹲到水线旁，等潮水托起商船。", "A yard hand crouches at the waterline, waiting for the tide to lift the ship.", "船大工が水際にしゃがみ、満ち潮が商船を浮かすのを待つ。"],
      ["小艇收了桅杆，带鱼鳞的绳头滑过滚木。", "The skiff’s mast comes down. A scaly rope end slides over the rollers.", "小舟が帆柱を倒し、魚の鱗がついた綱先がころの上を滑る。"],
      ["工人沿旧滑道右侧摆下第一排新滚木。", "Workers lay out the first rollers to the right of the old slipway.", "職人たちが古い船台の右側に、新しいころを一列並べる。"]
    ],
    bond: [
      ["债主接过整袋本金，账房收回债契。", "The lender takes the principal in full. The clerk gets the bond back.", "貸し手が元金を全額受け取り、帳場係が証文を取り戻す。"],
      ["债主展开契卷，石匠搁下锤子凑过来看。", "The lender unrolls the bond. A mason puts down his hammer to look.", "貸し手が証文を広げ、石工が槌を置いてのぞき込む。"],
      ["几枚利钱落进掌心，封好的契卷还在桌上。", "A few coins of interest change hands. The sealed bond stays on the table.", "利息の硬貨が数枚、手のひらに落ちる。封をした証文は卓上に残る。"],
      ["船锚铜牌换了钱袋，小船解缆让出泊位。", "A purse changes hands for the brass berth token. A skiff makes way.", "金袋と引き換えに錨の銅札が渡り、小舟がもやいを解いて場所を譲る。"]
    ],
    boundary: [
      ["两户各拉住量绳一端，绳子贴着门槛绷直。", "Each household takes an end and pulls the measuring cord taut.", "両家が測り縄の端を持ち、敷居に沿ってぴんと張る。"],
      ["木匠把长轨贴上墙，试着比了比门宽。", "The carpenter holds a rail to the wall to check the door’s width.", "大工が長いレールを壁に当て、扉の幅と見比べる。"],
      ["门扇卸下来斜靠墙边，空铰链吱呀一响。", "The doors lean against the walls. An empty hinge squeaks.", "外した扉を壁に立て掛けると、残った蝶番がきしむ。"],
      ["收租人沿门前画了线，宽车在街口掉头。", "The collector marks off the rented strip. A wide cart turns back.", "集金人が戸口に区切りの線を引き、幅広の荷車が通りの入口で引き返す。"]
    ],
    broker: [
      ["蓝衣通译俯向小摊：“这位客人问，多少一斤？”", "The interpreter in blue leans in. “He wants to know how much per pound.”", "青い服の通訳が露店に身を寄せる。「一斤いくらかって」"],
      ["买主数完货款，另拈一枚金币递给通译。", "The buyer counts out the price and slips the interpreter a gold coin.", "買い手が代金を数え、別に金貨を一枚通訳に渡す。"],
      ["红黄两撮香料分落两盘，秤杆轻轻一颤。", "Red spice in one pan, yellow in the other. The beam quivers.", "赤と黄の香辛料が左右の皿に落ち、天秤のさおが小さく揺れる。"],
      ["通译把两种文字的价单并排铺到桌上。", "The interpreter lays out two price lists, one in each language.", "通訳が二か国語の値段表を一枚ずつ机に並べる。"]
    ],
    canal: [
      ["闸工拿起木牌，给第二道闸再钻一个孔。", "The lock keeper drills a second hole in the pass for the next gate.", "水門番が次の門のために、通行札にもう一つ穴を開ける。"],
      ["红白量杆横过甲板，两头恰好搭上船舷。", "A red and white gauge spans the deck from rail to rail.", "赤白の測り棒が甲板を横切り、両端が舷に載る。"],
      ["第二道闸门向两侧退开，收钱人缩回了手。", "The second lock opens and the toll keeper draws back his hand.", "二つ目の水門が左右に開き、料金係が差し出した手を引っ込める。"],
      ["闸工从腰间解下铜钥匙，等商会来接手。", "The keeper unhooks the brass key and waits for the guild to take over.", "水門番が腰から真鍮の鍵を外し、商会の引き継ぎを待つ。"]
    ],
    capstan: [
      ["硬木齿咔哒咬合，六双手推着长杆往前走。", "The hardwood tooth clicks into place. Six pairs of hands push on.", "堅木の歯がかちりとかみ合い、六人が棒を押して歩き出す。"],
      ["铁匠把断齿的轮子按进砂里，压出铸模。", "The smith presses the damaged wheel into sand to make a mold.", "鍛冶屋が歯の欠けた輪を砂に押しつけ、鋳型を取る。"],
      ["大包拆成小捆，脚夫一侧身把货扛上肩。", "The load comes apart in bundles. A porter swings one onto his shoulder.", "大荷物を小分けにし、荷担ぎが身をひねって一つ肩に載せる。"],
      ["牛肩上的轭往前一沉，滑轮上的绳索绷直了。", "The ox leans into its yoke. The line pulls taut over the pulley.", "牛がくびきに体重をかけ、滑車の綱がぴんと張る。"]
    ],
    charter: [
      ["公仓的两车货推进舱里，正好填满空处。", "Two cartloads from the public stores fill the last gap in the hold.", "共同倉庫からの荷車二台分で、船倉の隙間がちょうど埋まる。"],
      ["水手把空舱隔出一边，留给邻港的蓝带货捆。", "Sailors set aside one side of the hold for the next port’s blue-tied bales.", "船員が船倉の片側を空け、隣港の青い帯の荷を待つ。"],
      ["船主挨个拍过三只散箱，报了三回运价。", "The skipper taps each of the three crates and names a price for each.", "船主が三つの木箱を順にたたき、一箱ずつ運賃を告げる。"],
      ["船主摊开回程货单，指尖点了点那排铁箍桶。", "The skipper opens the return manifest and points to the iron-bound barrels.", "船主が帰り荷の明細を広げ、鉄のたがをはめた樽の列を指す。"]
    ],
    charts: [
      ["船员接过标好礁石位置的纸片，把铜币揣回兜里。", "A sailor pockets his coin and takes the slip marking the reef.", "船乗りが礁の位置を記した紙を受け取り、銅貨を懐に戻す。"],
      ["旧海图一卷卷扎紧，摊主把它们收进木箱。", "The vendor ties up the old charts and packs them away in a crate.", "店主が古い海図を一巻きずつ縛り、木箱にしまう。"],
      ["船员凑到矮墙前，照着告示补上两岬间的礁。", "At the wall, sailors copy the reef between the headlands onto their charts.", "船乗りが塀の掲示を見ながら、二つの岬の間に礁を描き足す。"],
      ["测绘员摊开新纸，拿圆规量起两岬的间距。", "The chartmaker lays out fresh paper and spans the headlands with dividers.", "製図師が新しい紙を広げ、コンパスで二つの岬の間を測る。"]
    ],
    convoy: [
      ["护航船收住帆，等盐船慢慢靠到身边。", "The escort shortens sail and waits for the salt ship to draw alongside.", "護衛船が帆を絞り、塩船がゆっくり横に並ぶのを待つ。"],
      ["备用白帆迎风鼓起，盐船追上了队尾。", "The spare white sail fills and the salt ship catches the convoy’s tail.", "予備の白帆が風をはらみ、塩船が船団の最後尾に追いつく。"],
      ["盐船独自驶出湾口，身后拖着一道长长的白浪。", "The salt ship leaves the bay alone, trailing a long white wake.", "塩船が一隻で湾を出て、長く白い航跡を引く。"],
      ["第二艘护船折回盐船旁，前队照旧扬帆。", "A second escort turns back to the salt ship as the lead group sails on.", "二隻目の護衛船が塩船の横へ戻り、先頭の一団は帆を張って進む。"]
    ],
    council: [
      ["红帽街坊坐下就问：“下一条街，轮到谁来？”", "The neighbor in the red cap sits down. “Who’s next from your street?”", "赤帽の住人が腰を下ろし、「次の通りからは誰が来る？」と振り向く。"],
      ["草帽渔民拉开椅子，先问外岛补给船的事。", "The fisherman in the straw hat sits down and asks about island supplies.", "麦わら帽子の漁師が椅子を引き、まず離島の補給船の話を切り出す。"],
      ["椅面上的帽子挪开，几只钱袋挤在了一起。", "The hats come off the seat. Bidders’ purses jostle for room.", "座面から帽子がどけられ、入札者の金袋がひしめく。"],
      ["木匠量起旁听长凳，书记员另卷好一张白纸。", "A carpenter measures for a bench as the clerk rolls up a blank petition sheet.", "大工が傍聴用の長椅子の寸法を取り、書記が連署用の白紙を巻く。"]
    ],
    credit: [
      ["布商把四卷麻布拢到一处，翻开赊账簿。", "The draper gathers four rolls of linen and opens the credit ledger.", "布商が麻布を四反まとめ、掛け売りの帳面を開く。"],
      ["同行接过羽毛笔，低头细看担保书的末行。", "A fellow merchant takes the quill and studies the last line of the guarantee.", "同業者が羽根ペンを受け取り、保証書の最終行に目を凝らす。"],
      ["“带上现钱再来。”布商扣上横木，铁锁咔哒一声。", "“Come back with cash.” The draper drops the bar and the lock clicks shut.", "「現金を持っておいで」布商が横木を下ろし、錠がかちりと鳴る。"],
      ["“鱼抵一半。”两尾银鱼滑进秤盘，秤砣翘起。", "“Fish will cover half.” Two silvery fish slide into the pan. The weights rise.", "「半分は魚で」銀色の魚が二尾、皿に滑り込み、分銅が浮く。"]
    ],
    curfew: [
      ["守门人比着掌心，削出菱形的夜行牌。", "The guard carves a diamond pass the size of his palm.", "門番が手のひら大のひし形に夜の通行札を削る。"],
      ["守卫提灯跨过门槛，奶罐一路叮当。", "The guard steps through with his lamp, milk cans clanking behind him.", "門番の提灯に続いて、牛乳缶がかたかたと門をくぐる。"],
      ["天边刚泛白，车夫就听见门闩一响。", "At first light the driver hears the bolt slide back.", "空が白む頃、御者の耳にかんぬきの外れる音が届く。"],
      ["木匠拿奶罐比了比，给碎冰多留一圈。", "The carpenter measures around a can, allowing room for ice.", "大工は牛乳缶の周りに砕いた氷の分も見込んで寸法を取る。"]
    ],
    dice: [
      ["账房绕过那只摊开的手，把钱递给了做工的人。", "The clerk reaches past an open palm to pay the man who earned it.", "帳場の男は差し出された手をよけ、働いた本人に金を渡す。"],
      ["老人挤到两人中间，抬手请双方先坐。", "An elder squeezes between them and motions for both to sit.", "年寄りが二人の間に入り、まず座るよう手で促す。"],
      ["桌腿咔哒一折，讨债的人却没跟着走。", "The table folds with a snap. The creditor stays put.", "ぱたんと卓が畳まれても、取り立ての男は動かない。"],
      ["木匠在柜板上分好格，一格摆一把小锁。", "The carpenter marks out the lockers and lays a lock on each square.", "大工が板に仕切り線を引き、一枠ずつ小さな錠を置く。"]
    ],
    driftwood: [
      ["两岸的粗索猛地一绷，圆木撞成一片。", "The rope snaps taut across the bay and logs knock together.", "両岸を結ぶ綱がぴんと張り、丸太がごつごつとぶつかる。"],
      ["一根木头滚上石阶，一枚铜钱落进湿手。", "A log is hauled up the steps and a coin drops into a wet palm.", "丸太が石段に上がると、濡れた手に銅貨が一枚落ちる。"],
      ["芬恩拓下烙印，托人送到山上林场去。", "Finn sends a rubbing of the brand up to the logging camp.", "フィンが焼き印を紙に写し、山の伐採場へ使いを出す。"],
      ["船工趁水浅，朝小湾斜斜拉了道桩线。", "In the shallows the crew strings a line for posts toward the cove.", "潮が引いた隙に、入り江へ斜めに杭打ちの水糸を張る。"]
    ],
    drywall: [
      ["泥瓦匠挪开蛤篮，沿着粉线绷直了绳。", "The mason moves the clam basket and pulls a string taut along the chalk.", "石工が貝籠をどけ、白線に沿って水糸をぴんと張る。"],
      ["挖蛤人领着石匠，绕滩插下一圈短桩。", "A clam digger guides the mason as he stakes a curve around the beds.", "貝掘りの案内で、石工が干潟を回り込むように杭を打つ。"],
      ["木桩一根根立起，桩间还过得去蛤篮。", "The piles go in with room for a clam basket between them.", "打ち込んだ杭と杭の間には、貝籠が通るだけの隙間がある。"],
      ["石匠在潮水进出的地方，先量好闸门的宽窄。", "The mason measures the gate opening where the tide runs in.", "石工が潮の通り道で水門の幅を測る。"]
    ],
    dye: [
      ["蓝靛缸沿岸排开，洗衣妇抱起白床单。", "Indigo vats line the bank. A washerwoman gathers up her white sheets.", "岸に藍がめが並び、洗濯女が白いシーツを抱え上げる。"],
      ["染工蹲在滩上，划出前后相连的两口池。", "The dyer crouches to trace two linked settling ponds in the sand.", "染め職人が浜にしゃがみ、二つの沈殿池をつないで描く。"],
      ["洗衣石上响起一片棒槌声，水花四溅。", "Laundry paddles beat against the stones, sending up spray.", "洗い石に洗濯棒の音が響き、水しぶきが飛ぶ。"],
      ["布商迎风抖开一匹布，量起横杆的长度。", "The merchant unfurls a bolt in the breeze to size the drying rail.", "布商人が風に布を広げ、干し竿の長さを測る。"]
    ],
    fishrun: [
      ["圆网扑通落水，等潮的船收起了帆。", "The cast net hits the water with a splash. Waiting ships furl their sails.", "投網がざぶんと広がり、潮待ちの船が帆を畳む。"],
      ["领航的小艇贴着岩岸，一竿竿试水深。", "A scout boat hugs the rocks, sounding the water pole by pole.", "先導の小舟が岩岸沿いに竿を差して水深を探る。"],
      ["湿网卷上木架，帆船从两标之间穿过。", "Wet nets wind onto the rack as a sailboat slips between the buoys.", "濡れた網が巻き取られ、帆船が浮標の間を抜ける。"],
      ["鱼贩拿网口比着石岸，圈出活鱼池的位置。", "The buyer sizes up the net mouth and marks out a pool on the bank.", "魚屋が網口の幅に合わせ、石岸に生けすの場所を取る。"]
    ],
    flags: [
      ["裁缝把布条横着摆一面，竖着摆一面。", "The tailor lays stripes across one flag and down the other.", "仕立屋が片方の旗に横向き、もう片方に縦向きに布を並べる。"],
      ["铜哨连响几声，岸上跟着传来孩子的哭声。", "A few sharp blasts on the brass whistle set a child crying ashore.", "真鍮の笛が数回鳴ると、岸から子供の泣き声が上がる。"],
      ["旗手拢手喊得嗓子发沙，下一条船又来了。", "The signalman cups his hands, already hoarse as the next boat draws near.", "両手を口に当てた旗振りの声がかすれ、もう次の船が来る。"],
      ["木匠把两根长臂平放在台上，钻出轴孔。", "The carpenter lays both signal arms flat and bores the pivot holes.", "大工が信号用の腕木を二本台に寝かせ、軸穴を開ける。"]
    ],
    foundry: [
      ["棚户卷起铺盖，拆屋人搭好第一架梯子。", "Families roll up bedding as the wrecking crew sets its first ladder.", "住人が寝具を丸めるそばで、解体の職人が最初のはしごを掛ける。"],
      ["隔壁人家接过红瓦，一片片码在檐下。", "The neighbors take delivery of red tiles and stack them under the eaves.", "隣家の人が赤い瓦を受け取り、軒下に一枚ずつ積む。"],
      ["草梢刚被风压弯，炉边的风箱就歇了。", "The thatch bends in the wind and the bellows fall silent.", "風に茅の穂先がなびくと、炉のふいごがぴたりと止まる。"],
      ["水车旁的守夜人攥紧麻管，抬头盯住屋脊。", "By the water cart the watchman grips the hose, eyes on the roof ridge.", "水桶を積んだ荷車の脇で、見張りが麻のホースを握り、棟を見上げる。"]
    ],
    granary: [
      ["车夫双手扶住空箱，木匠把箱底钉在车板上。", "The driver steadies an empty crate as the carpenter nails it to the cart.", "御者が空箱を押さえ、大工が荷台にくぎで留める。"],
      ["仓管点完到货的豆袋，才解开腰间的钱袋。", "Only after counting the sacks delivered does the keeper untie his purse.", "倉番は届いた豆袋を数え終えてから、腰の財布のひもを解く。"],
      ["上坡的车只装盐砖，豆袋还堆在码头。", "A cart heads uphill loaded with salt blocks. The bean sacks stay behind.", "塩の塊を積んだ荷車が坂を上る。豆袋は岸壁に残ったままだ。"],
      ["两只提篮顺坡挪动，豆子一颗颗落进篮底。", "Two baskets inch along the slope, beans pattering into them.", "坂道を少しずつ進む二つの籠に、豆がぱらぱらと落ちる。"]
    ],
    gutter: [
      ["铁铲掀起一团黑泥，积水打着旋往下走。", "A shovelful of black muck comes up and water spirals down.", "シャベルで黒い泥をすくうと、たまり水が渦を巻いて引いていく。"],
      ["铁匠量过沟沿，把篮耳往外又弯了弯。", "The smith measures the drain and bends the basket handles farther out.", "鍛冶屋が溝の幅を測り、籠の取っ手をもう少し外へ曲げる。"],
      ["泵柄吱呀响着，车轮从盖严的沟板上滚过。", "The pump handle creaks as wheels roll over the covered drain.", "ポンプの柄がきしみ、車輪が溝のふたを渡る。"],
      ["铺主还系着围裙，长柄抄网先捞起一团麻。", "Still in his apron, the shopkeeper fishes out a wad of hemp.", "前掛け姿の店主が長い柄の網で麻くずをすくい上げる。"]
    ],
    hay: [
      ["草叉一路摊到坪边，货车只好停在外头。", "Pitchforks spread hay to the edge of the yard. Carts wait outside.", "干し草が広場の端まで広げられ、荷車は外で待つ。"],
      ["马夫把压草用的木条一根根递上屋顶。", "The groom passes up slats to hold the hay down on the roof.", "馬丁が干し草を押さえる細板を一本ずつ屋根へ渡す。"],
      ["热草芯挑到空地上，草垛中央空了一大块。", "The steaming core lands on bare ground, leaving a hollow in the stack.", "湯気の立つ草を空き地へかき出すと、山の真ん中に穴が残る。"],
      ["木匠拿短木垫高底架，试着从下头伸进手。", "The carpenter props up the rack and tests the gap with a hand.", "大工が端材で棚をかさ上げし、下の隙間に手を入れてみる。"]
    ],
    heavyload: [
      ["石狮落回垫木，布兰特把吊索逐股翻看。", "The lion settles on its blocks. Brant checks the slack rope strand by strand.", "石の獅子が台木に戻り、ブラントが綱を一筋ずつ調べる。"],
      ["船工在石座两头各穿过一条新吊索。", "The crew threads a fresh sling under each end of the stone base.", "船乗りが石台の両端に新しい吊り綱を一本ずつ通す。"],
      ["吊钩空着升了回去，船主接过退还的吊费。", "The hook rises empty as the captain takes back the hoisting fee.", "空の鉤が上がり、船主が払い戻しの吊り賃を受け取る。"],
      ["岸边滚木排成一行，工人逐根比对粗细。", "Workers line up rollers on the quay and check their diameters.", "岸に丸太を並べ、職人が一本ずつ太さを見比べる。"]
    ],
    infirmary: [
      ["窗下两床蓝毯刚盖好，医师又拆开一卷绷带。", "The doctor tucks blue blankets around both patients and unrolls a fresh bandage.", "窓辺の二人に青い毛布を掛け、医師が包帯をもう一巻きほどく。"],
      ["左床的水手抬起胳膊，右床的被角还叠着。", "The sailor on the left lifts his arm. The next bed is still neatly made.", "左の寝台で水夫が腕を上げる。右の寝台は整えたままだ。"],
      ["医师摊开药单，请外港船长看看该分担哪几笔。", "The doctor spreads out the bill and asks which costs the visiting captain can cover.", "医師が薬代の明細を広げ、外港の船長にどの分を持てるか尋ねる。"],
      ["院里铺开白帆布，折床还捆在门边。", "White canvas unfurls in the yard. The cots are still bundled by the door.", "庭に白い帆布が広がり、折り畳み寝台はまだ戸口で束ねてある。"]
    ],
    insurance: [
      ["账房对着三份损单，把钱分成高低三摞。", "The clerk checks three claims and stacks the coins in three uneven piles.", "帳場で三隻の損害を照らし合わせ、硬貨を高さの違う三つの山に分ける。"],
      ["小船刚挨上码头，船主就伸手接住钱袋。", "The boat barely touches the quay before its owner reaches for the purse.", "小舟が岸壁に着くや、船主が手を伸ばして金袋を受け取る。"],
      ["赔款箱盖上了，船主们扛起成捆的长板。", "The cash box shuts. Shipowners shoulder bundles of long planks.", "金箱のふたが閉まり、船主たちが長い板の束を担ぐ。"],
      ["账房拿木片在箱里试分格，大船那格留得宽。", "The clerk tries dividers in the chest, leaving a wider slot for big ships.", "帳場の男が箱に仕切り板を仮置きし、大船の分を広めに取る。"]
    ],
    keys: [
      ["见证人一点头，夜班人这才接过钥匙。", "The brass keys change hands only when the witness nods.", "立会人がうなずいて、ようやく真鍮の鍵束が手渡される。"],
      ["锁匠量过门框，把两把不同的锁分放两侧。", "The locksmith measures the frame and sets a different lock on either side.", "錠前師が戸枠を測り、左右に形の違う錠を置く。"],
      ["管事独自拎起整串钥匙，铜环碰得叮当响。", "The steward lifts the whole bunch alone, brass rings jingling.", "管理人が一人で鍵束を丸ごと持ち上げ、真鍮の輪が鳴る。"],
      ["值夜人裁下一条白纸，贴着柜缝比了比。", "The night watch cuts a strip of paper and checks it against the cabinet seam.", "夜番が白い紙を細く切り、戸棚の合わせ目に当ててみる。"]
    ],
    kiln: [
      ["窑口的火光爬上石路，街边一扇扇窗合上了。", "Kiln light spills across the paving as shutters close one by one.", "窯の火が石畳を照らし、通りの窓が一つずつ閉まる。"],
      ["瓦匠爬上屋脊，竖起长竿，量量烟囱还得加高多少。", "A mason raises a pole from the ridge to gauge how much higher the chimney must go.", "職人が屋根の棟で竿を立て、煙突をあとどれだけ延ばすか測る。"],
      ["窑口暗了下去，烧窑人抬头看着风向。", "The kiln goes dark. The kiln tender looks up to see which way the wind blows.", "窯口の火が消え、窯焚きが顔を上げて風向きをうかがう。"],
      ["收砖人敲敲旧砖，挑出响声清脆的放在一旁。", "The buyer taps the old bricks and sets aside the ones that ring clear.", "買い手が古れんがをたたき、澄んだ音のするものを脇によける。"]
    ],
    lettersack: [
      ["读信人挨近水手，把第一声称呼念得很轻。", "The reader leans close and murmurs the greeting for the sailor alone.", "読み手が水夫に寄り添い、手紙の書き出しをそっとささやく。"],
      ["长凳那头有人踮起脚，往柱上系帘绳。", "At the far end of the bench someone stands on tiptoe to tie a curtain cord to the post.", "長椅子の端で、一人が背伸びして柱にカーテンのひもを結ぶ。"],
      ["水手把信揣进怀里，回到船上的木箱旁。", "The sailor tucks the letter inside his shirt and returns to the crate aboard.", "水夫は手紙を懐にしまい、舟の木箱のそばへ戻る。"],
      ["条纹衫水手接过信，轻声问他要不要回一封。", "The sailor in stripes takes the letter and quietly offers to write a reply.", "縞シャツの水夫が手紙を受け取り、返事も書こうかと小声で聞く。"]
    ],
    lighter: [
      ["芬恩刚把小艇贴稳，头一只木箱就落进艇里。", "Finn steadies his boat alongside just as the first crate comes down.", "フィンが小舟をぴたりと横付けすると、最初の木箱が下りてくる。"],
      ["船员用网兜裹紧压舱的重货，挂上吊钩。", "The crew draws a net tight around the heavy cargo and hangs it from the hook.", "船員が重い底荷を網で包み、吊り鉤に掛ける。"],
      ["大船掉头驶向深水，浅礁旁只剩一道白浪。", "The ship turns for deeper water, leaving a white wake by the reef.", "大船が深みへ向きを変え、浅瀬の岩に白い引き波だけが残る。"],
      ["木匠坐小艇去外湾，探好水深才给桩木做记号。", "A carpenter sounds the outer bay from a skiff before marking the piles.", "大工が小舟で外湾の深さを測り、杭に印を付ける。"]
    ],
    lime: [
      ["横栏往路中一架，车夫拉紧缰绳拐了弯。", "A barrier goes up across the road. The driver reins the cart around.", "道に柵が置かれ、御者が手綱を引いて角を曲がる。"],
      ["木匠沿墙排好三角支架，给车轮留出空当。", "The carpenter lines up triangular braces along the wall, leaving room for wheels.", "大工が壁沿いに三角の支えを並べ、車輪の通る幅を空ける。"],
      ["车轮擦墙而过，泥瓦匠提着抹刀跟在后头。", "The wheel grazes the wall. The plasterer follows with trowel in hand.", "車輪が壁をかすめ、左官がこてを手に後を追う。"],
      ["一瓢白粉倒进灰桶，抹刀搅得沙沙响。", "A scoop of white powder goes into the bucket. The trowel rasps as it stirs.", "白い粉をひとすくい桶に入れると、こてで練る音がざりざりと響く。"]
    ],
    lodging: [
      ["会堂两扇门一开，蓝毯子直铺到门槛。", "The hall doors swing wide on blue blankets laid right to the sill.", "会堂の両扉が開くと、敷居まで青い毛布が並んでいる。"],
      ["渔家推开门，朝石阶上的水手招了招手。", "A fisher opens the door and beckons to the sailors on the steps.", "漁師が戸を開け、石段の船乗りたちを手招きする。"],
      ["水手在舱里摊开睡席，湿气直往背上钻。", "The sailors feel the damp through their sleeping mats below deck.", "船倉に敷いたむしろから、背中に湿り気が伝わってくる。"],
      ["阁楼窗刚推开，一摞枕头就送上了楼。", "The attic window swings open as a stack of pillows comes up the stairs.", "屋根裏の窓を開けると、階下から枕がどっさり届く。"]
    ],
    lostfound: [
      ["「另一只也摆上来，看看能不能凑成一双。」", "“Set the other boot beside it. Let’s see if they make a pair.”", "「もう片方も並べてごらん。対になるかな」"],
      ["鞋匠把长靴放倒，指尖沿着红补丁摸过去。", "The cobbler lays the boot on its side and feels along the red patch.", "靴屋が長靴を横に寝かせ、赤い継ぎを指でなぞる。"],
      ["失物行腾出底下一格，把长靴收了进去。", "The clerk clears a bottom cubby for the lone boot.", "預かり所の係が下の棚を一つ空け、片方の長靴をしまう。"],
      ["「劳您站在柜台这边，看清是谁来领靴子。」", "“Stand here by the counter, please, so you can see who takes the boot.”", "「台のこちらで、誰が靴を受け取るか見届けてください」"]
    ],
    mail: [
      ["邮船的缆绳刚系牢，菜船就掉头出港了。", "As the mail boat ties up, the produce boat turns for open water.", "郵便船のもやいを取ると、野菜船は向きを変えて港を出る。"],
      ["「早上先卸菜，邮船留到傍晚再靠。」", "“Vegetables off first thing. Bring the mail boat in at dusk.”", "「朝は野菜を下ろす。郵便船は夕方に着けてくれ」"],
      ["菜筐照旧一筐筐上岸，邮船从桥边驶过。", "Baskets of greens come ashore as usual while the mail boat sails past the bridge.", "いつもどおり野菜のかごが陸に上がり、郵便船は橋のそばを通り過ぎる。"],
      ["水手把木筏系在埠头，伸手去接头一袋信。", "A sailor ties the raft to the quay and reaches for the first mailbag.", "船乗りがいかだを岸につなぎ、最初の郵袋に手を伸ばす。"]
    ],
    mirror: [
      ["木匠抬起百叶窗，往西楼的拱窗上比了比。", "A carpenter holds the shutter up to the west tower’s arched window for size.", "大工が西棟のアーチ窓に鎧戸を当て、寸法を見る。"],
      ["厚帆布从窗楣落下，石滩上的亮斑消失了。", "Heavy canvas drops over the window and the glare vanishes from the rocks.", "厚い帆布が窓を覆い、岩浜の照り返しが消える。"],
      ["封湾索上的浮球一晃，晚船抛下了锚。", "The floats bob on the barrier as the evening boat drops anchor.", "湾を仕切る綱の浮きが揺れ、夜の船が錨を下ろす。"],
      ["小艇横在礁石外，艇上的人举高了红灯。", "A crewman holds a red lamp high just off the reef.", "岩礁の沖に小舟が陣取り、乗り手が赤い灯を高く掲げる。"]
    ],
    missingnets: [
      ["横杆一落，门卫挨辆掀开车上的篷布。", "The gate bar drops and the covers come off the carts one by one.", "石門の遮断棒が下り、荷車の覆いが一台ずつめくられる。"],
      ["赏金袋挂到断绳旁，袋口露出几枚金币。", "A reward purse hangs by the cut rope, gold glinting at its mouth.", "切れた綱の横に懸賞金の袋が掛かり、口から金貨がのぞく。"],
      ["芬恩接过公仓的网，浮子碰得咔哒响。", "The floats clack together as Finn takes the loaner net.", "フィンが共同倉庫の網を受け取ると、浮きがカタカタ鳴る。"],
      ["船家挑起网角，把自家的红蓝结编了进去。", "A fisher works the family’s red and blue knot into one corner of the net.", "漁師が網の端をつまみ、家の目印の赤と青の結び目を編み込む。"]
    ],
    mooring: [
      ["工人撬松旧桩边的石块，量好新桩的粗细。", "Workers pry up stones around the old post and measure the new one’s girth.", "作業員が古い杭の周りの石を起こし、新しい杭の太さを測る。"],
      ["两边的水手各抱一条缆，改套邻近的矮桩。", "The sailors on either side slip their lines over the nearest low posts.", "両側の船乗りがそれぞれ近くの低い杭にもやいを掛け直す。"],
      ["左右两船收缆离岸，桩上只绷着一条绳。", "Two boats cast off, leaving a single line taut on the post.", "両脇の船が岸を離れ、杭には一本だけ綱が張っている。"],
      ["铸匠在岸边排开环模，挨个量过间距。", "A foundry worker checks the spacing of the ring molds on the quay.", "鋳物師が岸に鉄輪の鋳型を並べ、間隔を一つずつ測る。"]
    ],
    nursery: [
      ["天还没亮，裹着蓝毯的孩子就被抱进小床。", "Before dawn, a child wrapped in blue is tucked into a cot.", "夜明け前、青い毛布にくるまれた子が小さな寝台に寝かされる。"],
      ["「头一班我来守，谁接下一班？」", "“I’ll mind the little ones first. Who’s next?”", "「最初は私が子どもたちを見るよ。次は誰が代わる？」"],
      ["炉门还关着，面包师把引火柴搁回墙边。", "The oven stays shut. The baker puts the kindling back by the wall.", "窯の扉は閉じたまま、パン屋が焚き付けを壁際に戻す。"],
      ["木匠沿窗比好矮栏，把木玩具拢到里头。", "The carpenter lines up a low rail by the window and gathers the toys inside.", "大工が窓辺に低い柵を仮置きし、木のおもちゃを内側に寄せる。"]
    ],
    overtime: [
      ["三班人都收工了，桌上的木槌再没响过。", "All three shifts head home. The mallets lie silent on the bench.", "三組とも仕事を上がり、作業台の木槌の音がやむ。"],
      ["工头摊开假条，先把吊装工的假期错开。", "The foreman spreads out the slips and staggers the riggers’ days off first.", "親方が休暇届を広げ、まずは荷役の綱を扱う者の休みをずらす。"],
      ["留下加班的人把双份工钱压在假条上。", "Those staying on stack their double pay on their leave slips.", "残って働く者が休暇届の上に倍の賃金を積む。"],
      ["老木匠把槌柄递过去：「来，换你试试。」", "The old carpenter offers the mallet handle first. “Your turn.”", "老大工が木槌の柄を差し出す。「さあ、やってみな」"]
    ],
    parade: [
      ["车夫勒住缰绳，鼓手领着花环队横过街。", "The driver reins in as the drummer leads the garland bearers across the street.", "御者が手綱を引き、太鼓を先頭に花輪の列が道を横切る。"],
      ["鼓手把双槌往腰带一插，马蹄声又响了。", "The drummer tucks both sticks into a belt. Hooves start clopping again.", "太鼓打ちがばちを二本とも帯に差すと、またひづめの音が響く。"],
      ["鼓手领着捧花环的人，转上河堤的石阶。", "The drummer leads the garland bearers up the steps to the riverbank.", "太鼓打ちが花輪を持つ人たちを連れ、川の土手へ続く石段を上る。"],
      ["沿街的铺子前，木匠正钉第一排看台座板。", "A carpenter nails down the first row of seats along the shopfronts.", "店先で大工が見物席の一列目に座板を打ち付けている。"]
    ],
    pension: [
      ["旧船簿翻过几页，老师傅面前又添了几枚钱。", "A few pages turn in the old ship’s log. More coins slide toward the veteran.", "古い船員簿を数枚めくり、古参の船乗りの前に硬貨を足す。"],
      ["柜员在两位老人面前码出一样高的钱摞。", "The clerk stacks the coins equally high for both old sailors.", "係が二人の老船乗りの前に、同じ高さまで硬貨を積む。"],
      ["两只米袋敞着口，老人伸手捧起一把白米。", "An old sailor scoops a handful of rice from one of the open sacks.", "老船乗りが口の開いた袋から白米をひとすくいする。"],
      ["红头巾师傅站起身：「头一课，跟我打个结。」", "The veteran in the red scarf stands up. “First lesson. Tie this knot with me.”", "赤い頭巾の古参が立ち上がる。「手始めに、一緒に綱を結んでみよう」"]
    ],
    ration: [
      ["夜里桨声一阵紧似一阵，粮船贴上了石阶。", "Oars beat faster in the dark as the grain boat noses up to the steps.", "闇の中で櫂の音が速まり、穀物を積んだ舟が石段に寄る。"],
      ["厨工捻了捻碎麦：「这几袋我都要了。」", "The cook rubs a pinch of cracked wheat. “I’ll take the lot.”", "炊事係がひき割り麦を指でつまむ。「この袋、全部もらうよ」"],
      ["水手把篮子搁在凳边，揭开裹着面包的布。", "A sailor sets a basket by the bench and uncovers a loaf from home.", "船乗りが腰掛けの脇にかごを置き、持参したパンの包みを開く。"],
      ["厨工解下袋口的麦穗，把种粮倒进了锅。", "The cook unties the ear of wheat and tips the seed grain into the pot.", "炊事係が袋の口から麦の穂を外し、種麦を鍋にあける。"]
    ],
    rats: [
      ["木架刚支起一头，猫就钻到了架子底下。", "One end of the rack goes up and the cat slips underneath.", "木棚の片端を持ち上げた途端、猫が下にもぐり込む。"],
      ["新雇的守夜人蹲下身，提灯贴着袋底照过去。", "The new night watchman crouches to shine a lantern under the sacks.", "雇われたばかりの夜番がしゃがみ、袋の底を手提げ灯で照らす。"],
      ["「破袋的算你便宜些，门口斗里这些都挑净了。」", "“Cheap grain from the torn sacks! The lot by the door is picked clean.”", "「破れた袋の分は安いよ。入口の升のはもう選り分けたよ」"],
      ["空船借来了，两袋粮顺着跳板搬进船舱。", "Two sacks go down the gangplank into the borrowed boat’s hold.", "借りた空船に渡し板を伝って穀物の袋を二つ運び込む。"]
    ],
    recruits: [
      ["厨娘把一枚刻着饭碗的木筹塞给晚班帮工。", "The cook slips a wooden meal token to the evening helper.", "賄いのおかみが夜番の手伝いに、椀を彫った木札を握らせる。"],
      ["铺主夹起扫帚：「短班的话，算我一个。」", "A shopkeeper tucks a broom under one arm. “Count me in for a short shift.”", "店主がほうきを小脇に抱える。「短い当番なら私もやるよ」"],
      ["木匠接过钱袋，腰间的工具叮当一响。", "Tools jingle at the carpenter’s belt as the pay pouch changes hands.", "大工が賃金の袋を受け取ると、腰の道具がちゃりと鳴る。"],
      ["「您看，那边登记，晚班帮着接船。」", "“Sign up over there. The evening crew meets the boats.”", "「申し込みはあちらです。夜当番は船の出迎えですよ」"]
    ],
    relay: [
      ["守灯人接过加班钱，把行李又放回灯下。", "The keeper takes the extra pay and sets the case back by the light.", "灯台守は割増の手当を受け取り、荷物をまた灯の下に置く。"],
      ["近岛的替班人跳上小艇，朝礁灯划去。", "A relief keeper from the next island hops aboard and rows for the reef light.", "隣の島の交代要員が小舟に乗り込み、岩礁の灯を目指して漕ぎ出す。"],
      ["储油罐灌满了，守灯人点着长明灯才离开。", "The keeper fills the tank and lights the long-burning lamp before leaving.", "灯台守は油を満たし、常夜灯に火をともしてから立ち去る。"],
      ["石阶旁响起打桩声，换班小屋要盖在半途。", "Posts thud into the ground by the steps for the halfway shelter.", "中継地の石段の脇で、待合小屋の杭を打つ音が響く。"]
    ],
    reserve: [
      ["底层的旧袋翻到最上头，先装上了手推车。", "The oldest sacks come up from the bottom and go on the cart first.", "一番下の古い袋を上に移し、真っ先に荷車に積む。"],
      ["厨师推来空车，指了指压在底下的旧粮。", "The cook wheels up an empty cart and points to the old grain at the bottom.", "料理人が空の荷車を押してきて、底に積んだ古い穀物を指す。"],
      ["仓管解开一只袋口，舀出半斗粮细看。", "The storekeeper opens one sack and inspects a scoop of grain.", "倉番が袋を一つほどき、穀物をすくってじっと見る。"],
      ["木匠架起斜板，拿空袋试了试下滑的坡度。", "A carpenter props up the chute and tests the slope with an empty sack.", "大工が板を斜めに立て掛け、空袋を滑らせて傾きを確かめる。"]
    ],
    resin: [
      ["罐盖抹上一圈松脂，过道里的滴答声停了。", "A ring of resin seals the lid. The dripping in the aisle stops.", "ふたの縁に松やにを塗ると、通路に響いていたしずくの音がやむ。"],
      ["布兰特沿着船腹，把松脂一点点压进板缝。", "Brant presses resin into the seams along the hull, inch by inch.", "ブラントが船腹の板の継ぎ目に少しずつ松やにを押し込む。"],
      ["「给我称块白蜡，松脂那桶留给船坞。」", "“Weigh out some white wax for me. That bucket of resin goes to the yard.”", "「白ろうを量ってくれ。その松やには造船所の分だ」"],
      ["石座旁砌起一圈炉砖，熬脂锅先架了上去。", "The resin kettle settles on a fresh ring of bricks by the stone base.", "石台の脇にれんがを丸く積み、松やにを煮る鍋を据える。"]
    ],
    saltpan: [
      ["长租契摊在池边，地主把拔起的界桩插回去。", "With the long lease spread out by the pan, the landlord puts the boundary stake back.", "塩田の脇で長期の借地証文を広げ、地主が境の杭を差し戻す。"],
      ["盐耙一来一回，这一潮的盐分成了两堆。", "The rake sweeps back and forth, dividing this tide’s salt into two heaps.", "熊手を往復させ、ひと潮分の塩を二山に分ける。"],
      ["租期一到，盐工铲平池埂，浅水漫了回来。", "The lease runs out. Salt workers level the banks and water creeps back in.", "借地の期限が切れ、塩田の土手を崩すと浅く水が戻ってくる。"],
      ["盐工从右岸挑来新泥，给小晒池起一道埂。", "Salt workers carry mud from the right bank to start a smaller pan.", "塩田の職人が右手の岸から泥を運び、小さな塩田の畦を築き始める。"]
    ],
    salvage: [
      ["潜水员往秤盘添了块铜，两头慢慢齐平。", "The diver adds a piece of copper. The scales slowly balance.", "潜り手が銅を一つ載せると、天秤がゆっくり釣り合う。"],
      ["拍卖人掀开箱盖：「这批铜，谁先开价？」", "The auctioneer lifts the lid. “Who’ll start the bidding on this copper?”", "競売人がふたを開ける。「この銅、まずはいくらから？」"],
      ["船主双手握住箱绳，潜水员这才松了手。", "Only when the owner grips the chest rope with both hands does the diver let go.", "船主が両手で箱の縄を握るのを待って、潜り手が手を離す。"],
      ["船匠用小锤敲了敲铜锭，估算能打几块补片。", "The shipwright taps an ingot, gauging how many patches it’ll yield.", "船大工が銅の塊を軽くたたき、当て板が何枚取れるか見積もる。"]
    ],
    sample: [
      ["仓门敞开，抵租的胡椒袋挨着墙码好。", "The storeroom opens and sacks of pepper paid in rent line the wall.", "倉の扉が開き、店賃代わりの胡椒の袋が壁際に並ぶ。"],
      ["摊边支起汤锅，第一撮胡椒刚捣碎就呛了鼻。", "A soup pot goes up by the stall. The first pinch of crushed pepper tickles noses.", "屋台に鍋を据え、ひとつまみの胡椒をつぶすと鼻がむずむずする。"],
      ["钱袋往盘里一落，胡椒匣还留在桌子那头。", "A purse lands in the tray. The pepper stays at the far end of the table.", "盆に金袋がどさりと置かれ、胡椒の小箱は卓の向こうに残る。"],
      ["棚柱沿摊台立起，中间能过一辆大车。", "Posts go up along the stalls, leaving room for a cart to pass.", "売り台に沿って天幕の支柱を立て、荷車が通れる幅を空ける。"]
    ],
    scale: [
      ["石匠照着秤座的宽窄，在石板上凿槽。", "A mason cuts a groove to fit the scales.", "石工が秤の台座に合わせて石板に溝を彫る。"],
      ["轮值的摊主弯下腰，眼睛正对着秤针。", "The stallholder on duty bends level with the needle.", "当番の店主が秤の針に目の高さを合わせる。"],
      ["封绳上的红蜡还软，旧秤单已铺了一桌。", "The wax is still soft as old weight slips cover the table.", "封の赤い蝋も固まらぬうちに、古い計量票が机を埋める。"],
      ["小秤还没搬来，摊边先摆了只钱匣。", "A cashbox awaits the second scale at the stall.", "量り直しの秤より先に、銭箱が店先に届いた。"]
    ],
    shoal: [
      ["伊沃拿篙尖指着沙脊，第一锹挖了下去。", "Ivo points with his pole as the first spade bites into the bar.", "イーヴォが竿で示した砂州に最初の鍬が入る。"],
      ["羽帽客提起靴子，赤脚踩过湿沙。", "The passenger in the plumed hat crosses the wet sand, boots in hand.", "羽根帽子の客が靴を手に、ぬれた砂を裸足で渡る。"],
      ["伊沃把篙搁平，坐在船头等涨潮。", "Ivo lays his pole down and sits in the bow to wait for the tide.", "イーヴォは竿を寝かせ、舳先に座って満ち潮を待つ。"],
      ["滩上摆开一排木料，石块一块块绑上去。", "On the sand, stones are lashed to a row of timbers.", "浜に並べた丸太に重しの石を一つずつ縛る。"]
    ],
    soundings: [
      ["小艇横过深槽，铅锤从左舷再度入水。", "The skiff turns broadside and the lead drops again to port.", "深みに舟を横付けし、左舷からもう一度重りを下ろす。"],
      ["红渔线打了个双结，顺着测绳滑入水里。", "A double knot of red fishing line slips under with the lead line.", "測深綱に継いだ赤い釣り糸の二重結びが水に沈む。"],
      ["平底船贴着浅礁，绕开了垂下的测绳。", "A flatboat skirts the reef, clear of the sounding line.", "平底舟が浅瀬の岩に沿って測深綱をよける。"],
      ["新雇的两名测手各抱一盘绳，跨上小艇。", "Two hired hands step aboard, each carrying a coil of line.", "雇われた測り手が一巻きずつ綱を抱えて舟に乗る。"]
    ],
    splitlot: [
      ["六包碎玻璃排在箱前，店主们各拿一包。", "Each shopkeeper takes a parcel of broken glass.", "六軒の店主がガラスの破片を一包みずつ引き取る。"],
      ["白布上排开三只杯子，杯口挨个摸过。", "A finger traces each rim of the three glasses on the cloth.", "白布に並べた三つのグラスの縁を順に指でなぞる。"],
      ["碎片装回原箱，锤声沿着箱盖响了一圈。", "The shards go back in and a hammer taps its way around the lid.", "かけらを箱に戻し、蓋の縁をぐるりと釘で留める。"],
      ["租来的长台刚放稳，木匠就比起了隔板。", "The carpenter sizes up dividers for the rented table.", "借りた長机を据え、大工が仕切り板の寸法を取る。"]
    ],
    spotcheck: [
      ["船上的箱盖挨个掀起，芬恩换了只手提篮。", "Lids open one by one on deck as Finn shifts his basket to the other hand.", "甲板で次々と蓋が開く間、フィンは籠を持ち替える。"],
      ["芬恩把空篮翻了个底朝天，绕过横杆。", "Finn turns his empty basket upside down and steps past the barrier.", "フィンは空籠を逆さにして見せ、遮断棒の脇を抜ける。"],
      ["验货员蘸了红漆，给木签一头点上记号。", "The inspector marks a draw stick with a dab of red paint.", "検査役がくじ棒の先に赤い印をつける。"],
      ["横杆右边腾出一条道，小桌正往那儿抬。", "A small table is carried to a new lane on the right.", "遮断棒の右に通路を空け、小机を運び込む。"]
    ],
    stables: [
      ["鱼摊旁的空地上，木槌敲下第一根栏桩。", "A mallet drives the first fence post into the lot by the fish stall.", "魚屋の横の空き地に、木槌で柵の杭を一本打つ。"],
      ["马童一抖新缰，马嘴终于离开了草筐。", "The stable boy flicks the reins and the horse lets go of the basket.", "馬丁が新しい手綱を引くと、馬が籠から鼻先を離す。"],
      ["拱门外头，驮包从马背滑进了车厢。", "Beyond the arch, packs slide from horseback into a cart.", "アーチ門の外で、馬の背から荷車へ荷を滑らせる。"],
      ["木匠在空坪上拉起细绳，量出马槽的位置。", "A carpenter stretches a line to mark out the manger.", "大工が空き地に糸を張り、飼い葉桶の位置を決める。"]
    ],
    steps: [
      ["三块宽板在岸上并齐，板头穿进一根绳。", "Three planks lie side by side as a rope runs through their ends.", "岸に幅広の板を三枚並べ、端に一本の綱を通す。"],
      ["木匠贴着石阶比好立柱，划下水痕的位置。", "A carpenter holds a post to the steps and marks the waterline.", "大工が石段に柱を当て、水面の高さに印を刻む。"],
      ["潮水退下一级，湿漉漉的石面露了出来。", "The tide slips down a step, leaving the stone glistening.", "潮が一段引き、ぬれた石がきらりと光る。"],
      ["“松手吧！”水里的人双手托住了箱底。", "“Let go!” calls the man in the water, hands under the crate.", "「もう離していいぞ！」水の中から両手が箱を支える。"]
    ],
    subsidence: [
      ["最后一只重箱挪到仓门口，红绳前空了。", "The last heavy crate reaches the warehouse, leaving the red line clear.", "最後の重い箱が倉の前に移り、赤い縄の手前が空く。"],
      ["墙脚的碎石刚清开，桶里搅起了灰浆。", "Loose stones cleared, a worker stirs grout at the foot of the wall.", "岸壁の根元の小石をどけ、桶でモルタルを練る。"],
      ["换班的人蹲到黑白尺旁，记下水痕。", "The next shift crouches by the striped gauge to log the water mark.", "交代の係が白黒の目盛りにかがみ、水跡の高さを記す。"],
      ["重箱一落，租来的浮台跟着沉了半寸。", "The rented pontoon dips as a heavy crate lands.", "重い箱を下ろすと、借りた浮き桟橋が少し沈む。"]
    ],
    supper: [
      ["厨师放下锅刷，给夜班盛了满碗大麦炖菜。", "The cook trades his brush for a ladle and serves the night crew barley stew.", "料理人がたわしを置き、夜番の椀に大麦の煮込みをよそう。"],
      ["长桌那头摞起红砖，黑锅搁在旁边。", "Red bricks pile up at the far end of the table beside a black pot.", "長机の端に赤れんがを積み、脇に黒い鍋を置く。"],
      ["卸货钩刚挂回墙上，两碗热汤就端来了。", "Two bowls of hot soup arrive as the hooks go back on the wall.", "荷かぎを壁に掛けると、熱いスープが二人分運ばれてきた。"],
      ["摊主沿着长桌展开红白篷布，量了量宽窄。", "A vendor unfurls a red and white awning to check its width.", "屋台の主が長机に沿って紅白の天幕を広げ、幅を確かめる。"]
    ],
    surplus: [
      ["农人把篮子往前一递，接住一小袋种麦。", "A farmer holds out a basket for a little sack of seed wheat.", "農家の差し出す籠に、種麦の小袋が収まる。"],
      ["几枚铜钱落上木台，满车麦袋推向舱口。", "Coppers hit the counter as a cartload of wheat rolls toward the hold.", "銅貨が台に鳴り、麦袋を満載した荷車が船倉へ向かう。"],
      ["磨坊的伙计先挑出好麦，摊在烘盘上。", "The mill hand sorts the good wheat onto drying trays.", "粉ひき小屋の手伝いが良い麦を選び、乾燥用の盆に広げる。"],
      ["浅盘刚铺满湿麦，便一层层送上木架。", "Trays of damp grain slide onto the rack one above another.", "湿らせた麦を浅い盆に広げ、木棚に一段ずつ収める。"]
    ],
    swing: [
      ["桥墩旁，匠人拿新齿轮比了比旧齿圈。", "By the pier, a mechanic holds the new gear against the old ring.", "橋脚の脇で職人が古い歯車に新しい歯車を当ててみる。"],
      ["守桥人把大沙漏搬上桥墩，招呼车夫来看。", "The keeper sets an hourglass on the pier and calls the carters over.", "橋番が橋脚に大きな砂時計を置き、荷車の御者を呼び寄せる。"],
      ["菜车辘辘过桥，两个挑担的紧跟在后。", "The vegetable cart rattles across, two vendors close behind.", "野菜の荷車が橋を渡り、天秤棒を担いだ二人が続く。"],
      ["船主探身递过金币，桥面缓缓转开。", "The shipowner leans out with a gold coin as the bridge swings open.", "船主が身を乗り出して金貨を渡すと、橋がゆっくり回り出す。"]
    ],
    tariff: [
      ["通行卷在桌上铺开，红绿两枚蜡印并排。", "Red and green seals sit side by side on the unfurled pass.", "机に広げた通行証に赤と緑の封蝋が並ぶ。"],
      ["税吏剪下一段红带，走向本地货箱。", "The customs clerk cuts a red ribbon for the local goods.", "税関の役人が赤い帯を切り、地元の荷箱へ向かう。"],
      ["两枚印章放回原匣，小锁咔嗒一声扣上。", "Both seals go back in their case with a click of the lock.", "二つの印を元の箱に戻すと、小さな錠がかちりと鳴った。"],
      ["两港的验印人把椅子搬到桌子同一边。", "Inspectors from both ports pull their chairs to the same side of the desk.", "両港の検印係が机の片側に椅子を並べる。"]
    ],
    tidewindow: [
      ["蓝篷渡船转进峡口，货船的缆还绷着。", "The blue-canopied ferry enters the narrows, the freighter still tied up.", "青い幌の渡し船が瀬戸に入り、荷船のもやい綱は張ったままだ。"],
      ["货船驶进峡口，渡船上的人放下了篮子。", "As the freighter enters the narrows, ferry passengers set down their baskets.", "荷船が瀬戸に入ると、渡し船の客が籠を下ろした。"],
      ["伊沃俯身试了试待售小艇的两只桨。", "Ivo leans over to try both oars of the skiff for sale.", "イーヴォが身をかがめ、売り物の小舟の櫂を左右とも試す。"],
      ["伊沃沿岸走了一趟，逐船比对吃水线。", "Ivo walks the quay comparing the ships’ waterlines.", "イーヴォが岸を歩き、一隻ずつ喫水線を見比べる。"]
    ],
    tow: [
      ["纤夫一齐压低肩膀，两条船并肩起步。", "The haulers lean into the towline and the boats move abreast.", "綱を引く人たちが一斉に前かがみになり、二隻が並んで動き出す。"],
      ["红艇先被拖往上游，蓝艇还拴在岸边。", "The red boat goes upriver under tow, the blue one still moored.", "赤い舟が上流へ引かれ、青い舟は岸につながれたままだ。"],
      ["伊沃把两条船拴牢，坐等水流转向。", "Ivo makes both boats fast and settles in to wait for the current to turn.", "イーヴォは二隻をしっかりつなぎ、流れが変わるのを待つ。"],
      ["岸上挑了块硬地，木匠摆开绞车底架。", "A carpenter lays out the winch frame on firm ground ashore.", "大工が岸の固い地面を選び、巻き上げ機の台枠を置く。"]
    ],
    turnstile: [
      ["咔嚓一声，剪下来的票角打着旋儿飘落在窗台上。", "One snip sends a triangle of ticket fluttering onto the sill.", "はさみが鳴り、切符の三角の切れ端が窓台に舞い落ちる。"],
      ["售票人裁了张长票，拿给姐弟俩比画。", "The clerk cuts a long sample ticket and shows it to the two children.", "切符売りが見本の長い券を切り、姉弟に見せる。"],
      ["侧门向里一推，队尾的人转上了石板路。", "The side gate swings inward and the back of the line turns onto the stone path.", "脇門が内に開き、列の後ろの人たちが石畳へ曲がる。"],
      ["木匠蹲在栅栏前，试拨转门的止逆棘爪。", "A carpenter crouches by the rail to test the turnstile ratchet.", "大工が柵の前にしゃがみ、回転扉の逆止めの爪を指ではじく。"]
    ],
    twins: [
      ["一圆一方两块铜牌，分别送到两船船头。", "A round copper plate goes to one bow, a square one to the other.", "丸と四角の銅板を一枚ずつ、二隻の舳先へ運ぶ。"],
      ["老水手指着近处的帆：“认得那块补丁。”", "The old sailor points to the nearer sail. “I know that patch.”", "老船乗りが手前の帆を指さす。「あの継ぎは見覚えがある」"],
      ["封带交叉压住箱盖，提货单留在柜上。", "Sealing strips cross the crate lid, the claim slip still on the counter.", "箱の蓋に封帯を十字に掛け、引換証は台に残す。"],
      ["押金袋敞在柜上，远处那条船解了缆。", "The deposit bag sits open as the farther boat casts off.", "台に預かり金の袋が開いたまま残り、奥の船が岸を離れる。"]
    ],
    volunteers: [
      ["街角亮起一盏提灯，架上还挂着一盏。", "A lantern lights the corner, its mate still on the rack.", "街角に灯がともり、もう一つのランタンは掛けたまま。"],
      ["志愿者提灯跨进救生艇，船身轻轻一晃。", "The lifeboat rocks as a volunteer steps aboard with a lantern.", "手伝いの一人が灯りを手に乗り込むと、救命艇がかすかに揺れる。"],
      ["第二班的津贴摆上桌，两盏灯都添了油。", "Pay for the second shift is laid out as both lanterns are filled.", "二班目の手当が机に並び、二つのランタンに油が注がれる。"],
      ["志愿者在灯架旁竖起长杆，比量瞭望台该搭多高。", "A volunteer raises a pole by the lantern rack to gauge the lookout height.", "灯り掛けの脇に長い棒を立て、見張り台の高さを測る。"]
    ],
    waste: [
      ["铁筛架到车旁，第一铲炉渣落得哗啦响。", "The first shovelful of slag rattles onto the sieve beside the cart.", "荷車の脇の鉄ぶるいに、最初の一杯がざらりと落ちる。"],
      ["车斗一倾，黑渣顺着跳板滑进船舱。", "The cart tips and black slag slides down the plank into the hold.", "荷台を傾けると、黒い鉱滓が板を滑って船倉に落ちる。"],
      ["最后一块墙石嵌进缺口，碎渣堆在墙里。", "The last stone closes the gap around the slag heap.", "最後の石を隙間にはめ、鉱滓の山を低い石垣で囲う。"],
      ["铁匠用长钳挑出带铁的渣块，搁在炉前。", "The smith picks out iron-rich slag with tongs and sets it by the furnace.", "鍛冶屋が鉄の残る塊を火ばさみで選び、炉の前に置く。"]
    ],
    well: [
      ["从井台到船边，架水槽的木撑排成一线。", "Supports for the water trough line the way from well to ship.", "井戸から船べりまで、水路を支える木の台が一列に並ぶ。"],
      ["陶罐先挨上井沿，船上的木桶退到岸边。", "The clay jug takes first place at the well, the ship’s buckets set aside.", "井戸端の先頭は水がめ、船の桶は岸で順番を待つ。"],
      ["井边绞盘吱呀转了一圈，钱盘叮当一响。", "The windlass creaks round and a coin clinks in the tray.", "井戸の巻き上げ機がきしみ、銭皿で硬貨が鳴る。"],
      ["三只水桶扣好盖，用一根粗绳捆牢在车上。", "A stout rope secures three lidded water buckets to the cart.", "蓋をした水桶を三つ、太い縄で荷車にくくりつける。"]
    ]
  };
  // Classic only. Keep the harbor descriptions and advanced commissions independent.
  const classic = {
    rescue: {
      0: ['桨声从两侧逼近断桅的小艇，货船纷纷让道。', 'Oars close in on the dismasted boat. Freighters give way.', '帆柱を失った小舟に両側から櫂の音が迫り、貨物船が道を譲る。'],
      1: ['两声短哨，货船给冲下滑道的救生艇让路。', 'Two short blasts. A freighter gives the lifeboat room to launch.', '短い笛が二度。滑り出す救命艇に貨物船が道を譲る。'],
      3: ['岸上绞盘一响，拖缆绷紧，来船只得绕行。', 'The winch draws the towline taut. Ships steer around it.', '岸の巻き上げ機が綱を張り、入港する船は大回りする。']
    },
    dock: {
      1: ['一块厚板先搭个便桥，渡船还在栈桥外等着。', 'One plank serves as a temporary bridge. The ferry waits offshore.', '厚板一枚でひとまず仮橋を架ける。渡船はまだ沖で待つ。'],
      3: ['栈道中央正铺新板，货船得绕到另一头卸货。', 'Crews lay boards down the middle. Cargo boats detour to unload.', '桟橋の中央に板を張る間、荷船は反対側に回って荷を下ろす。']
    },
    tower: {
      1: ['船梁上架起滑轮。栈桥若换新板，运石车就好走了。', 'The hoist is up. Stone carts would roll better on fresh pier planks.', '船に滑車を据えた。桟橋の板を張り替えれば、石を運ぶ荷車も通りやすい。']
    },
    breakwater: {
      1: ['斜撑顶住内堤。若有整船石料，还能垫稳堤脚。', 'Braces hold the inner wall. A boatload of stone would shore up its base.', '内堤に支柱を立てた。船いっぱいの石が届けば、足元も固められる。'],
      3: ['工匠逐段填缝。若有整船石料，还能多砌一层。', 'Crews patch one stretch at a time. A boatload of stone would add a layer.', '一区切りずつ亀裂を埋める。船いっぱいの石があれば、もう一段積める。']
    },
    warehouse: {
      3: ['木箱连夜出仓，巡夜队得分人守着仓门。', 'Crates roll out after dark. The watch must spare a guard for the door.', '夜通し木箱を運び出す。倉の門にも夜回りの人手を割かねば。']
    },
    market: {
      1: ['一齐换摊时，鱼筐堵住过道，摊主们争起了位置。', 'Baskets clog the aisle as vendors swap stalls and jostle for space.', '一斉に店を入れ替える。魚籠が道をふさぎ、場所の取り合いが始まる。']
    },
    pilot: {
      3: ['引航灯转向雾里的船，等渡船的人又来催了。', 'The lamp turns to a ship in the fog. Ferry passengers call out again.', '水先の灯が霧の中の船に向き、渡船を待つ客からまた催促が飛ぶ。']
    }
  };
  function line(id, dir, lang = 'zh', ruleset = 'harbor') {
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(scenes, id) ||
        !Number.isInteger(dir) || dir < 0 || dir > 3) return '';
    const text = (ruleset === 'standard' && classic[id]?.[dir]) || scenes[id][dir];
    return text[['zh', 'en', 'ja'].indexOf(lang)] || '';
  }
  const api = Object.freeze({line});
  root.HarborChoiceStory = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
