# 互动金融实验室 · Synthetic finance lab

双击同目录的 **Quant_Tutorial.html**，点「实验室」。也可把 `#lab` 加在文件地址末尾直接进入。顶部可切换中英文、返回五课。拖动滑杆，或用方向键微调、Home / End 到达端点。「恢复示例」重置全部实验参数。刷新会重置实验，五课进度沿用原有保存方式。

本页只有浏览器里的合成教学算术，不运行 MarketExpert，不获取行情，不连接账户，不交易，不构成投资建议。所有数字均为刻意构造的反例。1 bp 是 0.01%，例如本金 10,000 个单位的 1 bp 对应 1 个单位。没有年化、复利、税或滑点。

## 三次动手验证

1. **先看排序。** D1 设 w = 0，把冲击从 60 拉回 0。最低 F 的 C 从 +54 bp 回到 −6 bp。IC 从 −0.584613 回到 1，RankIC 从 +0.117647 回到 1。极端幅度可以左右线性相关，排名也会受次序改变影响。切到 D2，改变 w，查看 S 如何改变排序。
2. **再看时间。** 冻结规则只在训练段比较五个候选，w = 2、3、4 都得到 +99 bp，按约定取 2。验证段变成 −15 bp，样本外为 −120 bp。手动把 w 从 0 改成 2，观察两组条形重合。这里主动改变了 Z 与标签的关系，训练期选优在分布变化下失败，不能据此推断真实市场或认定唯一原因是过拟合。
3. **最后算费用。** 固定单因子 w = 0，与上一步手动选择无关。每日调仓，毛收益 +94 bp，单边 10 bp × 12 = 120 bp，净收益 −26 bp。改成每两天检查，持有 A、A、F、F、F、F，毛收益 +51 bp，费用 40 bp，净收益 +11 bp。只减费用、保持原毛收益会算错。盈亏平衡单边费率为毛收益除以累计单边数。

## 输入、时间和口径

- 固定种子 20261230。每期用 32 位线性同余序列（乘 1664525，加 1013904223，模 2³²，取高 24 位再取余）洗牌 A–F。依次配对 F = [−2,−1,0,0,1,2]、Z = [1,2,−1,1,−2,−1]。F、Z 是无量纲的同日输入。S = F + wZ 是排序分数，不是收益预测值或概率。w 为 0–4 整数。
- D1 单独演示，基础标签 3F，最低 F 可加 0–80 bp 整数冲击。D2–7、D8–13、D14–19 分别训练、验证、样本外，标签为 4F + kZ + ε bp，k 分别是 10、1、−8，ε 取 −1、0、1。生成规则只用来造题。评分函数只接收当日特征与权重，先选最高分，再按 ID 取 D 到 D+1 的标签。边界先结算再评分，D19 到 D20 结束。训练选权重不读取验证和样本外表现，事后调参只算探索。
- 第一个实验选择 D1–19 中的一天，在当天六项上计算 Pearson(S, 标签) 和 Pearson(秩 S, 秩标签)。秩从小到大为 1–6，同值取平均秩，显示时高分在前，选第一名时同分按 ID 升序。空集拒绝，无方差返回 null。图中竖线为零，条长按当前截面最大绝对值缩放。时间对照图共用 ±120 bp 刻度。
- 各段独立、固定本金、毛收益按日求和。第三个实验自 D14 起每隔 1–6 天检查，期间持有。首次买入和最终卖出各一边，换标的两边，继续持有零边。累计成交额按单边本金倍数统计，未除以二。费率为每边 0–20 整数 bp。忽略市值漂移，未模拟真实成交。

## 导出与验证

「导出实验」下载 `qt-panel/1`，含全部基础输入、种子、参数、分段、结果和摘要。冲击在 parameters 内，未改写 inputs。来源 BROWSER_SYNTHETIC_ONLY，engineReplay 为 null。五课的 `qt-ui-notes/1` 和第五课的固定构建期上游材料保持分离。导出需 WebCrypto，运行界面不需要联网。

在仓库根目录用 Node 22+、Python 3.12 执行以下命令。浏览器测试另需本地 Playwright 和配套 Firefox 或 Edge。将文件名替换为实际下载路径。

```sh
node ui/build.cjs
node --test ui/tests/panel.cjs
python -B ui/tests/replay.py --self-test
python -B ui/tests/replay.py QT-panel.json
node -e "require('./ui/panel.js');QTPanel.verify(JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))).then(ok=>{console.log(ok);process.exitCode=ok?0:1})" QT-panel.json
node ui/tests/lab.cjs firefox
node ui/tests/lab.cjs edge
node ui/tests/qa.cjs
```

fixtureSHA256 对紧凑 JSON 输入数组的 UTF-8 字节计算，固定为 `90f40d3bd64bbe8f1c83a92755d1de8f2647ebc50c02b94c76ec06dc413c8716`。sha256 对省略自身的紧凑对象计算，保留原键序。Python 独立生成固定样例并核算全字段（包括逐行秩、收益、换手、免责声明及标签），Node 按参数完整重放；两者均拒绝哈希重算的非法变更。请保留原键序。摘要不提供身份认证，整份重做的另一组合法参数无法仅凭摘要区分。

## English quick start

Open **Quant_Tutorial.html**, choose **EN → Lab** or append `#lab`. Use arrows or drag. Reset restores all controls. Seed 20261230 produces six synthetic observations per day. No feeds, trades, investment advice or engine runs.

1. Compare D1 with a 60 bp shock and zero. IC uses raw Pearson correlation and RankIC uses average ranks within the day. S = F + wZ uses only today's features. Highest score wins, ties use ascending ID. Returns arrive the next day.
2. Training D2–7 selects the smallest maximizing weight. D8–13 validates without tuning. D14–19 tests the frozen rule. The synthetic Z effect reverses. Trying weights after seeing holdout is exploration.
3. On the holdout, compare daily and two-day reviews at 10 bp per side. Fixed-base daily returns add. Entry and exit each cost one side, switches two. One bp equals 0.01%. Net changes from −26 to +11 bp because both holdings and costs change.

Export JSON and use the commands above for independent Python arithmetic and full Node replay. Hashes detect changes against a trusted reference and do not authenticate authorship.

## 第四实验：专家约束 / Expert capacity

实验室第四页（Expert capacity）使用完全虚构的四个资产，始终等权25%，初始全现金。横轴是 10^5–10^8 合成资金；ADV参与率 0.1%–5%，风险总仓位和流动性总换动预算可分别关闭或选择未知。未知容量保留现金（null，不是实际容量0），明确停牌才是零代理；已知资产按 min(OFF, ADV×参与率) 裁剪。全局约束取启用预算的较小值，按原OFF总额缩放各已知上限。未分配金额不再配，关闭专家仅教学反事实。全局证据未知则拒答，不给完整ON计划。图示不是收益曲线；本课不测试真正交易、费用或收益，也没有真实市场输入。所有金额以整数分计算。

The fourth lab uses four fictitious equal-weight assets, starting entirely from cash. Change capital from 10^5 to 10^8, participation from 0.1% to 5%, and toggle the three experts independently. Unknown capacity reserves cash (null is not a true zero); confirmed halts have zero assumed capacity. Known assets clip against ADV×participation. Apply the smaller enabled risk gross cap and from-cash turnover budget against the original OFF denominator. Cash is never redistributed. Missing global constraints abstain from a complete ON intent. This is not a return curve, investment advice or execution validation.

Default 1,000,000 currency units: OFF 1,000,000, ON 252,500, cash 747,500 (245,000 known-capacity clip + 250,000 unknown reserve + 252,500 global clip). The downloadable `qt-expert-capacity/1` is an independent synthetic teaching record; it contains no upstream execution, cost or return claims. Recompute locally (not authentication):

```sh
node --test ui/tests/expert.cjs
python -B ui/tests/expert_replay.py QT-expert.json
node ui/tests/expert_browser.cjs
```

Seven golden fixtures were checked against Quant_Platform expert-constraints commit 42fa9fd54f1530badfff6cb0081daf8389e574be, using its E22 sandbox as an independent Python reference (disabled capacity is modeled as the explicit non-binding teaching cap). All fixture assets are synthetic.
