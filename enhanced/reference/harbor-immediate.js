/* 1.4 Beta 5. One-time gains only. Fees remain on the card variant. */
(function(root){
  'use strict';
  const data={
    standard:{
      tower:      {2:{sail:1}},
      pilot:      {2:{order:2}},
      warehouse:  {2:{stock:1}},
      merchant:   {2:{sail:2,stock:1}},
      rescue:     {2:{sail:3}},
      market:     {2:{trust:1}},
      breakwater: {2:{order:3}},
      patrol:     {2:{order:2,sail:1}},
      grain:      {2:{works:3}},
      clinic:     {2:{stock:2}},
      buoy:       {2:{sail:2,order:1}},
      dock:       {2:{order:2}},
      school:     {2:{trust:3}},
      tax:        {2:{trust:2}},
      coldstore:  {2:{money:2}},
      fire:       {2:{order:3}},
      fuel:       {2:{works:2}},
      ferry:      {2:{sail:2}},
      exchange:   {2:{stock:2}},
      ledger:     {2:{money:2,trust:1}}
    },
    harbor:{
      tower:       {2:{sail:1}},    // 客渡照常放下跳板，旅人可以登船
      pilot:       {2:{sail:1}},    // 引航船按老钟点领船绕礁
      warehouse:   {2:{stock:1}},   // 盐包在雨棚下多垒一层
      rescue:      {2:{sail:1}},    // 岸灯把暗礁方位报给小艇
      market:      {2:{trust:1}},   // 渔户照旧有摊位摆出头批鲜鱼
      breakwater:  {2:{works:1}},   // 裂缝两头钉桩，留下量测基准
      patrol:      {2:{order:1}},   // 原路街角仍有巡灯照看
      clinic:      {2:{order:1}},   // 挪开长凳，给担架让路
      buoy:        {2:{sail:1}},    // 岸上警火提醒来船避开偏移的浮标
      school:      {2:{trust:1}},   // 孩子们领到自己的海图册
      tax:         {2:{trust:1}},   // 暂合钱匣，渔户眼下不必缴税
      coldstore:   {2:{money:1}},   // 冰库里的鱼趁鲜卖出一筐
      fire:        {2:{order:1}},   // 工人拿到防火须知
      fuel:        {2:{money:1}},   // 先用仓底旧煤，省下这次采买钱
      ferry:       {2:{sail:1}},    // 末班客渡照原时刻解缆
      ledger:      {2:{money:1}},   // 沿用原账，恢复搁置的交易
      bells:       {2:{sail:1}},    // 停掉拍卖钟，雾里只剩船钟指路
      well:        {2:{money:1}},   // 第一桶水的钱落进钱盘
      swing:       {2:{stock:1}},   // 菜车赶在早市前过桥入库
      dye:         {2:{trust:1}},   // 洗衣妇保住公用洗场
      rats:        {2:{money:1}},   // 挑净的散粮折价出售
      twins:       {2:{order:1}},   // 封住货箱，防止同名船误领
      mirror:      {2:{order:1}},   // 封湾索拦下误认灯光的夜船
      steps:       {2:{order:1}},   // 退潮露阶，搬运工不用再踩鱼筐
      supper:      {2:{trust:1}},   // 收工赶上了热汤
      barrels:     {2:{stock:1}},   // 整桶油随车到港
      sample:      {2:{money:1}},   // 当场收下现租
      scale:       {2:{order:1}},   // 封存有问题的公秤和旧单
      gutter:      {2:{works:1}},   // 沟板盖严，路面恢复承重
      flags:       {2:{order:1}},   // 逐船喊清停靠指令，免得误读旗色
      awning:      {2:{order:1}},   // 搬走长凳，担架能直穿街心
      mail:        {2:{stock:1}},   // 菜船照旧把菜筐送上岸
      boatyard:    {2:{trust:1}},   // 渔艇先上架，鱼贩不用再堵门等候
      auction:     {2:{money:1}},   // 落槌成交，收下货款
      credit:      {2:{stock:1}},   // 不赊销，麻布锁回库里
      resin:       {2:{works:1}},   // 松脂留给船坞捻缝
      hay:         {2:{order:1}},   // 挑出发热草芯，隔开火险
      kiln:        {2:{stock:1}},   // 停窑省下这炉柴
      mooring:     {2:{works:1}},   // 卸去两根缆的拉力，桩基稳住
      lodging:     {2:{order:1}},   // 水手回船，客栈门口不再拥挤
      nursery:     {2:{trust:1}},   // 推迟开炉，一家人能一起出门
      lostfound:   {2:{order:1}},   // 失物行收好长靴和银币
      tow:         {2:{stock:1}},   // 等顺流再走，保住仅剩的好拖缆
      soundings:   {2:{sail:1}},    // 浅吃水的小船可以先走
      driftwood:   {2:{order:1}},   // 拓下烙印，浮木有了认领凭据
      broker:      {2:{trust:1}},   // 买卖双方能对着实物核价
      lime:        {2:{sail:1}},    // 先放货车通行，船货照时发走
      lettersack:  {2:{sail:1}},    // 水手把信带上船，免去等候
      curfew:      {2:{money:1}},   // 天亮开门，省下夜班费
      dice:        {2:{order:1}},   // 撤掉赌桌，账房门口腾开
      keys:        {2:{sail:1}},    // 管事一人开齐库门，货船不用等交钥匙
      advance:     {2:{money:1}},   // 只开半班，少支一班工钱
      bond:        {2:{works:1}},   // 暂缓偿还本金，工料款得以留用
      ration:      {2:{stock:1}},   // 水手自带面包，省下公粮
      surplus:     {2:{stock:1}},   // 好麦及时挑出，免遭芽麦拖累
      shoal:       {2:{money:1}},   // 停渡等潮，免雇挖沙工
      tidewindow:  {2:{sail:1}},    // 小艇分渡让出货船所需的深槽
      capstan:     {2:{sail:1}},    // 货包拆小，卸货不再等绞盘
      recruits:    {2:{works:1}},   // 木匠带着工具接下修门的活
      volunteers:  {2:{order:1}},   // 补足第二班，夜巡有人提灯
      missingnets: {2:{trust:1}},   // 芬恩借到公网上船，保住这一趟生计
      spotcheck:   {2:{order:1}},   // 抽签验货，堵住插队的口子
      anchorage:   {2:{order:1}},   // 两船之间留出回转水面
      lighter:     {2:{sail:1}},    // 大船转向深水港，浅滩腾出航路
      convoy:      {2:{sail:1}},    // 船队不用再等盐船补帆
      fishrun:     {2:{sail:1}},    // 渔网收起，主航道让开
      turnstile:   {2:{trust:1}},   // 开侧门，队尾的人也能进场
      parade:      {2:{sail:1}},    // 游行队伍上堤，货车仍可走原路
      stables:     {2:{order:1}},   // 马匹在城外换车，街市免受惊扰
      charter:     {2:{stock:1}},   // 按散箱发货，仓里不用再凑两车货
      granary:     {2:{stock:1}},   // 耐摔的盐砖进了山仓
      canal:       {2:{trust:1}},   // 船家免交第二道闸费
      saltpan:     {2:{money:1}},   // 归还潮地，省下续租钱
      drywall:     {2:{trust:1}},   // 护岸桩之间仍给挖蛤人留路
      foundry:     {2:{stock:1}},   // 起风停炉，留下这炉燃料
      apprentice:  {2:{money:1}},   // 收下竞得名额的学费
      boundary:    {2:{works:1}},   // 拆下相撞的门扇，恢复街道净宽
      infirmary:   {2:{money:1}},   // 外港分担首笔药费
      insurance:   {2:{works:1}},   // 船主领到修船木板，可以开工
      reserve:     {2:{order:1}},   // 开袋抽验，核清底层粮况
      charts:      {2:{sail:1}},    // 过港船当场在海图上补礁
      relay:       {2:{sail:1}},    // 长明灯点亮，交班时航标仍可见
      salvage:     {2:{trust:1}},   // 凭旧印归还铜箱，船主取回家产
      subsidence:  {2:{works:1}},   // 墙边立尺，沉降有了测量基准
      pension:     {2:{trust:1}},   // 老船员领到口粮
      archive:     {2:{trust:1}},   // 家属拿到祖船的航期
      council:     {2:{money:1}},   // 船行当场交付席位租金
      overtime:    {2:{sail:1}},    // 码头有人留班，来船照常卸货
      waste:       {2:{works:1}},   // 矮墙合拢，炉渣有了围挡
      merchant:  {2:{sail:1}},  // 大船让出泊位
      grain:     {2:{works:1}}, // 留下的船板转给维修队
      exchange:  {2:{stock:1}}, // 整备好的绳索归库
      dock:      {2:{order:1}}, // 围栏隔开坏板
      heavyload: {2:{order:1}}, // 落下重物，解除吊索断裂的险情
      splitlot:  {2:{money:1}}, // 退箱当场收回首笔货款
      tariff:    {2:{order:1}}  // 保留同一套验税手续
    }
  };
  if(typeof module==='object'&&module.exports)module.exports=data;
  else root.HarborImmediate=data;
})(globalThis);
