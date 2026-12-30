'use strict';
// Source associations are teaching analogies. No source is fetched by the page.
globalThis.QTSource=(()=>{
 const refs={
  buffett:['Warren Buffett / Berkshire Hathaway','2008 Shareholder Letter','2008','https://www.berkshirehathaway.com/letters/2008ltr.pdf'],
  soros:['George Soros','Anatomy of a Crisis – The Living History of the Last 30 Years: Economic Theory?','2010','https://www.georgesoros.com/2010/04/09/anatomy_of_a_crisis_-_the_living_history_of_the_last_30_years_economic_theo/'],
  marks:['Howard Marks / Oaktree','The Calculus of Value','','https://www.oaktreecapital.com/insights/memo/the-calculus-of-value'],
  aqr:['Cliff Asness / AQR','The Replication Crisis That Wasn’t','','https://www.aqr.com/insights/perspectives/the-replication-crisis-that-wasnt'],
  costs:['AQR research team','Trading Costs','','https://www.aqr.com/insights/research/working-paper/trading-costs'],
  dalio:['Ray Dalio / Bridgewater','Our Founder','','https://www.bridgewater.com/our-founder'],
  jane:['Jane Street research team','Can you use autoregressive diffusion to generate market data?','','https://blog.janestreet.com/can-you-use-autoregressive-diffusion-to-generate-market-data/']
 };
 // Each chain follows information, exposure, behavior or cash flow, price or execution, failure.
 const cards=[
  ['buffett',['价格与价值需要分别判断。','Price and value need separate judgments.'],[
   ['看到毛收益','Observe gross gain'],['本金承担价格变化','Capital exposed to price changes'],['一次费用减少差额','One fee reduces the gap'],['净差额随费率变化','Net gap changes with fees'],['缺退出成本，无法推断盈利','Exit costs missing, profit unknown']]],
  ['costs',['交易规模和执行会改变实际成本。','Scale and execution affect actual costs.'],[
   ['给定费率','Set a fee rate'],['固定本金暴露','Fixed capital exposure'],['每次成交产生费用','Each trade incurs a fee'],['扣费后差额变化','After-fee gap changes'],['滑点与税费未知','Slippage and taxes unknown']]],
  ['soros',['认知与价格可能形成反馈。','Perceptions and prices can feed back.'],[
   ['观察金额分位','Observe amount rank'],['分位描述参与程度','Rank describes participation'],['参与变化可能影响行为','Participation may affect behavior'],['价格冲击需另行观察','Price impact needs observation'],['改阈值不会改变成交','A cutoff cannot change trades']]],
  ['aqr',['独立样本有助于检验研究发现。','Independent samples help test findings.'],[
   ['列出研究假设','State the hypothesis'],['识别风险暴露','Identify risk exposure'],['冻结规则与失败门槛','Freeze rules and failure gates'],['在新样本检验结果','Test outcomes on new data'],['反复调参污染测试','Repeated tuning contaminates testing']]],
  ['jane',['合成数据的长期行为需要检查。','Long-run behavior of generated data needs checking.'],[
   ['固定生成规则','Fix the generation rule'],['限定合成样本暴露','Bound synthetic exposure'],['重复生成同一输入','Regenerate the same input'],['核对摘要与结果','Compare digests and results'],['摘要一致不证明真实性','Matching hashes do not prove realism']]],
  ['aqr',['因子关系需要跨样本检验。','Factor relationships need tests across samples.'],[
   ['观察 F 与次日标签','Observe F and next labels'],['极端值改变幅度','Outlier changes magnitude'],['排序只保留相对位置','Ranks retain relative order'],['IC 与 RankIC 可异号','IC and RankIC can differ in sign'],['移除冲击后重算','Remove the shock and recompute']]],
  ['aqr',['筛选后的结果需要独立检验。','Selection needs independent testing.'],[
   ['仅查看训练结果','Inspect training only'],['权重改变因子暴露','Weights change factor exposure'],['选出并冻结训练赢家','Select and freeze the winner'],['观察样本外毛收益','Observe holdout gross returns'],['看过后调参仅供探索','Post-holdout tuning is exploratory']]],
  ['costs',['执行成本与换手和规模有关。','Execution costs depend on turnover and scale.'],[
   ['设定调仓间隔','Set the review interval'],['持有不同资产路径','Hold a different asset path'],['买卖产生单边费用','Entry and exit incur fees'],['毛收益减费用得差额','Gross less fees gives the gap'],['少换手不保证更高净值','Lower turnover need not improve net']]],
  ['dalio',['风险平衡需要看整体暴露。','Risk balance requires viewing aggregate exposure.'],[
   ['读取容量与风险代理','Read capacity and risk proxies'],['从现金提出配置','Propose allocation from cash'],['约束裁剪并保留现金','Constraints clip and retain cash'],['仅显示配置意图','Show intent only'],['全局证据未知则 ABSTAIN','Unknown global evidence means ABSTAIN']]]
 ];
 function card(index,lang){
  const [ref,concept,chain]=cards[index], [author,title,year,url]=refs[ref];
  const tr=(zh,en)=>lang?en:zh;
  return '<details class="source-card"><summary><span class="source-mark" aria-hidden="true"><i></i><i></i><i></i></span><span><small>'+tr('原理与来源','Principle & source')+'</small><b>'+concept[lang]+'</b></span><span class="source-open" aria-hidden="true">＋</span></summary>'+
   '<div class="source-body"><p class="source-credit">'+author+' · '+(year||tr('年份未标明','Year unspecified'))+'</p>'+
   '<ol class="source-chain">'+chain.map((v,i)=>'<li><small>'+['01','02','03','04','05'][i]+' · '+[
    tr('信息','Information'),tr('经济暴露','Exposure'),tr('行为 / 现金流 / 风险','Behavior / cash flow / risk'),tr('价格 / 执行','Price / execution'),tr('失效条件','Failure condition')][i]+'</small><span>'+v[lang]+'</span></li>').join('')+'</ol>'+
   '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>'+
   (index===0?'<p class="source-credit">Howard Marks / Oaktree · <a href="'+refs.marks[3]+'" target="_blank" rel="noopener noreferrer">The Calculus of Value ↗</a></p>':'')+
   '<p class="source-note">'+tr('教学类比与原创意译。非人物或机构的策略、背书或预测。','Teaching analogy and original paraphrase. No strategy attribution, endorsement or prediction.')+'</p></div></details>';
 }
 return Object.freeze({card});
})();
