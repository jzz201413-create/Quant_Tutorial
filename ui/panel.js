// Standalone classroom arithmetic. No engine, feeds or trading interfaces.
'use strict';
globalThis.QTPanel=(()=>{
  const seed=20261230, defaults={day:1,shock:60,weight:0,fee:10,interval:1};
  function limit(n,min,max){
    if(!Number.isInteger(n)||n<min||n>max)throw RangeError('Outside integer domain');
    return n;
  }
  function fixture(){
    let state=seed;
    const next=n=>((state=Math.imul(state,1664525)+1013904223>>>0)>>>8)%n;
    return Array.from({length:19},(_,i)=>{
      const ids=[...'ABCDEF'];
      for(let j=5;j;j--){
        const k=next(j+1);
        [ids[j],ids[k]]=[ids[k],ids[j]];
      }
      const features=[-2,-1,0,0,1,2].map((f,j)=>({id:ids[j],f,z:[1,2,-1,1,-2,-1][j]}));
      const labels=features.map(({id,f,z})=>({id,bp:i===0?3*f:
        4*f+[10,1,-8][Math.floor((i-1)/6)]*z+next(3)-1}));
      return {day:i+1,end:i+2,features,labels};
    });
  }
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const ranks=a=>a.map(v=>a.filter(x=>x<v).length+(1+a.filter(x=>x===v).length)/2);
  function corr(a,b){
    if(!a.length||a.length!==b.length||![...a,...b].every(Number.isFinite))throw RangeError('Invalid pairs');
    const center=x=>{const m=mean(x);return x.map(v=>v-m)};
    const x=center(a),y=center(b),dot=(u,v)=>u.reduce((s,n,i)=>s+n*v[i],0);
    const denom=Math.sqrt(dot(x,x)*dot(y,y));
    return denom?Number((dot(x,y)/denom).toFixed(8)):null;
  }
  // Only the current snapshot enters scoring. Highest score first, ID breaks selection ties.
  function score(features,w){
    limit(w,0,4);
    if(!features.length)throw RangeError('Empty snapshot');
    return features.map(({id,f,z})=>({id,f,z,s:limit(f,-2,2)+w*limit(z,-2,2)}))
      .sort((a,b)=>b.s-a.s||(a.id<b.id?-1:1));
  }
  function settle(day,id){
    if(day.end!==day.day+1)throw RangeError('Label horizon');
    return limit(day.labels.find(x=>x.id===id)?.bp,-100,100);
  }
  function cross(d,w,shock){
    const rows=score(d.features,w);
    const x=rows.map(r=>r.s),y=rows.map(r=>settle(d,r.id)+(d.day===1&&r.f===-2?shock:0));
    const rx=ranks(x),ry=ranks(y);
    return {ic:corr(x,y),rankIC:corr(rx,ry),rows:rows.map((r,i)=>({...r,rank:rx[i],bp:y[i],outRank:ry[i]}))};
  }
  function segment(days,w,interval=1){
    if(days.length!==6)throw RangeError('Split length');
    let held=null;
    const path=days.map((d,i)=>{
      const id=i%interval===0?score(d.features,w)[0].id:held;
      const legs=(held===null?1:id===held?0:2)+(i===5?1:0);
      held=id;
      return {day:d.day,id,legs,bp:settle(d,id)};
    });
    return {w,path,gross:path.reduce((s,r)=>s+r.bp,0),legs:path.reduce((s,r)=>s+r.legs,0)};
  }
  function run(p=defaults,data=fixture()){
    if(Object.keys(p).sort().join()!==Object.keys(defaults).sort().join())throw TypeError('Parameters');
    const {day,shock,weight,fee,interval}=p;
    limit(day,1,19);limit(shock,0,80);limit(weight,0,4);limit(fee,0,20);limit(interval,1,6);
    if(data.length!==19||data.some((d,i)=>d.day!==i+1||d.end!==i+2||
      [d.features,d.labels].some(a=>a.map(r=>r.id).sort().join(',')!=='A,B,C,D,E,F')))
      throw RangeError('Unaligned panel');
    for(const d of data){
      for(const {f,z} of d.features){limit(f,-2,2);limit(z,-2,2)}
      for(const {bp} of d.labels)limit(bp,-100,100);
    }
    const train=data.slice(1,7),valid=data.slice(7,13),test=data.slice(13);
    const trials=[0,1,2,3,4].map(w=>segment(train,w).gross);
    const winner=trials.indexOf(Math.max(...trials));
    const compare=w=>[train,valid,test].map(days=>segment(days,w).gross);
    const base=segment(test,0,interval),cost=fee*base.legs;
    return {cross:cross(data[day-1],weight,shock),trials,winner,frozen:compare(winner),
      baseline:compare(0),manual:compare(weight),fees:{...base,cost,net:base.gross-cost}};
  }
  async function hash(value){
    const bytes=new TextEncoder().encode(JSON.stringify(value));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function record(params){
    const inputs=fixture(),parameters={...params},results=run(parameters,inputs);
    const body={schema:'qt-panel/1',source:'BROWSER_SYNTHETIC_ONLY',engineReplay:null,
      executionAllowed:false,notInvestmentAdvice:true,seed,units:'returns and fee per side in bp; interval in days; shock in bp on D1 only',
      splits:[[2,7],[8,13],[14,19]],inputs,fixtureSHA256:await hash(inputs),parameters,results};
    if(body.fixtureSHA256!=='90f40d3bd64bbe8f1c83a92755d1de8f2647ebc50c02b94c76ec06dc413c8716')
      throw Error('Unexpected classroom fixture');
    return {...body,sha256:await hash(body)};
  }
  async function verify(obj){
    try{return JSON.stringify(obj)===JSON.stringify(await record(obj.parameters))}catch{return false}
  }
  return Object.freeze({defaults:Object.freeze(defaults),fixture,corr,ranks,score,run,record,verify});
})();
