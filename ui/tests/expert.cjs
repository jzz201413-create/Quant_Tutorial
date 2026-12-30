const test=require('node:test'),assert=require('node:assert/strict');
require('../expert.js');
const {defaults,run,curve,record,verify}=QTExpert;
test('cash conservation, unknown null, halt zero and no redistribution',()=>{
 for(let scale=5;scale<=8;scale++) for(const microA of ['KNOWN','UNKNOWN','HALT']) for(const microB of ['KNOWN','UNKNOWN','HALT']){
  const r=run({...defaults,scale,microA,microB});
  const v=r.totals;
  assert.equal(v.allocated+v.cash,r.nav);
  assert.equal(v.knownClip+v.halt+v.unknown+v.global,v.cash);
  assert.equal(r.executionAllowed,false);
  for(const a of r.rows){assert.ok(a.amount<=a.off);if(a.status==='UNKNOWN'){assert.equal(a.cap,null);assert.equal(a.amount,0)}if(a.status==='HALT')assert.equal(a.cap,0);}
 }
});
test('global budgets use OFF denominator; monotone constraints and scale',()=>{
 const full=run({...defaults,capacity:false,riskOn:false,liquidityOn:false});
 assert.equal(full.totals.allocated,full.nav);
 const p={...defaults,microB:'KNOWN'};
 assert.ok(run({...p,risk:25}).totals.allocated<=run({...p,risk:75}).totals.allocated);
 assert.ok(run({...p,participation:10}).totals.allocated<=run({...p,participation:500}).totals.allocated);
 const c=curve(p);for(let i=1;i<c.length;i++)assert.ok(c[i].allocated<=c[i-1].allocated);
 assert.equal(run({...p,liquidity:null}).totals.allocated,null);
 assert.equal(run({...p,liquidity:null,liquidityOn:false}).status,'PROPOSED_ONLY');
});
test('malformed and malicious replay fail closed',()=>{
 const r=record(defaults);assert.ok(verify(r));
 for(const alteration of [
  x=>x.result.executionAllowed=true,x=>x.result.rows[1].cap=0,x=>x.result.totals.cash--,
  x=>x.parameters.scale=Infinity,x=>x.parameters.scale='6',x=>x.parameters.mode='REAL',
  x=>x.parameters.microA='../../secret',x=>x.parameters.risk=-1,x=>x.parameters.capacity=1,
  x=>x.parameters.orders=[],x=>x.result.returns='POSITIVE',x=>x.schema='qt-panel/1']){
  const x=structuredClone(r);alteration(x);assert.equal(verify(x),false);
 }
});
test('Python/core verified golden fixtures replay',()=>{
 for(const r of require('./expert_golden.json'))assert.ok(verify(r));
});
