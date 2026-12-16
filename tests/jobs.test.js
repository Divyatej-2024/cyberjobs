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
test('local quota and concurrency cap stop excess upstream calls and recover', async () => {
  process.env.ADZUNA_APP_ID='test-id'; process.env.ADZUNA_APP_KEY='test-key';
  let time=0, calls=0, release;
  const limited=handler.createHandler({now:()=>time,maxRequests:2,windowMs:60000,maxConcurrent:1});
  const oldFetch=global.fetch;
  try {
    global.fetch=async()=>{calls++; await new Promise(resolve=>{release=resolve}); return {ok:true,json:async()=>({results:[]})};};
    const first=response();
    const pending=limited({method:'GET'},first);
    const concurrent=response(); await limited({method:'GET'},concurrent);
    assert.equal(concurrent.code,429); assert.equal(calls,1);
    release(); await pending; assert.equal(first.code,200);
    global.fetch=async()=>{calls++;return {ok:true,json:async()=>({results:[]})};};
    const second=response();await limited({method:'GET'},second);assert.equal(second.code,200);
    const excess=response();await limited({method:'GET'},excess);assert.equal(excess.code,429);
    assert.equal(excess.headers['Retry-After'],'60');assert.equal(calls,2);
    time=60000;
    const recovered=response();await limited({method:'GET'},recovered);assert.equal(recovered.code,200);assert.equal(calls,3);
  } finally {global.fetch=oldFetch;delete process.env.ADZUNA_APP_ID;delete process.env.ADZUNA_APP_KEY;}
});
test('loopback server serves app and fails closed without provider credentials', async () => {
  const {createServer}=require('../server');
  const server=createServer();
  delete process.env.ADZUNA_APP_ID;delete process.env.ADZUNA_APP_KEY;
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  try {
    assert.equal((await fetch(base+'/')).status,200);
    assert.equal((await fetch(base+'/api/jobs?what=SOC')).status,503);
    assert.equal((await fetch(base+'/README.md')).status,404);
    assert.equal((await fetch(base+'/api/jobs?what=a&what=b')).status,400);
  } finally {await new Promise(resolve=>server.close(resolve));}
});
