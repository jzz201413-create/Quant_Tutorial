'use strict';
// Fixed teaching fixture. Amounts are integer cents; no market or order access.
globalThis.QTExpert=(()=>{
 const assets=Object.freeze([['SYN_MICRO_A',500000],['SYN_MICRO_B',2000000],['SYN_LIQ_A',50000000],['SYN_LIQ_B',100000000]].map(Object.freeze));
 const defaults=Object.freeze({scale:6,participation:100,risk:75,liquidity:50,capacity:true,riskOn:true,liquidityOn:true,microA:'KNOWN',microB:'UNKNOWN'});
 const keys=Object.keys(defaults).sort();
 const fail=()=>{throw new TypeError('Invalid synthetic parameters')};
 const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 function validate(p){
  if(!p||Object.getPrototypeOf(p)!==Object.prototype||Object.keys(p).sort().join('|')!==keys.join('|'))fail();
  if(!int(p.scale,5,8)||!int(p.participation,10,500)||!(p.risk===null||int(p.risk,0,100))||!(p.liquidity===null||int(p.liquidity,0,100)))fail();
  for(const k of ['capacity','riskOn','liquidityOn'])if(typeof p[k]!=='boolean')fail();
  for(const k of ['microA','microB'])if(!['KNOWN','UNKNOWN','HALT'].includes(p[k]))fail();
 }
 function run(p={...defaults}){
  validate(p);
  const nav=10**p.scale*100, off=nav/4;
  const risk=p.riskOn?p.risk:100,liq=p.liquidityOn?p.liquidity:100;
  const limit=risk===null||liq===null?null:Math.min(risk,liq);
  const totals={OFF:nav,knownClip:0,halt:0,unknown:0,global:0,allocated:0,cash:0};
  const rows=assets.map(([id,adv],i)=>{
   const status=p.capacity?([p.microA,p.microB][i]||'KNOWN'):'BYPASS';
   const cap=status==='UNKNOWN'||status==='BYPASS'?null:status==='HALT'?0:adv*p.participation/100;
   // ADV is currency units, participation in bp; result is cents.
   const ceiling=status==='UNKNOWN'?null:status==='BYPASS'?off:Math.min(off,cap);
   const amount=limit===null?null:ceiling===null?0:Math.floor(ceiling*limit/100);
   if(status==='UNKNOWN')totals.unknown+=off;
   else if(status==='HALT')totals.halt+=off;
   else totals.knownClip+=off-ceiling;
   if(amount!==null){totals.global+=(ceiling||0)-amount;totals.allocated+=amount;}
   return {id,syntheticADV:adv,status,cap,off,ceiling,amount};
  });
  if(limit===null){totals.global=null;totals.allocated=null;totals.cash=null}
  else totals.cash=nav-totals.allocated;
  const status=limit===null?'ABSTAIN_PARTIAL':rows.some(r=>r.status==='UNKNOWN')?'PROPOSED_ONLY_PARTIAL_CAPACITY':'PROPOSED_ONLY';
  return {scope:'BROWSER_SYNTHETIC_ONLY',executionAllowed:false,ordersAllowed:false,returns:'NOT_TESTED',status,nav,risk,liq,rows,totals};
 }
 function curve(p){validate(p);return [5,6,7,8].map(scale=>{const r=run({...p,scale});return {scale,allocated:r.totals.allocated===null?null:r.totals.allocated/r.nav}})}
 // Replay verifies every recomputed field, never trusts an uploaded digest or input.
 const canonical=v=>Array.isArray(v)?"["+v.map(canonical).join(",")+"]":v&&typeof v==="object"?"{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}":JSON.stringify(v);
 function record(p){return {schema:'qt-expert-capacity/1',parameters:{...p},result:run(p)}}
 function verify(r){try{return !!r&&Object.keys(r).sort().join('|')==='parameters|result|schema'&&r.schema==='qt-expert-capacity/1'&&canonical(r.result)===canonical(run(r.parameters));}catch{return false}}
 return Object.freeze({assets,defaults,run,curve,record,verify});
})();
