(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HarborVoices = api;
})(globalThis, function () {
  'use strict';

  const people = {
        lise: ['书记官莉瑟', 'Lise, harbor clerk', '書記官リーゼ'],
    brant: ['船匠布兰特', 'Brant, shipwright', '船大工ブラント'],
    ivo: ['渡船长伊沃', 'Ivo, ferry skipper', '渡し船長イーヴォ'],
    finn: ['渔夫芬恩', 'Finn, fisher', '漁師のフィン'],
    marelle: ['面包师玛蕾', 'Marelle, baker', 'パン屋のマレル']
  };
  const places = {
    ferry: ['铃帆码头', 'Bellwake Quay', 'ベルウェイク埠頭'],
    lane: ['烛莓街', 'Wickberry Row', 'ウィックベリー通り'],
    cape: ['星冠岬', 'Starcrown Point', '星冠岬'],
    shed: ['铃帆船坞', 'Bellwake Yard', 'ベルウェイク造船所']
  };
  // Placement replies express intent. Only ledger replies describe settled effects.
  const lines = {
    'dock.0': ['brant','ferry',
      '@，新板我挑纹路直的，省得下回又翘边。',
      '@, I’ll pick straight-grained planks so the edges stay down.',
      '@、今度は縁が反らんよう、木目のまっすぐな板を選ぶよ。'],
    'dock.1': ['brant','ferry',
      '桥是临时搭的，栏杆可省不得。孩子们过这儿都用跑的。',
      'Temporary or not, that bridge needs rails. The kids run all the way across.',
      '仮橋でも手すりは要るよ。子供はここを走って渡るからな。'],
    'dock.2': ['ivo','ferry',
      '栈桥要分拨放人，我这声开船哨就得等一等了。',
      'If they’re crossing in groups, I’ll have to hold off on the whistle.',
      '桟橋を組ごとに渡すなら、出船の笛はちょっと待つか。'],
    'dock.3': ['finn','ferry',
      '先修大路好。我推鱼车走那条小巷，拐个弯就得卸一筐。',
      'Main road first? Good. I have to unload a basket just to turn the cart in that alley.',
      '大通りが先で助かるよ。路地じゃ魚籠を一つ下ろさないと荷車が曲がれない。'],
    'boatyard.0': ['finn','shed',
      '@，先拉商船吧。鱼市要是来催，劳您指给他们瞧瞧我这条船。',
      '@, haul the merchant ship up first. If the fishmongers come asking, show them the state of my boat.',
      '@、商船からでいいよ。魚屋が催促に来たら、うちの舟を見せてやってくれ。'],
    'boatyard.1': ['finn','shed',
      '换班看水线？行，等海水漫到那根红桩，我就把船头调过来。',
      'Changing over with the tide? When the water reaches that red post, I’ll swing the bow around.',
      '潮を見て交代か。水があの赤い杭まで来たら、こっちも舳先を回すよ。'],
    'boatyard.2': ['finn','shed',
      '@，我这小艇头一个进棚？那我得叫鱼贩给我留个筐位。',
      '@, my skiff goes up first? I’ll ask the fishmonger to save a spot for my basket.',
      '@、うちの舟が一番かい。魚屋に籠一つ分の場所を空けといてもらおう。'],
    'boatyard.3': ['brant','shed',
      '右手这排滚木得铺到水里。谁有双不漏的靴子，借我两天？',
      'Those rollers on the right have to reach the water. Anyone got a pair of watertight boots I can borrow for two days?',
      '右のころは水の中まで並べるぞ。二日ほど、水のしみない長靴を貸してくれんか。'],
    'merchant.dock': ['lise','ferry',
      '@，栈桥限流，今天这笔商船进账得折半算。',
      '@, the pier limit means we have to halve this merchant payment today.',
      '@、桟橋の通行制限で、この商船の今日の入金は半額です。'],
    'merchant.restricted': ['lise','ferry',
      '@，栈桥只开了半边。船长嫌搬货慢，少付了船费。',
      '@, with half the pier closed, unloading took longer. The captain paid less.',
      '@、桟橋が半分しか使えず、荷下ろしに手間がかかると船長が船賃を値切りました。'],
    'merchant.pilot': ['ivo','cape',
      '船长说，过礁的引航费算在船费里。我还领老工钱，别给我算两回。',
      'The captain put the extra for the reef passage on the ship’s bill. My wages are the same as ever.',
      '礁を案内した割増は船長が船賃につけたよ。俺の給金はいつも通りだ。'],
    'merchant.warehouse': ['lise','ferry',
      '商船这笔账我核了两遍。多出来的那笔，得记货栈一功。',
      'I checked the merchant payment twice. The extra came from the warehouse.',
      '商船の入金、二度確かめました。増えた分は倉のおかげです。'],
    'market.merchant': ['marelle','lane',
      '商船一靠岸，鱼市的生意也跟着旺。明早我得多烤几条黑麦面包。',
      'That merchant ship brought the fish market more business. More rye loaves tomorrow, then.',
      '商船が着いて魚市も潤ったね。明日はライ麦パンを多めに焼こうか。'],
    'merchant.first': ['lise','ferry',
      '@，前些天给商船留的泊位，今天总算见着进账了。',
      '@, that berth we held for the merchant ship has finally brought in some money.',
      '@、前に商船用に空けておいた船着き場、今日ようやく入金がありました。'],
    'dock.bridge': ['ivo','ferry',
      '便桥今天能走了，推车的靠里些，别让车轮蹭着栏杆。',
      'The footbridge is open today. Keep the cart wheels clear of the rails.',
      '今日から仮橋が通れるぞ。荷車は手すりをこすらんよう内側へ。'],
    'dock.renew': ['brant','ferry',
      '栈桥的活儿再干一天？成，工具就搁我这儿。',
      'Another day on the pier? Right, I’ll hang on to the tools.',
      '桟橋の仕事をもう一日かい。よし、道具は預かっとくよ。'],
    'clinic.0': ['marelle','lane',
      '诊所打算开夜诊？开诊那天，我给医师留碗热汤。',
      'Planning a night clinic? I’ll keep some soup hot for the doctor on opening night.',
      '夜も診る予定かい。初日の晩は先生に温かいスープを取っておくよ。'],
    'patrol.3': ['marelle','lane',
      '巡夜队也收居民？烛莓街这段路我闭着眼都能走。',
      'Neighbors on the watch? I could walk Wickberry Row blindfolded.',
      '町の者も夜回りに出るなら、ウィックベリー通りは目をつぶっても歩けるよ。'],
    'school.1': ['ivo','cape',
      '轮着讲是吧？到我那天，先教孩子们认回家的岸线。',
      'Taking turns to teach? I’ll start with how to spot home from the water.',
      '交代で教えるんだな。俺の番には、海からでも故郷の岸が分かるように教えてやろう。'],
    'market.3': ['finn','lane',
      '公池要洗，我把鱼筐挪远点，省得鳞片又冲回去。',
      'Cleaning the shared tank? I’ll move the baskets so the scales don’t wash back in.',
      '共同の水槽を洗うなら魚籠をどけとくよ。鱗が流れ戻っちまうからね。'],
    'market.0.spring': ['marelle','lane',
      '春市添摊位，能给我卖面包的推车留个背风的角落吗？',
      'New spring stalls? Any chance of a sheltered corner for my bread cart?',
      '春市の店を増やすなら、パンの荷車に風の当たらない場所を空けてくれるかい。'],
    'coldstore.0.summer': ['finn','ferry',
      '大热天修冰库，可别把门缝落下，凉气都打那儿跑。',
      'Fixing the icehouse in this heat? Mind the door seal. That’s where the cold gets out.',
      '夏場の氷室の修理なら戸の隙間を忘れずにね。冷気はそこから逃げる。'],
    'pilot.3.autumn': ['ivo','cape',
      '秋雾里有引航员看潮晶，我就能盯紧近处的小艇了。',
      'With a pilot reading the tide crystal in this autumn fog, I can watch for little boats nearby.',
      '秋霧の中で水先人が潮晶を読んでくれるなら、こっちは近くの小舟に目を配れる。'],
    'fuel.0.winter': ['marelle','lane',
      '冬煤就该趁早买。等手指头冻僵了，连袋口的结都解不开。',
      'Good to buy winter coal early. Try undoing a sack knot with frozen fingers.',
      '冬の石炭は早めがいいね。指がかじかんじゃ袋の口もほどけないよ。'],
    'auction.0': ['lise','ferry',
      '@，认领期延长了。这箱货得多占几天仓位，好在货主回来还能领到。',
      '@, we’ll hold the crate longer. It takes up space, but the owner can still claim it.',
      '@、引取期限を延ばしました。倉の一角はふさがりますが、持ち主が戻れば渡せます。'],
    'nursery.0': ['marelle','lane',
      '早班有人照看孩子，我就赶得上烤头炉面包了。早饭的麦子从仓里领吧？',
      'With someone minding the little ones, I can catch the first bake. Grain from stores for breakfast?',
      '朝から子供を預かってくれれば最初の窯に間に合うよ。朝食の麦は倉からだね？'],
    'tow.0': ['ivo','cape',
      '两船并拖，得听同一声哨。谁先抢半桨，缆绳就往一边磨。',
      'Two boats towing abreast, one whistle. Pull half a stroke early and the line chafes on one side.',
      '二隻で曳くなら合図は一つ。半漕ぎでも先走ると片側の綱が擦れるぞ。'],
    'keys.0': ['lise','ferry',
      '两个人交接库钥匙，见证人没到，再急的货也得等。',
      'Two people for the key handover. Even urgent cargo must wait for the witness.',
      '倉の鍵は二人で引き継ぎます。立会人が来るまで急ぎの荷も待ってもらいます。'],
    'bond.0': ['lise','ferry',
      '@，本金今天付清了。您看，这几行利息都可以划掉。',
      '@, we paid off the principal today. See these interest charges? I can cross them out now.',
      '@、元金は今日払い終えました。ほら、ここの利息はもう線を引いて消せますよ。'],
    'surplus.0': ['marelle','lane',
      '拿去做种的麦子可别送进磨坊，我还盼着明年的新面粉呢。',
      'Keep the seed grain away from the mill. I’m counting on fresh flour next year.',
      '種麦を粉挽き場に送らないでおくれ。来年の挽きたてが楽しみなんだ。'],
    'heavyload.0': ['brant','shed',
      '停机验载，我先摸一遍吊索。里头断了股，外皮也会发软。',
      'While the hoist is stopped I’ll feel along the rope. A broken core leaves a soft spot.',
      '荷重試験で止める間に綱を触っておく。芯が切れるとそこだけ柔らかくなる。'],
    'volunteers.0': ['marelle','lane',
      '夜巡算我一份。让我走最后一班，回来正好生炉火。',
      'Count me in for the night watch. Give me the last round and I’ll be back to light the oven.',
      '夜警に私も入れとくれ。明け方の番なら戻ってすぐ窯に火を入れられるよ。'],
    'spotcheck.0': ['finn','ferry',
      '每条船都得验啊。我这篮子空得能透光，还没轮到我。',
      'Every boat gets checked, eh? You can see daylight through my empty basket and I’m still waiting.',
      '全船検査かい。空の籠の底から日が差してるのに、まだ順番が来ないよ。'],
    'tidewindow.0': ['ivo','cape',
      '客渡先走。等潮晶那线光升过铜环，我就领头过浅滩。',
      'Ferries first. When the light in the crystal clears the brass ring, I’ll lead across the shoal.',
      '渡し船が先だ。潮晶の光が真鍮の輪を越えたら、先頭で浅瀬を渡るぞ。'],
    'lighter.0': ['finn','ferry',
      '驳船上的麻袋磨破了几只。下趟我把旧网垫在船舷上。',
      'A few sacks tore on the lighter. Next trip I’ll pad the rail with an old net.',
      'はしけで麻袋がいくつか擦り切れたよ。次は船べりに古い網を敷こう。'],
    'parade.0': ['marelle','lane',
      '货道让给游行队了？那我把面包篮挪上窗台，在这儿看。',
      'The freight lane is for the parade? I’ll set the bread basket on the sill and watch from here.',
      '荷車の道を行列に譲るのかい。パン籠を窓辺に移して、ここから見ようかね。'],
    'apprentice.0': ['brant','shed',
      '学费免了。明天头一课，闭上眼摸木纹，告诉我刨子往哪儿走。',
      'No tuition. Tomorrow’s first lesson, eyes shut. Feel the grain. Which way does the plane go?',
      '月謝はなしだ。明日の初稽古は、目を閉じて木目を触れ。かんなはどっちへ引く？'],
    'charter.0': ['lise','ferry',
      '船准点走了。差的那两车货是公仓补的。您看，出库簿上这一笔就是。',
      'The ship sailed on time. Our stores covered the shortfall. Here are the two cartloads in the ledger.',
      '貸切船は定刻に出ました。足りない荷車二台分は港の倉から出しました。ほら、出庫簿のこの行です。'],
    'pension.0': ['finn','ferry',
      '@，老水手托我代领抚恤金。要算他跑船的年头，带上他的航海簿够吗？',
      '@, an old sailor asked me to collect his pension. Is his logbook enough to prove his years at sea?',
      '@、勤続年数で決まる手当を老水夫の代わりに受け取るには、航海日誌で足りますか。'],
    'charts.0': ['ivo','cape',
      '旧图摊开，我挨船把漏画的礁标上。只要这港口还开着，勘误单就不收钱。',
      'Lay out the old charts. I’ll go boat to boat marking the missing reef. Corrections are free as long as this harbor stays open.',
      '古い海図を広げてくれ。一隻ずつ回って抜けていた礁を書き込むよ。この港が開いている限り、訂正表はただだ。'],
    'bond.open': ['lise','ferry',
      '@，垫薪的申请可以收起来了。往后有人来问提前赎债，我该怎么算利息？',
      '@, I can put away the wage advance forms. How shall I reckon interest if we redeem bonds early?',
      '@、賃金の立替申請はしまえます。港債の繰上償還を相談されたら、利息はどうしましょう。'],
    'surplus.open': ['marelle','lane',
      '不用再为断粮四处借麦子了。余粮要是留种，可得单放一边。',
      'We can stop borrowing wheat to tide us over. If we keep seed grain, set it aside from the rest.',
      'もう麦の緊急調達を頼まなくていいね。種に残す分は別にしとくれ。'],
    'heavyload.open': ['brant','shed',
      '绞盘缺齿的急单先收起来。往后要吊重货，我得先问问分量。',
      'Put away the call for hands on the broken winch. For heavy lifts I’ll want the weight first.',
      '巻き上げ機の人手募集は下げよう。これから大荷物を吊るなら、まず重さを聞くぞ。'],
    'volunteers.open': ['marelle','lane',
      '招人的告示可以揭了。下回夜巡和救援同时缺人，先帮哪边？',
      'The recruiting notice can come down. If patrol and rescue both need hands, who gets us first?',
      '募集の貼り紙は外せるね。夜警と救助が同時に人を欲しがったら、どちらを手伝う？'],
    'spotcheck.open': ['finn','ferry',
      '丢网的告示撤了。往后出港要是抽检，我该早来多久？',
      'The notice about the missing net is down. How early should I come if there are checks on the way out?',
      'なくなった網の貼り紙はもう外したんだね。出港の抜き取り検査があるなら、どれだけ早く来ようか。'],
    'tidewindow.open': ['ivo','cape',
      '浅滩挖沟的招工单可以撤了。下回水够深，先让谁过？',
      'Take down the call for ditch diggers on the shoal. Next deep tide, who goes first?',
      '浅瀬の水路掘りの募集は下げていい。次に潮が満ちたら誰を先に通す？'],
    'lighter.open': ['finn','ferry',
      '大船靠不了岸，也能商量用驳船接货了。得倒几趟才装得完呢？',
      'If a ship’s too big to dock, we can send a lighter out now. How many trips to bring it all in?',
      '岸につけない大きな船も、はしけで荷を受け取る手があるね。何往復かかるかな。'],
    'apprentice.open': ['brant','shed',
      '船坞能谈收学徒的事了。学费怎么定，得让穷孩子也有机会。',
      'We can talk about apprentices at the yard now. Set the fees so poor kids get a chance too.',
      '造船所で弟子を取る話ができるな。貧しい子にも手が届く月謝にしたい。'],
    'charts.open': ['ivo','cape',
      '既然接着管港，旧海图上的错处也该议一议了。勘误单给谁看？',
      'Since we’re staying on, let’s talk about errors on the old charts. Who gets the corrections?',
      '港の仕事を続けるなら、古い海図の間違いも相談しよう。訂正表は誰に渡す？']
  };

  // The pool logs eligibility, never a promise about a face-down card or an executed job.
  const transitions = [
    // The second metric always unlocks 'two' in the same change as a metric pair.
    // Announce the new tier first; the commission list still names every change.
    ['won','charts'], ['single','apprentice'], ['two','lighter'],
    ['money','bond','advance'], ['stock','surplus','ration'], ['works','heavyload','capstan'],
    ['trust','volunteers','recruits'], ['order','spotcheck','missingnets'], ['sail','tidewindow','shoal']
  ];
  const gates = new Map(transitions.map(([flag,id]) => [id,flag]));
  gates.set('parade','two');
  gates.set('charter','single');
  gates.set('pension','won');
  function permitted(state,id,day) {
    const flag = gates.get(id);
    if (!flag) return true;
    if (state.season === 3 && (flag === 'single' || flag === 'won')) return false;
    if (flag === 'won' && (state.mode !== 'endless' || !(state.won?.day < day))) return false;
    const prior = (state.stage?.changes || []).filter(c =>
      c.day < day && (c.source === 'day' || c.source === 'reward'));
    return prior.some(c => c.added.includes(flag) && c.entered.includes(id)) &&
      !prior.some(c => c.exited.includes(id));
  }
  function notice(state, day) {
    const changes = state.stage?.changes || [];
    for (const [flag,id,old] of transitions) {
      if (state.season === 3 && (flag === 'single' || flag === 'won')) continue;
      const match = changes.some(c => {
        if (c.source !== 'day' && c.source !== 'reward') return false;
        if (flag === 'won' && (state.mode !== 'endless' || state.won?.day !== c.day)) return false;
        const due = c.day + Number(c.source === 'reward' || flag === 'won');
        return due === day && c.added.includes(flag) && c.entered.includes(id) &&
          !c.exited.includes(id) && (!old || c.exited.includes(old));
      });
      if (match) return id+'.open';
    }
  }

  function effect(row) {
    const ledger = (row.ledger || []).filter(x => x.kind === 'project' && x.metric === 'money' && (x.day == null || x.day === row.day));
    for (const key of ['merchant.dock','merchant.pilot','merchant.warehouse','market.merchant']) {
      const [id,cause] = key.split('.');
      if (ledger.some(x => x.id === id && x.causes?.includes(cause))) return key;
    }
  }

  function pick(state) {
    const history = state?.history;
    const today = history?.[history.length-1];
    if (!today) return null;
    const prior = history[history.length-2];
    const link = effect(today);
    if (link && (!prior || link !== effect(prior))) return link;
    const actions = today.actions || [];
    const placed = actions.filter(a => a.type === 'place' && Number.isInteger(a.dir));
    for (const card of ['boatyard','dock']) {
      const action = placed.find(a => a.card === card);
      if (action && lines[card+'.'+action.dir]) return card+'.'+action.dir;
    }
    for (const entry of today.ledger || []) {
      if (entry.kind !== 'project' || (entry.day != null && entry.day !== today.day) || !Number.isInteger(entry.slot)) continue;
      const p = state.slots?.[entry.slot];
      if (!p || p.id !== entry.id || p.start !== today.day || !(p.placed < today.day)) continue;
      if (entry.serial != null && p.serial !== entry.serial) continue;
      if (p.id === 'dock' && p.dir === 1) return 'dock.bridge';
      if (!link && p.id === 'merchant' && p.dir === 0 && entry.metric === 'money' && entry.amount > 0)
        return 'merchant.first';
    }
    if (actions.some(a => a.type === 'renew' &&
        state.slots?.[a.slot]?.id === 'dock')) return 'dock.renew';
    const season = ['summer','autumn','winter','spring'][state.season];
    for (const a of placed) {
      if (!permitted(state,a.card,today.day)) continue;
      const key = a.card+'.'+a.dir;
      // These lines report a payment, torn sacks or a departure, not merely intent.
      if (['bond.0','lighter.0','charter.0'].includes(key) &&
          !today.ledger?.some(e => e.kind === 'project' && e.id === a.card && e.slot === a.slot &&
            (e.day == null || e.day === today.day))) continue;
      if (lines[key+'.'+season]) return key+'.'+season;
      if (lines[key]) return key;
    }
    return notice(state,today.day);
  }

  function address(lang, playerName) {
    const i = lang === 'en' ? 1 : lang === 'ja' ? 2 : 0;
    const name = (typeof playerName === 'string' && playerName.trim()) || ['港务官','Harbormaster','港務官殿'][i];
    return {i,name};
  }

  function register(lang = 'zh', playerName = '') {
    const {i,name} = address(lang, playerName);
    const [question,placeholder,sign,skip,line] = [
      ['港务簿头一页留给您了。往后怎么称呼您？','在这里署名','签上名字','就叫我港务官',
        '好，@。瞧，那口缺了角的铜钟底下就是铃帆码头。'],
      ['I saved the first page of the harbor ledger for you. What shall I call you?','Your name','Sign the ledger','Call me Harbormaster',
        'All right, @. See that chipped bell? Bellwake Quay is right beneath it.'],
      ['港務台帳の最初のページは空けてあります。何とお呼びしましょうか。','お名前','帳簿に署名する','港務官殿と呼んで',
        'では、@。縁の欠けた鐘が見えますね。あの下がベルウェイク埠頭です。']
    ][i];
    return {speaker:people.lise[i],question,placeholder,sign,skip,line:line.replace('@', () => name)};
  }

  function reply(state, lang = 'zh', playerName = '') {
    const id = pick(state);
    if (!id) return null;
    const {i,name} = address(lang, playerName);
    const variant = id === 'merchant.dock' && ['medium','hard'].includes(state.difficulty)
      ? 'merchant.restricted' : id;
    const [person,place,...text] = lines[variant];
    return {id, speaker:people[person][i], place:places[place][i],
      line:text[i].replace('@', () => name), art:id.split('.')[0]};
  }
  return {reply,register};
});
