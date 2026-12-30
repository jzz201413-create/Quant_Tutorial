const test=require('node:test'),assert=require('node:assert/strict');
require('../sources.js');
const urls=new Set([
 'https://www.berkshirehathaway.com/letters/2008ltr.pdf',
 'https://www.georgesoros.com/2010/04/09/anatomy_of_a_crisis_-_the_living_history_of_the_last_30_years_economic_theo/',
 'https://www.oaktreecapital.com/insights/memo/the-calculus-of-value',
 'https://www.aqr.com/insights/perspectives/the-replication-crisis-that-wasnt',
 'https://www.aqr.com/insights/research/working-paper/trading-costs',
 'https://www.bridgewater.com/our-founder',
 'https://blog.janestreet.com/can-you-use-autoregressive-diffusion-to-generate-market-data/'
]);
test('all nine bilingual cards contain five teaching steps and only reviewed source links',()=>{
 const seen=new Set();
 for(let i=0;i<9;i++)for(let lang=0;lang<2;lang++){
  const card=QTSource.card(i,lang);
  assert.match(card,/<details class="source-card">/);
  assert.equal((card.match(/<li>/g)||[]).length,5);
  assert.match(card,lang?/Teaching analogy.*No strategy attribution, endorsement or prediction/:/教学类比.*非人物或机构的策略、背书或预测/);
  assert.doesNotMatch(card,/<(?:img|iframe|script|object)\b/i);
  for(const m of card.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer">/g)){
   assert.ok(urls.has(m[1]),m[1]);seen.add(m[1]);
  }
  assert.ok(card.includes('target="_blank" rel="noopener noreferrer"'));
 }
 assert.deepEqual(seen,urls);
});
