# 潮灯港 · 经典三季起始工程

保留本目录的六个文件，在 Chrome 或 Edge 中双击 `index.html` 即可。没有服务器、安装、联网或账号要求。要在 Node.js 22 中调试，可在本目录运行 `node -e "console.log(require('./rules.js').newGame())"`。

## 第一次启动

默认晴夏中等服务线。画布列出资金、库存、基建、民心、治安、通航六项，起点依次为 19、19、13、13、13、13。民心、通航旁的 84 是各自胜线。十二个场位中，第一位的浮标今天到期，第二位的吊台明天生效。默认种子“潮灯港”首手依次是港外交换、商船夜靠、修订账册。

这里可以直接查看每季第一天。切换设置后按“初始化”。同一副示例牌随种子和季节重排。按“结束本日”应看到待实现提示，状态保持原样。请按题面补全选关、构筑、操作和结算，完成后再接通关解锁与连续经营。

## 读取卡牌与参数

|文件|用途|
|---|---|
|`cards.js`|基础表 `HarborData`，含二十张事件、名称、标签、季节、天气、路线默认目标与指标顺序。请保留原表。|
|`classic-data.js`|经典版数据 `HarborClassic`。按事件和方向替换基础字段，给出实际牌背、即时收入、费用、每日效果、配套条件、起点与目标。|
|`rules.js`|初始状态、随机工具与规则接口。浏览器读取 `HarborRules`，Node 可直接 require。|
|`index.html`、`starter.js`|本地入口、设置控件与 Canvas 绘制。|

**画牌、计算和复盘统一读 `HarborRules.cardFor(state, id)`**，等价于 `HarborClassic.byId[id]`。直接读基础表会漏掉经典版修订。不要将基础表的 `DIFFICULTIES.start`、`goalRate` 和 `ROUTES.deck` 当作实际开局参数。三档起点为季节行 `medium` 加对应 `shift`，六项平均依次为 20、15、10。早期设计曾让目标随难度变化，本题同季同指标共用 `goals` 中的绝对胜线。

- `back` 为帆船 `commerce` 或灯塔 `community`，各十张。引航员请班是灯塔背，标签仍为 `rescue`。每日发牌不按牌背限色。
- `variants[dir]` 用 0 上、1 右、2 下、3 左。`cost` 是一次性费用，`gains` 是一次性收入，`effect` 是每个有效日的基础变化。未列指标视为零。`delay` 是等待天数，`duration` 是有效天数，首尾都计。
- `support` 要求同日有生效中的 `sources` 之一且方向等于 `dir`，只给受益项目的 `metric` 加一次 `amount`。商船另按引航与货栈计算。三者均排除下向，每个有效引航先加 2，再按每个有效货栈乘 1.5，最后向零截断。如商船基础 4、引航一项、货栈一项，该笔为 9。

## 从第一天接入规则

1. `newGame(config)` 返回状态。`season` 为 0、1、2，`route` 为 service 或 trade，`difficulty` 为 easy、medium 或 hard，`targets` 为两项不同的指标 ID。可传入已确定的十二张 `deck`。补齐校验、天气和 `classicOpening(seed)`。样例只固定了默认种子的首组，正式新局要随机选组，手换最多三张。换回原牌归还名额。
2. `prepare(state, actions)` 校验整批手动动作，返回草案，出错不改原态。槽号从 0 开始，外显加 1。例如 `{type:'place',card:'merchant',dir:0,slot:2}`。续期用 `{type:'renew',card,slot}`，终止用 `{type:'retire',slot}`。同日可终止旧项目再放新牌。费用合计不能超过开日余额。
3. `preview(state, actions)` 与 `confirm(state, actions)` 共用代办和结算。每天三张都要处理，剩余手牌由系统按种子代办。确无空位、不可换且不可续时才允许 `{type:'instant',card,dir:2,slot:null}`，只取一次即时收入。预览不写回，硬核不提供预览。确认成功返回 `{ok:true,state,record}`，失败返回 `{ok:false,code,message}`。
4. `replenish(state,newCard,oldCard)` 四日补给，两个参数均为 null 表示不换。换牌不改已排项目。`nextSeason(state,config)` 在连续经营通关后继承牌组。`restart(state,overrides)` 现仅示范重建本季初态。补齐整局重开与 `replay(config,operations)`，从开局配置和有序输入重建结果。

## 确定性输入约定

- 使用给定的 `hash`、`next`、`randomize`。首组按基础卡表顺序洗二十张，取前十二。键为种子拼接 `|classic-opening-v1`，重试追加 `|retry|1` 至 `|retry|31`。均不合格时用后缀 `|retry|32` 的排列，按位置组合字典序取第一副合格牌。
- 首组检查只在手换前做。每张每项取四向中“即时收入减费用加每日值乘工期”的最大值，负数按零，再按牌求和。资金、库存、民心、通航分别至少 21、19、24、24。另算同一方向的钱货合计，工期多估一天，每张取非负最大值，总和至少 40。该估算不赠送续期。
- 发牌与天气分别使用 `种子|季节编号|deck` 和 `种子|季节编号|weather` 的哈希值。天气每天先 next 再对 4 取余，索引当季天气表。补给先用 `deckRng` 洗表内按原序排好的八张组外牌，取前二。换或不换都用返回的 rng 重洗牌组。替换在旧牌原下标完成。
- 代办独立使用 `JSON.stringify([seed,season,day,card,'delegate'])` 拼接 `kind`、`slot` 或 `dir`，取 `next(hash(拼接结果))` 对相应候选数取余。按手牌顺序处理，类别按放置、续期、撤换排列，场位和方向按编号升序。保留手排，优先避开刚手动腾出的格，必要时仍可用。末日有位可放或可换时不代办续期。若选到季后才生效且当场无正收益的方向，用同一个方向随机值在剩余有效方向中重选。无须消耗发牌随机数。

