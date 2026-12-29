const test=require('node:test'),assert=require('node:assert/strict');
require('../panel.js');
const {defaults,fixture,run,score,corr,ranks,record,verify}=QTPanel;
const withParams=p=>run({...defaults,...p});
test('D1 shock reverses Pearson but not Spearman; midranks on both axes',()=>{
  const {ic,rankIC,rows}=run().cross;
  assert.equal(ic,-0.58461282);assert.equal(rankIC,0.11764706);
  assert.deepEqual(rows.map(r=>r.rank),[6,5,3.5,3.5,2,1]);
  assert.deepEqual(rows.map(r=>r.outRank),[5,4,2.5,2.5,1,6]);
  assert.deepEqual(ranks([2,2,2]),[2,2,2]);
  const clean=withParams({shock:0}).cross;
  assert.equal(clean.ic,1);assert.equal(clean.rankIC,1);
  assert.deepEqual(rows.map(r=>r.id),clean.rows.map(r=>r.id));
});
test('frozen candidate selected on training only; label order never changes joins',()=>{
  const r=run(),d=fixture();
  assert.deepEqual(r.trials,[-13,51,99,99,99]);assert.equal(r.winner,2);
  assert.deepEqual(r.frozen,[99,-15,-120]);assert.deepEqual(r.baseline,[-13,42,94]);
  d.forEach(x=>x.labels.reverse());assert.deepEqual(run(defaults,d),r);
  for(const day of d.slice(7))for(const y of day.labels)y.bp=0;
  const changed=run(defaults,d);
  assert.equal(changed.winner,r.winner);assert.deepEqual(changed.frozen,[99,0,0]);
  assert.deepEqual(changed.fees.path.map(x=>x.id),r.fees.path.map(x=>x.id));
  assert.equal(run({...defaults,day:8},d).cross.ic,null);
  const snap=fixture()[0].features.map(x=>({...x,f:0,get bp(){throw Error('future')}}));
  assert.equal(score(snap,0)[0].id,'A');
});
test('entry, switches, exit, no trade, interval effect and zero cost',()=>{
  const f=run().fees;
  assert.deepEqual(f.path.map(r=>r.legs),[1,2,2,2,2,3]);
  assert.deepEqual([f.gross,f.cost,f.net],[94,120,-26]);
  assert.equal(withParams({fee:0}).fees.net,94);
  assert.equal(withParams({interval:2}).fees.net,11);
  assert.equal(withParams({interval:6}).fees.legs,2);
  for(let interval=1;interval<=6;interval++)for(let fee=0;fee<=20;fee++){
    const x=withParams({interval,fee}).fees;
    assert.equal(x.net,x.gross-fee*x.legs);
  }
});
test('bounds, malformed snapshots and horizons fail closed',()=>{
  for(const p of [{fee:-1},{fee:21},{fee:'3'},{day:0},{day:20},{interval:0},{interval:7},{weight:5},{weight:1.2},{shock:NaN},{shock:81},{extra:1}])
    assert.throws(()=>withParams(p));
  assert.throws(()=>run(defaults,[]));assert.throws(()=>score([],0));
  assert.throws(()=>corr([],[]));assert.throws(()=>corr([Infinity],[1]));
  assert.equal(corr([1,1],[1,2]),null);
  for(const change of [d=>d.end++,d=>d.day++,d=>d.labels.pop(),d=>d.features[0].id=d.features[1].id]){
    const data=fixture();change(data[5]);assert.throws(()=>run(defaults,data));
  }
  for(let day=1;day<=19;day++)for(let weight=0;weight<=4;weight++){
    const x=withParams({day,weight,shock:80}).cross;
    assert.ok(Number.isFinite(x.ic)&&Number.isFinite(x.rankIC));
  }
});
test('pinned fixture and full replay reject modified fields and recomputed digest',async()=>{
  const r=await record(defaults);
  assert.equal(r.fixtureSHA256,'90f40d3bd64bbe8f1c83a92755d1de8f2647ebc50c02b94c76ec06dc413c8716');
  assert.ok(await verify(r));
  for(const change of [o=>o.inputs[0].labels[0].bp++,o=>o.parameters.fee++,o=>o.results.fees.net++,o=>o.engineReplay=true,o=>o.fixtureSHA256='x']){
    const x=structuredClone(r);change(x);delete x.sha256;
    x.sha256=require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
    assert.equal(await verify(x),false);
  }
  r.sha256='bad';assert.equal(await verify(r),false);
});
