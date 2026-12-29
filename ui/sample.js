// All amounts in this fixture use integer fen. No market or engine data.
(() => {
  const anchors = [[0,0],[2,80],[5,185],[7,204],[9,160],[10,190],[10.5,102],
    [14,245],[17,310],[18.5,269],[22,395],[25,420],[28,489],[31,226],
    [34,380],[36,464],[37.5,454],[39.5,556],[40.25,515],[43,650],
    [46,710],[48,605],[50.25,543],[52,597],[55,440],[56.5,498],[57.5,463],[59,515],[60,500]];
  function series() {
    let seed = 1230, j = 1;
    return Array.from({length:241}, (_,i) => {
      const x = i/4;
      if (x > anchors[j][0]) j++;
      const [a,b] = anchors[j-1], [c,d] = anchors[j];
      seed = seed*16807 % 2147483647;
      const noise = (x===a || x===c) ? 0 : Math.round((seed/2147483647 - .5)*54);
      return Math.max(0, Math.round(b + (d-b)*(x-a)/(c-a)) + noise);
    });
  }
  const sample = Object.freeze({
    id:'QT-FIXED-01', type:'SYNTHETIC_ONLY', baseFen:1000000,
    pathFen:Object.freeze(series()), amountPercentile:75, impactPercentile:97, high:90
  });
  const expected = '2a493beae4a31a98a0d9d16d3b30300f83ff25eb44bb7a51b515757934b93810';
  const fee = bp => Math.round(sample.baseFen * bp / 10000);
  const gap = bp => sample.pathFen.at(-1) - fee(bp);
  // The isolated classroom ruler only. No market-state inference.
  const band = low => sample.amountPercentile <= low ? 'LOW' : 'MID';
  function serialize(changed=false) {
    const pathFen = [...sample.pathFen];
    if (changed) pathFen[240]++;
    return JSON.stringify({...sample,pathFen});
  }
  async function verify(changed) {
    const bytes = new TextEncoder().encode(serialize(changed));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,'0')).join('');
    return {hex,match:hex===expected};
  }
  globalThis.QT = Object.freeze({sample,expected,fee,gap,band,serialize,verify});
})();
