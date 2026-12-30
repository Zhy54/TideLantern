# 潮灯港 · TideLantern

《潮灯港》是一款离线单人卡牌经营游戏。你每天要处理三件港务。把牌转向不同方向，可以改变费用、开工日和每日收益。商船到港那天，引航员和货栈能不能同时当班，取决于几天前的安排。

## 下载 1.5 并离线游玩

[经典版 ZIP](https://github.com/Zhy54/TideLantern/releases/download/v1.5/TideLantern-1.5-Classic.zip) · [增强版 ZIP](https://github.com/Zhy54/TideLantern/releases/download/v1.5/TideLantern-1.5-Full.zip) · [发行说明](https://github.com/Zhy54/TideLantern/releases/tag/v1.5)

任选一个游戏包，完整解压后用支持 JavaScript 和 Canvas 2D 的桌面浏览器打开游戏目录最外层的 `index.html`。无需安装依赖、编译或启动服务器。

使用 [1.5 源码归档](https://github.com/Zhy54/TideLantern/archive/refs/tags/v1.5.zip)时，按下表分别打开。经典版目录附完整开发题，增强版目录保留游戏字体的嵌入样式。

| 版本与离线入口 | 从哪里开始 |
|---|---|
| [经典版](classic/README.md) · `classic/index.html` | 中文，程序绘图。从「进入游戏」选晴夏。20 张事件牌中取 12 张，每日发 3 张，每四天补给。季末两项目标同时达标才算获胜。 |
| [增强版](enhanced/README.md) · `enhanced/index.html` | 先选简体中文、英语或日语，再选经典或增强玩法。增强玩法从初春开始，每天从十张牌背中选牌。入夏后，日结时两项目标同时达标即可提前获胜。含插画、音乐和游戏字体。 |

菜单中可以直接点击，也可按控件左下角的热键定位，用方向键改选，按 Enter 确认。开局选项确认后，再按一次 Enter 开始经营。上桌后选一张牌、选方向、点空位，或拧动牌角再从牌边拖到空位。点「结束本日」查看逐笔结算。

两版各自保存进度。续玩请使用同版本、同版型的存档。

## 用经典版开展开发与评审

给开发者单独复制[题面](classic/brief.md)和完整的[起始工程](classic/starter/)，保持两者并列。题目要求用浏览器原生 Canvas 2D 实现中文经典三季。评审方保留[参考实现](classic/reference/)、[评分表](classic/rubric.md)和[需求追踪表](classic/trace.csv)，按 R01–R18 独立核对被评作品。

在 `classic/` 目录用 Node.js 22 依次复验参考规则与回放、180 局策略对照和题包清单。

```sh
node tests/run.js
node tests/balance.js
node tests/audit.js
```

[经典题包说明](classic/README.md)列出环境、操作样例和验收条件。两包分别列明来源与使用范围，见经典版的[来源清单](classic/SOURCES.csv)与[使用说明](classic/RIGHTS.md)，以及增强版的[来源清单](enhanced/SOURCES.csv)与[使用说明](enhanced/RIGHTS.md)。

## 测试与试玩记录

[报告目录](report/README.md)列出 1.5 开发期间的菜单、开局和牌桌检查，以及经典版的规则复验。1.4 Beta 5 的[浏览器操作](classic/evidence/browser-status.md)、[双包对照](report/editions.md)和[早期试玩](report/tira.md)按原版本保留。

## 重建历代经典版

选择下表的源码分支，下载该分支的 ZIP 并解压。在解压目录用 Node.js 22 运行 `node build.cjs`，然后打开 `dist/index.html`。每支的 `report/` 保留对应版本的测试或复盘。表中时间为原版记录时间（北京时间），分支是后来按版本整理的源码快照。

| 源码 | 原版记录 | 对应报告 |
|---|---|---|
| [history1.0](https://github.com/Zhy54/TideLantern/tree/history1.0) | 2026-12-28 19:43–19:46 形成首版 | [跨日项目与雾秋决策](https://github.com/Zhy54/TideLantern/tree/history1.0/report) |
| [history1.1](https://github.com/Zhy54/TideLantern/tree/history1.1) | 2026-12-28 19:47–19:48 修订 | [预览图修正与运行文件对照](https://github.com/Zhy54/TideLantern/tree/history1.1/report) |
| [history1.2](https://github.com/Zhy54/TideLantern/tree/history1.2) | 2026-12-28 20:03:15 打包 | [晴夏实机体验与运行验证](https://github.com/Zhy54/TideLantern/tree/history1.2/report) |
| [history1.3](https://github.com/Zhy54/TideLantern/tree/history1.3) | 2026-12-29 03:47:08 发布 | [经典三季回放与浏览器测试](https://github.com/Zhy54/TideLantern/tree/history1.3/report) |
| [history1.4](https://github.com/Zhy54/TideLantern/tree/history1.4) | 2026-12-29 18:35 检查 1.4 Beta 4 归档 | [Beta 4 单季试玩与版本对照](https://github.com/Zhy54/TideLantern/tree/history1.4/report) |
