'use strict';
(()=>{
  const root=$('#studio'), api=QTPanel, p={...api.defaults};
  let tab=0;
  const signed=n=>(n>0?'+':'')+n;
  const active=()=>location.hash==='#lab';
  const names=()=>[t('截面排序','Ranking'),t('样本外','Holdout'),t('换手成本','Turnover'),t('专家约束','Expert capacity')];
  const controls=()=>[
    ['day','weight','shock'],['weight'],['fee','interval']
  ][tab];
  const fields=()=>({
    day:[t('评分日','Score day'),1,19,'D'],
    weight:[t('模型权重 w','Weight w'),0,4,''],
    shock:[t('D1 最低 F 的标签冲击','D1 shock to lowest F'),0,80,' bp'],
    fee:[t('单边费用','Fee per side'),0,20,' bp'],
    interval:[t('调仓间隔','Review every'),1,6,t(' 天',' d')]
  });
  function route(){
    const open=active();
    document.body.classList.toggle('inLab',open);
    $('#switchLab').textContent=open?t('← 五节课','← Course'):t('实验室 ↗','Lab ↗');
    root.hidden=!open;
    if(!open){
      QTWelcome.end();
      document.title=L(lessons[page].name)+' · Quant_Tutorial';
      return;
    }
    document.title=t('合成金融实验室','Synthetic finance lab')+' · Quant_Tutorial';
    if(tab===3){QTExpertView.render(root,names(),i=>{tab=i;QTWelcome.end();route();root.querySelector('[aria-current]').focus()});
      root.insertAdjacentHTML('beforeend',QTSource.card(8,lang));return;}
    const titles=[t('一个极端值，能改变结论吗？','Can one outlier flip the sign?'),
      t('训练第一，换一段时间呢？','Does the training winner hold up?'),
      t('毛收益为正，扣费后呢？','What survives after fees?')];
    const leads=[t('把 D1 冲击从 60 拉到 0，比较原值和名次。再换一天，试试加入第二个特征。','Slide the D1 shock from 60 to 0. Compare values with ranks, then try another day and weight.'),
      t('试试 w = 2，再与 w = 0 比较。冻结的橙色规则只用训练期选出。','Try w = 2 and compare with w = 0. Only training data selects the frozen orange rule.'),
      t('把费用从 0 调到 10 bp，再把调仓间隔改成 2 天。观察换手和毛收益如何一起变化。','Raise fees from 0 to 10 bp, then review every two days. Check both turnover and gross return.')];
    root.innerHTML=`<nav aria-label="${document.title}">${names().map((n,i)=>`<button data-tab="${i}" ${tab===i?'aria-current="step"':''}><span>0${i+1}</span><strong>${n}</strong><small>${n}</small></button>`).join('<i></i>')}</nav>
      <div class="intro"><div><h1 tabindex="-1">${titles[tab]}</h1><p>${leads[tab]}</p></div>
      <button id="restore">↺ ${t('恢复示例','Reset example')}</button></div>
      <div class="lab"><div class="sheet">
        <div id="board"></div>
        <div class="knobs">${controls().map(k=>{
          const [label,min,max]=fields()[k];
          return `<label><span>${label} <output id="out-${k}"></output></span>
            <input id="${k}" type="range" aria-label="${label}" min="${min}" max="${max}" value="${p[k]}"></label>`;
        }).join('')}</div></div>
        <aside><div id="reading" aria-live="polite"></div>
          <button class="primary" id="downloadLab">${t('导出实验','Export lab')} ↓ JSON</button>
          <div id="checkLab" role="status"></div></aside></div>
      <div class="fine">${t('固定合成数据 · 种子 20261230 · 1 bp = 0.01% · 浏览器教学计算，无真实行情、交易或投资建议。','Synthetic seed 20261230 · 1 bp = 0.01% · Browser arithmetic only. No market data, trades or investment advice.')}</div>`;
    root.insertAdjacentHTML('beforeend',QTSource.card(5+tab,lang));
    QTWelcome.mount(root,step=>{tab=step===1?0:2;route();root.querySelector('#'+(step===1?'shock':'interval')).focus()});
    root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
      tab=Number(b.dataset.tab);QTWelcome.end();route();root.querySelector('[aria-current]').focus();
    });
    $('#restore').onclick=()=>{Object.assign(p,api.defaults);route();$('#restore').focus()};
    root.querySelectorAll('input').forEach(el=>el.oninput=()=>{p[el.id]=el.valueAsNumber;updateLab()});
    $('#downloadLab').onclick=download;
    updateLab();
  }
  async function download(){
    const status=$('#checkLab');
    try{
      const record=await api.record(p);
      if(!await api.verify(record))throw Error();
      const a=document.createElement('a');
      a.download='QT-panel.json';
      a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      status.textContent=t('已复算 · SHA-256 ','Replayed · SHA-256 ')+record.sha256.slice(0,12);
    }catch{status.textContent=t('无法验证，请检查浏览器 WebCrypto 支持。','Verification unavailable. Check WebCrypto support.')}
  }
  function bar(n,max,alt=false){
    return `<div class="axis"><i style="left:${50+Math.min(n,0)*50/max}%;width:${Math.abs(n)*50/max}%;background:${alt?'#167978':'var(--hot)'}"></i></div>`;
  }
  const lines=rows=>`<dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const row=(name,n,max,alt)=>`<div class="barrow"><span>${name}</span>${bar(n,max,alt)}<b>${signed(n)}</b></div>`;
  function rankView({cross:c}){
    const max=Math.max(...c.rows.map(r=>Math.abs(r.bp)),1);
    const fmt=n=>n===null?t('无方差','No variance'):n.toFixed(3);
    return [`<h2>D${p.day} → D${p.day+1}　${t('次日收益','Next return')} · bp</h2>
      <table><thead><tr><th>ID</th><th>F</th><th>Z</th><th>S</th><th>${t('分秩','Rank S')}</th><th>bp</th><th>${t('收益秩','Rank bp')}</th></tr></thead>
      <tbody>${c.rows.map(r=>`<tr><th>${r.id}</th><td>${r.f}</td><td>${r.z}</td><td><b>${r.s}</b></td><td>${r.rank}</td><td><div>${bar(r.bp,max,r.bp<0)}<b>${signed(r.bp)}</b></div></td><td>${r.outRank}</td></tr>`).join('')}</tbody></table>
      <p>${t('S = F + w × Z。w = 0 只看因子 F。F、Z 为当天已知的无量纲特征，收益在次日才揭晓。','S = F + w × Z. Set w = 0 for F alone. Both inputs are unitless and known today. Returns arrive tomorrow.')}</p>`,
      'RankIC',fmt(c.rankIC),[['IC',fmt(c.ic)],[t('最高分','Top score'),c.rows[0].id+' · '+c.rows[0].s]],
      c.ic*c.rankIC<0?t('两者符号相反。看表中最长的条形，极端幅度能拉动 IC，秩只记录相对位置。','Opposite signs. The longest bar pulls IC by magnitude. Ranks only capture order.'):
      t('观察两列秩。名次越一致，RankIC 越接近 +1；完全逆序为 −1。','Compare the rank columns. Identical order gives +1 and reverse order gives −1.'),
      t('同日六项。IC 是 S 与次日收益的 Pearson 相关；RankIC 是两列秩的 Pearson 相关。最小为 1，并列取平均秩。最高分并列选字母靠前者。','Six per day. IC is Pearson correlation of S and next return. RankIC uses their ranks. Lowest is 1, ties average. Top ties select alphabetically.')];
  }
  function splitView(r){
    const labels=[t('训练','Train'),t('验证','Validation'),t('样本外','Holdout')];
    return [`<h2>${t('六日毛收益合计','Six-day gross total')} · bp</h2>
      ${labels.map((s,i)=>`<div class="period"><b>${s} · D${2+6*i}–${7+6*i}</b>
        ${row(t('冻结','Frozen')+' '+r.winner,r.frozen[i],120,false)}
        ${row(t('手动','Manual')+' '+p.weight,r.manual[i],120,true)}</div>`).join('')}
      <p>${t('训练试算 · w 从 0 到 4，依次为','Training sweep · w = 0 through 4')} ${r.trials.map(signed).join(' / ')} bp</p>`,
      t('冻结规则 · 样本外','Frozen · holdout'),signed(r.frozen[2])+' bp',
      [[t('训练 → 样本外变化','Holdout − train'),signed(r.frozen[2]-r.frozen[0])+' bp'],[t('手动 · 样本外','Manual · holdout'),signed(r.manual[2])+' bp']],
      t('特征 Z 与标签的关系被刻意反转。训练领先无法保证未来领先。看过样本外再调权重，手动结果只能用于探索。','The Z effect deliberately reverses. A training win need not persist. Tuning after seeing holdout makes manual results exploratory.'),
      t('每天选 S = F + wZ 最高者，次日结算后再评分。仅按训练总和最大选 w，同分取小，验证只观察。固定本金逐日相加，未扣费。','Pick the highest S = F + wZ daily. Settle before rescoring. Maximize train total, ties favor smaller w. Validation only observes. Fixed base, additive, before costs.')];
  }
  function costView({fees:f}){
    const max=Math.max(f.gross,f.cost,1);
    return [`<h2>D14–19 · ${t('单因子基准','Factor only')} · bp</h2>
      <div class="bridge">${row(t('毛收益','Gross'),f.gross,max,true)}${row(t('扣费','Fees'),-f.cost,max,false)}${row(t('净收益','Net'),f.net,max,true)}</div>
      <table><thead><tr><th>${t('日期','Day')}</th>${f.path.map(x=>`<th>${x.day}</th>`).join('')}</tr></thead>
      <tbody>${[['id',t('持有','Held')],['bp','bp'],['legs',t('单边数','Sides')]].map(([k,s])=>`<tr><th>${s}</th>${f.path.map(x=>`<td>${x[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p>${t('每次调仓选当日 F 最大者，其间持有。首次买入和期末卖出各计一次，换标的计两次，保持不变计零。','Pick the highest F at each review and hold between reviews. Entry and final exit each count once. A switch counts twice, unchanged holdings zero.')}</p>`,
      t('扣费后合计','After fees'),signed(f.net)+' bp',
      [[t('累计成交额 / 本金','Volume / base'),f.legs+'×'],[t('费用','Cost'),f.legs+' × '+p.fee+' bp'],[t('盈亏平衡单边费率','Break-even per side'),(f.gross/f.legs).toFixed(2)+' bp']],
      `${f.gross} − ${f.cost} = ${f.net} bp. ${f.net<0?t('费用超过毛收益。','Fees exceed gross return.'):t('试着继续提高费率或调整间隔。','Change the rate or review interval.')}`,
      t('样本外固定本金，逐日相加。每个单边按一份本金收费。间隔改变持有路径，换手降低不保证净收益更高。未计税和滑点。','Fixed base, additive holdout returns. Each side costs one fee on that base. Review timing changes holdings too. Lower volume need not improve net. No taxes or slippage.')];
  }
  function updateLab(){
    for(const k of controls()){
      const el=$('#'+k),unit=fields()[k][3];
      el.style.setProperty('--p',100*(p[k]-el.min)/(el.max-el.min)+'%');
      $('#out-'+k).textContent=k==='day'?'D'+p[k]:p[k]+unit;
      if(k==='shock')el.disabled=p.day!==1;
    }
    const [chart,label,value,stats,tip,method]=[rankView,splitView,costView][tab](api.run(p));
    $('#board').innerHTML=chart;
    $('#reading').innerHTML=`<h2>${label}</h2><strong>${value}</strong>${lines(stats)}<p>${tip}</p><small>${method}</small>`;
    $('#checkLab').textContent='';
  }
  window.addEventListener('qt-walk',e=>{
    const step=e.detail;
    if(step===1)Object.assign(p,{day:1,shock:60,weight:0});
    else Object.assign(p,{fee:10,interval:1});
    tab=step===1?0:2;
    if(!active())location.hash='lab';
    else route();
    window.scrollTo(0,0);
  });
  $('#switchLab').onclick=()=>{location.hash=active()?'course':'lab'};
  window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
  $('#lang').addEventListener('click',route);
  route();
})();
