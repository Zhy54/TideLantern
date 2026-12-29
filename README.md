# 潮灯港 · TideLantern

《潮灯港》是一款离线单人卡牌经营游戏。你每天要处理三件港务。把牌转向不同方向，可以改变费用、开工日和每日收益。商船到港那天，引航员和货栈能不能同时当班，取决于几天前的安排。

主干为 1.4 Beta 5，包含经典版和增强版两个独立包。经典版还附有一套可独立实现和复验的开发题。

## 下载并开始经营

[下载经典版 ZIP](https://github.com/Zhy54/TideLantern/releases/download/v1.4-beta.5/TideLantern-1.4-Beta5-Classic.zip) · [下载增强版 ZIP](https://github.com/Zhy54/TideLantern/releases/download/v1.4-beta.5/TideLantern-1.4-Beta5-Full.zip) · [1.4 Beta 5 预发行页](https://github.com/Zhy54/TideLantern/releases/tag/v1.4-beta.5)

首次游玩推荐下载上方的成品包。完整解压后，用桌面版 Edge 或 Chrome 打开包内根目录的 `index.html`，即可离线游玩，无需安装 Node.js 或启动服务器。增强版成品包随应用附带原版字库。

也可[下载主干源码 ZIP](https://github.com/Zhy54/TideLantern/archive/refs/heads/main.zip)，解压后按下表路径打开游戏。主干源码中的增强版字体内嵌在样式表中。

| 打开位置 | 从哪里开始 | 选牌与胜负 |
|---|---|---|
| [经典版](classic/README.md) · `classic/index.html` | 中文，程序绘图。从晴夏开始，获胜后依次开放雾秋、寒冬。 | 20 张事件牌按种子抽出 12 张，开局最多换 3 张。每天发 3 张，每四天一轮。六项指标选两项，季末结算后两项都达标才能过关。 |
| [增强版](enhanced/README.md) · `enhanced/index.html` | 支持中、英、日语，配有插画和音乐。灯塔菜单可选同一套经典玩法，或选增强玩法，从初春三天开始。 | 增强玩法每天从 10 张牌背中取 3 张，两色按 2＋1 搭配。初春完成后开放晴夏。正式季从路线给出的三项目标中选两项，日结时两项都达标即可提前获胜。 |

第一次可选「简单」，点「开始经营」。选一张手牌，切换方向，看看哪些收支立即发生、哪些要等开工，再点空位放下。点「结束本日」时，系统会随机处理余下的牌。日结后可逐笔核对当天收支。

## 用经典版开展开发与评审

给开发者单独复制[题面](classic/brief.md)和完整的[起始工程](classic/starter/)，保持两者并列。题目要求用浏览器原生 Canvas 2D 实现中文经典三季。评审方保留[参考实现](classic/reference/)、[评分表](classic/rubric.md)和[需求追踪表](classic/trace.csv)，按 R01–R18 独立核对被评作品。

在 `classic/` 目录用 Node.js 22 依次复验参考规则与回放、180 局策略对照和题包清单。

```sh
node tests/run.js
node tests/balance.js
node tests/audit.js
```

[经典题包说明](classic/README.md)列出环境、操作样例和验收条件。两包分别列明来源与使用范围，见经典版的[来源清单](classic/SOURCES.csv)与[使用说明](classic/RIGHTS.md)，以及增强版的[来源清单](enhanced/SOURCES.csv)与[使用说明](enhanced/RIGHTS.md)。

## 对照本轮测试和历次试玩

从[报告目录](report/README.md)按版本查阅。想复现一次胜负变化，可按[晴夏操作表](classic/evidence/operations.md)使用种子 5416。商贸线最后一张「冰库检修」向右，季末库存为 66，向下则为 62，差 1 点未过线。

- [经典版浏览器记录](classic/evidence/browser-status.md)和[策略对照](classic/evidence/策略对照.md)分别给出可见操作与程序模拟结果。
- [两包对照](report/editions.md)列出两处经典入口的同输入检查、增强玩法的特殊场景及各轮界面检查范围。
- [开发轨迹](classic/engineering/开发轨迹.md)和[审读与改动](report/review.md)说明反馈怎样影响了设计。旧版试玩按实际版本单列，不能据此给 Beta 5 评分。

## 重建历代经典版

选择下表的源码分支，下载该分支的 ZIP 并解压。在解压目录用 Node.js 22 运行 `node build.cjs`，然后打开 `dist/index.html`。每支的 `report/` 保留对应版本的测试或复盘。表中时间为原版记录时间（北京时间），分支是后来按版本整理的源码快照。

| 源码 | 原版记录 | 对应报告 |
|---|---|---|
| [history1.0](https://github.com/Zhy54/TideLantern/tree/history1.0) | 2026-12-28 19:43–19:46 形成首版 | [跨日项目与雾秋决策](https://github.com/Zhy54/TideLantern/tree/history1.0/report) |
| [history1.1](https://github.com/Zhy54/TideLantern/tree/history1.1) | 2026-12-28 19:47–19:48 修订 | [预览图修正与运行文件对照](https://github.com/Zhy54/TideLantern/tree/history1.1/report) |
| [history1.2](https://github.com/Zhy54/TideLantern/tree/history1.2) | 2026-12-28 20:03:15 打包 | [晴夏实机体验与运行验证](https://github.com/Zhy54/TideLantern/tree/history1.2/report) |
| [history1.3](https://github.com/Zhy54/TideLantern/tree/history1.3) | 2026-12-29 03:47:08 发布 | [经典三季回放与浏览器测试](https://github.com/Zhy54/TideLantern/tree/history1.3/report) |
| [history1.4](https://github.com/Zhy54/TideLantern/tree/history1.4) | 2026-12-29 18:35 检查 1.4 Beta 4 归档 | [Beta 4 单季试玩与版本对照](https://github.com/Zhy54/TideLantern/tree/history1.4/report) |
