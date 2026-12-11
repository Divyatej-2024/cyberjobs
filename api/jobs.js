// Vercel-compatible server function. Configure rotated credentials in the host environment.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow','GET'); return res.status(405).json({error:'Method not allowed'}); }
  const what = req.query?.what ?? 'cyber security';
  if (typeof what !== 'string' || !what.trim() || what.length > 120) return res.status(400).json({error:'Invalid search'});
  const id = process.env.ADZUNA_APP_ID, key = process.env.ADZUNA_APP_KEY;
  if (!id || !key) return res.status(503).json({error:'Job service not configured'});
  const url = new URL('https://api.adzuna.com/v1/api/jobs/gb/search/1');
  url.search = new URLSearchParams({app_id:id,app_key:key,results_per_page:'10',what:what.trim(),'content-type':'application/json'}).toString();
  try {
    const response = await fetch(url,{signal:AbortSignal.timeout(8000),redirect:'error'});
    if (!response.ok) return res.status(502).json({error:'Job provider unavailable'});
    const data = await response.json();
    if (!Array.isArray(data.results)) return res.status(502).json({error:'Invalid provider response'});
    return res.status(200).json({results:data.results.slice(0,10).map(job=>({title:job.title,redirect_url:job.redirect_url,company:{display_name:job.company?.display_name},location:{display_name:job.location?.display_name},description:job.description}))});
  } catch { return res.status(502).json({error:'Job provider unavailable'}); }
};
