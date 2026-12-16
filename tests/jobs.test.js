const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/jobs');
function response() {
  return { code: 0, body: null, headers: {}, setHeader(k,v){this.headers[k]=v;}, status(n){this.code=n;return this;}, json(body){this.body=body;return this;} };
}
test('method validation, malformed input, and missing secrets', async () => {
  let res=response();await handler({method:'POST'},res);assert.equal(res.code,405);
  res=response();await handler({method:'GET',query:{what:['SOC']}},res);assert.equal(res.code,400);
  delete process.env.ADZUNA_APP_ID;delete process.env.ADZUNA_APP_KEY;
  res=response();await handler({method:'GET'},res);assert.equal(res.code,503);
});
test('provider output is narrowed and failure reported (mocked network)', async () => {
  process.env.ADZUNA_APP_ID='test-id';process.env.ADZUNA_APP_KEY='test-key';
  const previousFetch=global.fetch;
  try {
    global.fetch=async url=>{assert.equal(url.hostname,'api.adzuna.com');assert.equal(url.searchParams.get('what'),'SOC analyst');return {ok:true,json:async()=>({results:[{title:'Example',company:{display_name:'Company'},privateField:'not returned'}]})};};
    let res=response();await handler({method:'GET',query:{what:'SOC analyst'}},res);assert.equal(res.code,200);assert.equal(res.body.results[0].title,'Example');assert.ok(!('privateField' in res.body.results[0]));assert.equal(res.headers['Cache-Control'],'no-store');
    global.fetch=async()=>{throw new Error('offline');};
    res=response();await handler({method:'GET'},res);assert.equal(res.code,502);
  } finally {global.fetch=previousFetch;delete process.env.ADZUNA_APP_ID;delete process.env.ADZUNA_APP_KEY;}
});
