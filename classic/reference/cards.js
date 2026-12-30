/* 潮灯港：原创静态数据；浏览器 file:// 与 Node CommonJS 共用。 */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.HarborData=v;})(globalThis,function(){'use strict';
const METRICS=['money','stock','works','trust','order','sail'];
const NAMES=['资金','库存','基建','民心','治安','通航'];
const COLORS=['#e5b76d','#7fc7b0','#a8b9dc','#ee99a1','#b7a6d9','#72cce7'];
const DIR=['同意','修订甲','否决','修订乙'];
// Every variant has exactly 3 nonzero recurring effects. Fees are distinct, one-time at confirmation.
const v=(title,delay,duration,cost,effect,note='')=>({title,delay,duration,cost,effect,note});
const c=(id,name,tag,lore,variants)=>({id,name,tag,lore,variants});
const CARDS=[
 c('tower','修塔队借船','works','星冠岬的塔石堆在岸边，伊沃的渡船还要载客。',[
  v('整船运石',0,3,{money:3,stock:1},{works:4,sail:1,trust:1}),v('改成吊台',1,3,{money:2,stock:2},{works:5,sail:1,order:1}),v('保留客渡',0,2,{money:1},{sail:3,trust:2,works:-1}),v('客货分班',0,3,{money:2},{works:2,sail:2,trust:1})]),
 c('pilot','引航员请班','rescue','星冠岬礁边的潮灯亮了，谁来值守？',[
  v('增派引航',0,3,{money:2},{sail:2,trust:2,order:1},'生效时商船每笔收入加 2。'),v('轮值引航',1,3,{money:1},{sail:3,trust:1,order:1},'生效时商船每笔收入加 2。'),v('保持班次',0,2,{}, {sail:1,trust:-1,order:1},'不加商船收入。'),v('兼顾雾航',0,2,{money:2},{sail:3,trust:1,order:2},'生效时商船每笔收入加 2。')]),
 c('warehouse','货栈扩容','storage','盐包和木箱已经挤到雨棚下。',[
  v('开辟货栈',0,3,{money:3,stock:2},{stock:2,works:1,order:1},'生效时商船收入乘 1.5，可叠加。'),v('分区扩仓',1,3,{money:2,stock:1},{stock:3,works:2,order:1},'生效时商船收入乘 1.5，可叠加。'),v('暂缓整修',0,2,{}, {stock:1,works:-1,order:1},'不加倍率。'),v('夜间清仓',0,2,{money:1},{stock:2,works:1,order:2},'生效时商船收入乘 1.5，可叠加。')]),
 c('merchant','商船夜靠','trade','商船夜里返港，船长托港里备好货，留个泊位。',[
  v('预留夜港',2,3,{stock:3},{money:4,stock:-1,sail:1},'商船收入受引航、货栈联动。'),v('小额接货',1,3,{stock:2},{money:3,stock:-1,order:1},'商船收入受联动。'),v('拒绝大宗',0,2,{}, {money:1,stock:1,trust:-1}),v('分批返航',2,2,{stock:2},{money:5,stock:-1,sail:2},'商船收入受联动。')]),
 c('rescue','风浪救助','rescue','灯光照不到的地方，一艘小艇断了桅。',[
  v('全面救援',0,3,{money:2,stock:1},{trust:4,sail:2,order:1}),v('派出救生艇',1,3,{money:1},{trust:3,sail:3,order:1}),v('仅供航讯',0,2,{}, {trust:-1,sail:1,order:2}),v('岸船协作',0,2,{stock:2},{trust:3,sail:2,works:1})]),
 c('market','渔市摊位','service','芬恩送来头一批鲜鱼，市集还缺清水和摊位。',[
  v('增设摊位',0,3,{money:2},{money:2,trust:3,stock:-1}),v('统一轮换',1,3,{money:1},{money:1,trust:4,order:1}),v('维持旧市',0,2,{}, {money:1,trust:1,order:-1}),v('清洗公池',0,3,{stock:1},{trust:3,works:1,order:1})]),
 c('breakwater','防波堤裂隙','works','石堤出现一道细缝，潮水正往内渗。',[
  v('封堵裂隙',1,3,{money:3,stock:2},{works:5,sail:2,order:1}),v('加固内堤',0,3,{money:2,stock:1},{works:3,sail:1,trust:1}),v('标记观察',0,2,{}, {order:1,sail:-1,works:1}),v('分段抢修',0,2,{stock:2},{works:4,sail:2,trust:1})]),
 c('patrol','巡逻换线','order','夜里巡到远处那座栈桥的人太少，得换条路走。',[
  v('加强巡逻',0,3,{money:2},{order:4,trust:1,sail:1}),v('分段轮班',1,3,{money:1},{order:3,trust:2,works:1}),v('维持旧路',0,2,{}, {order:1,sail:1,trust:-1}),v('居民协助',0,2,{stock:1},{order:3,trust:2,sail:1})]),
 c('grain','粮船换货','trade','粮商想拿原粮换一批造船用的木板。',[
  v('拿木板换粮',1,3,{money:3},{stock:4,money:2,order:1}),v('出工抵粮款',0,3,{works:1},{stock:3,money:1,trust:1}),v('不做交换',0,2,{}, {stock:1,money:-1,order:1}),v('双向补给',2,3,{money:1},{stock:4,sail:1,trust:1})]),
 c('clinic','灯下诊室','service','风暴过后，烛莓街的诊所快用完药了。',[
  v('开放夜诊',0,3,{money:2,stock:1},{trust:4,order:2,stock:-1}),v('招募志愿者',1,3,{stock:1},{trust:3,works:1,order:2}),v('仅限急救',0,2,{}, {trust:1,order:1,sail:-1}),v('巡回义诊',0,2,{money:1},{trust:3,order:2,sail:1})]),
 c('buoy','浮标漂移','rescue','旧航道的浮标被潮水推远。',[
  v('重设浮标',0,3,{stock:2},{sail:4,order:2,works:1}),v('临时设灯',1,3,{money:1},{sail:3,trust:2,works:1}),v('岸上警示',0,2,{}, {sail:1,order:2,trust:-1}),v('双线标记',0,2,{money:2},{sail:3,order:2,trust:1})]),
 c('dock','潮湿木栈','works','布兰特沿着铃帆码头一路敲过去，有几块旧板听着发空。',[
  v('换新木板',0,3,{stock:2},{works:4,sail:2,trust:1}),v('搭临时桥',1,3,{stock:1},{works:3,order:2,sail:1}),v('限流通行',0,2,{}, {order:2,sail:-1,works:1}),v('先修主路',0,2,{money:1,stock:1},{works:3,sail:2,order:1})]),
 c('school','潮汐课堂','service','渔家的孩子想学看海图、辨潮汐。',[
  v('开放课程',0,3,{money:2},{trust:4,order:1,sail:1}),v('船长轮讲',1,3,{money:1},{trust:3,sail:2,order:1}),v('发放图册',0,2,{}, {trust:1,sail:1,stock:-1}),v('船上讲堂',0,2,{stock:1},{trust:3,sail:2,works:1})]),
 c('tax','航税商议','trade','商户和渔民对临时航税意见不一。',[
  v('公开定额',0,3,{money:1},{money:3,order:2,trust:1}),v('返港减免',1,3,{money:2},{money:2,trust:3,sail:1}),v('延后征收',0,2,{}, {money:-1,trust:2,order:1}),v('分档收费',0,2,{stock:1},{money:3,order:3,sail:1})]),
 c('coldstore','冰库检修','storage','冰库门缝直漏冷气，密封条再不换，鱼就要坏了。',[
  v('修复冰库',1,3,{money:2,stock:1},{stock:4,works:2,trust:1}),v('划出备用区',0,3,{money:1},{stock:3,works:1,order:1}),v('趁鲜卖完',0,2,{}, {money:2,stock:-1,trust:1}),v('邻仓合作',0,2,{money:1},{stock:3,trust:2,works:1})]),
 c('fire','防火演练','order','货栈的工人请港里安排一场救火演练。',[
  v('全天演练',0,3,{money:2},{order:4,works:2,trust:1}),v('分队训练',1,3,{money:1},{order:3,works:1,sail:1}),v('发放规章',0,2,{}, {order:1,trust:1,stock:-1}),v('夜间巡查',0,2,{stock:1},{order:3,works:1,trust:2})]),
 c('fuel','冬煤补给','storage','炉料和防冻物资要提前入库。',[
  v('提前采买',1,3,{money:3},{stock:5,works:1,order:1}),v('按需调拨',0,3,{money:2},{stock:3,works:2,trust:1}),v('先用旧煤',0,2,{}, {stock:-1,money:1,order:1}),v('按额配给',0,2,{money:1},{stock:2,order:3,trust:1})]),
 c('ferry','客渡排班','rescue','雾快到了，旅客正赶往铃帆码头搭伊沃的末班船。',[
  v('加开一班',0,3,{money:2,stock:1},{sail:3,trust:3,money:1}),v('错峰班次',1,3,{money:1},{sail:2,trust:3,order:1}),v('维持原表',0,2,{}, {sail:1,trust:-1,order:2}),v('救助优先',0,3,{stock:1},{sail:2,trust:4,order:1})]),
 c('exchange','港外交换','trade','远方船队需要新绳和零部件。',[
  v('大批交换',2,3,{stock:3},{money:5,stock:-1,order:1}),v('少量合作',1,3,{stock:1},{money:3,stock:-1,trust:1}),v('保留货物',0,2,{}, {stock:2,sail:1,money:-1}),v('联合报关',0,2,{money:1,stock:1},{money:3,order:2,sail:1})]),
 c('ledger','修订账册','order','莉瑟发现一张漏记的回执，交易得等账目核清。',[
  v('逐单复核',0,3,{money:1},{order:4,money:2,trust:1}),v('公开清单',1,3,{money:1},{order:3,trust:3,money:1}),v('维持原账',0,2,{}, {order:-1,money:1,trust:1}),v('对照回执',0,2,{stock:1},{order:3,money:2,trust:1})])
];
const BY_ID=Object.fromEntries(CARDS.map(x=>[x.id,x]));
const TAGS={works:{name:'港建',metric:'works'},rescue:{name:'引航',metric:'sail'},storage:{name:'补给',metric:'stock'},trade:{name:'贸易',metric:'money'},service:{name:'服务',metric:'trust'},order:{name:'治安',metric:'order'}};
const SEASONS=[{id:'summer',name:'晴夏',days:12,description:'灯塔褪去锈色，港务恢复。',weather:['晴朗','晴朗','阵雨','海风']},{id:'autumn',name:'雾秋',days:20,description:'雾里有人等救助，也有人等货款。',weather:['浅雾','浓雾','阴天','海风']},{id:'winter',name:'寒冬',days:24,description:'寒潮逼近，旧灯仍得亮着。',weather:['寒潮','飘雪','冷晴','强风']}];
const ROUTES={service:{name:'服务线',targets:['trust','sail'],deck:['tower','pilot','warehouse','merchant','rescue','market','breakwater','patrol','grain','clinic','buoy','dock']},trade:{name:'贸易线',targets:['money','stock'],deck:['tower','pilot','warehouse','merchant','rescue','market','breakwater','patrol','grain','tax','coldstore','exchange']}};
const DIFFICULTIES={easy:{name:'简单',start:[26,25,14,14,14,14],goalRate:3.1},medium:{name:'中等',start:[20,20,10,10,10,10],goalRate:4.1},hard:{name:'困难',start:[16,16,8,8,8,8],goalRate:5.0}};
return Object.freeze({METRICS,NAMES,COLORS,DIR,CARDS,BY_ID,TAGS,SEASONS,ROUTES,DIFFICULTIES});});
