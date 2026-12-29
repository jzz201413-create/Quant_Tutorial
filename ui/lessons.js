// Each localized string is a [zh-CN, en] pair.
globalThis.lessons = [
  {
    name:['表面盈利','Gross gain'], short:['表面盈利','Gain'],
    title:['赚了 5 元，就算盈利吗？','Does a ¥5 gain mean a profit?'],
    lead:['拖动成本滑杆，看看这笔假想收益还剩多少。','Move the fee slider to see how much of the gain remains.'],
    question:['曲线最后停在 +5 元，能说明什么？','What does the +¥5 endpoint tell us?'],
    choices:[['假想毛收益为正','The hypothetical gross gain is positive'],
      ['已经扣除全部交易成本','All trading costs have been deducted'],
      ['下一次也能盈利','The next attempt will be profitable']],
    answer:0,
    why:['曲线记录的是扣费前的数字。要判断实际盈亏，还缺少成交价格、数量和完整的成本记录。','The curve is before fees. Actual profit requires execution prices, quantities and a complete cost record.'],
    conclusion:['只能观察到假想毛收益为正，真实盈亏未知。','Only the hypothetical gross gain is positive. Actual profit is unknown.']
  },
  {
    name:['交易成本','Trading costs'], short:['交易成本','Fees'],
    title:['多付 3 bp，结果会翻转吗？','What if fees rise by 3 bp?'],
    lead:['点击柱子比较费率。每 1 bp 是基数的 0.01%，在这里等于 1 元。','Select a bar. One basis point (bp) is 0.01% of the base, or ¥1 here.'],
    question:['基数 10,000 元、毛收益 5 元，扣一次 6 bp 费用后还剩多少？','On a ¥10,000 base with a ¥5 gain, what remains after one 6 bp fee?'],
    choices:[['+2 元','+¥2'],['−1 元','−¥1'],['0 元','¥0']], answer:1,
    why:['10,000 × 6 ÷ 10,000 = 6 元。5 − 6 = −1 元。只改一次费率，差额就可能变号。','10,000 × 6 ÷ 10,000 = ¥6. A ¥5 gain less ¥6 leaves −¥1. The fee alone can reverse the sign.'],
    conclusion:['单边 3 bp 时剩 2 元，6 bp 时差额为 −1 元。退出费用等仍未知。','One fee leaves ¥2 at 3 bp and −¥1 at 6 bp. Exit costs remain unknown.']
  },
  {
    name:['参数敏感性','Sensitivity'], short:['参数敏感性','Cutoff'],
    title:['同一个 0.75，为什么会变？','Same 0.75, different label?'],
    lead:['先猜一猜，再把低界从 0.70 调到 0.80。观察值和高界保持不变。','Predict the label, then move the low cutoff from 0.70 to 0.80. The observation and upper cutoff stay fixed.'],
    question:['低界升到 0.80 后，为什么 0.75 从 MID 变成 LOW？','Why does 0.75 switch from MID to LOW when the cutoff rises to 0.80?'],
    choices:[['样本成交额下降了','The observed amount fell'],['新阈值已经证明更有效','The new threshold proved more effective'],['只有分类边界移动了','Only the classification boundary changed']],answer:2,
    why:['分位描述相对位置。低界越高，越多观测被归入 LOW。要比较误报与漏报，还需独立标签和预先确定的标准。','A percentile describes rank. Raising the low cutoff includes more observations in LOW. Comparing false alarms and misses needs independent labels and predefined criteria.'],
    conclusion:['分位不变，边界改变分类。不能据此挑出最优规则。','A new cutoff changes the label, without demonstrating an optimal rule.']
  },
  {
    name:['样本外与反证','Unseen tests'],short:['样本外与反证','Test'],
    title:['这次测试还能算数吗？','Does this test still count?'],
    lead:['假设流动性压力预示更高的执行成本。切换情景，判断何时该停止。','Suppose liquidity stress precedes higher execution costs. Switch scenarios and decide when to stop.'],
    question:['看过最终测试结果后又改了阈值，接下来应该怎么做？','You adjusted the cutoff after seeing the final test. What now?'],
    choices:[['把旧测试归入开发集，冻结后另找独立样本','Use the old test for development, freeze again and find new data'],['反复试到同一测试通过','Repeat until this test passes'],['把缺失的成交记录按零处理','Treat missing executions as zero']],answer:0,
    why:['结果已经影响规则。重新冻结后，还须让训练标签的观察窗口在下一段开始前结束，避免未来信息泄漏。','The outcome influenced the rule. Freeze again and end each label window before the next split to avoid leakage.'],
    conclusion:['测试后调参会消耗独立性。缺少真实成本时，假设未检验。','Tuning after the test breaks independence. Without real costs the hypothesis remains untested.']
  },
  {
    name:['核验证据','Evidence'],short:['核验证据','Verify'],
    title:['重算一次，证据就多了吗？','Does a replay add evidence?'],
    lead:['核对固定样本的 SHA-256 摘要，再试着把副本的终点改动 0.01 元。','Check the fixed sample’s SHA-256, then change the endpoint of a copy by ¥0.01.'],
    question:['同一份合成样本两次算出的摘要一致，能支持哪条结论？','What follows if the digest matches twice for the same synthetic input?'],
    choices:[['已完成两次独立验证','There were two independent tests'],['本地样本内容与基准一致','The local sample matches the reference'],['已证实未来收益','Future gains are established']],answer:1,
    why:['摘要只帮助核对内容。样本仍然只有一份。还需要独立观测和可核对的执行数据才能评估研究假设。','The digest checks content. There is still one sample. Testing the hypothesis requires independent observations and execution records.'],
    conclusion:['本地核对不增加独立样本数。研究假设仍未检验。','Local checks add no independent sample. The hypothesis remains untested.']
  }
];
globalThis.scenarios = [
  {label:['事前冻结','Freeze first'],result:['可按计划测试','Ready to test'],step:2,
   note:['先定主要终点为相对基准的执行成本增量，预期大于零。隔开标签窗口，再解封测试。消息冲击也可能抬高成本。','Predefine a positive increase in execution costs over a baseline. Separate label windows before testing. News shocks could also raise costs.']},
  {label:['看完再调','Tune later'],result:['独立性失效','Test reused'],step:3,
   note:['测试结果参与了调参。把这段数据并入开发集，记录尝试，重新冻结后再找未用过的样本。','The test informed tuning. Record the attempt, keep these data for development and find a fresh sample after freezing again.']},
  {label:['没有增量','No increase'],result:['触发停止条件','Stop here'],step:3,
   note:['假设独立测试中，相同条件下的执行成本没有增加。这是预设方向的反例，应报告负面结果并停止。','Imagine comparable cases in an independent test with no increase in costs. This challenges the predicted direction. Report the negative result and stop.']},
  {label:['缺少成交','Missing fills'],result:['还无法判断','Unresolved'],step:3,
   note:['课堂正缺少真实成交和费用，无法计算主要终点。保留 UNKNOWN，不能把缺失当成零，也无法据此推翻假设。','The classroom lacks actual fills and fees. The endpoint stays UNKNOWN. Missing data cannot establish zero cost or refute the hypothesis.']}
];
