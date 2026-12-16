// Loopback-only local development server. No arbitrary file paths are served.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const jobs = require('./api/jobs');
const files = { '/': ['index.html','text/html; charset=utf-8'], '/index.html':['index.html','text/html; charset=utf-8'], '/styles.css':['styles.css','text/css; charset=utf-8'], '/script.js':['script.js','text/javascript; charset=utf-8'] };
function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url,'http://127.0.0.1');
      res.setHeader('X-Content-Type-Options','nosniff');
      if (url.pathname === '/api/jobs') {
        const what = url.searchParams.getAll('what');
        req.query = { what: what.length > 1 ? what : what[0] };
        res.status = code => {res.statusCode=code; return res;};
        res.json = body => {res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body));};
        await jobs(req,res); return;
      }
      const asset = files[url.pathname];
      if (req.method !== 'GET' || !Array.isArray(asset)) {res.statusCode=404;res.end('Not found');return;}
      res.setHeader('Content-Type',asset[1]);
      res.end(await fs.readFile(path.join(__dirname,asset[0])));
    } catch {res.statusCode=500;res.end('Request failed');}
  });
}
if (require.main === module) createServer().listen(Number(process.env.PORT || 3000),'127.0.0.1',()=>console.log('Local CyberJobs server ready'));
module.exports = {createServer};
