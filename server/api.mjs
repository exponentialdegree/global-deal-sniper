import { getSearchLinks, parseEstimates } from './deals.mjs';
export function createDealApi({ key = undefined, model = 'gemini-2.5-flash', fetcher = fetch } = {}) {
  return async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/estimates') return next();
    const reply = (status, data) => {
      res.statusCode = status;
      res.setHeader('content-type', 'application/json');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify(data));
    };
    if (req.method !== 'POST') return reply(405, {error:'Use POST.'});
    if (req.headers['sec-fetch-site'] && !['same-origin','none'].includes(req.headers['sec-fetch-site'])) return reply(403,{error:'Request not allowed.'});
    if (!(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return reply(415,{error:'Use JSON.'});
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (Buffer.byteLength(body) > 4096) return reply(413,{error:'Request too large.'});
    }
    let inputs, links;
    try {
      inputs = JSON.parse(body);
      if (inputs?.allowEstimate !== true || typeof inputs.query !== 'string') throw Error();
      links = getSearchLinks(inputs.query, inputs.platform);
    } catch { return reply(400,{error:'Enter a valid search and explicitly request AI estimates.'}); }
    if (!key) return reply(503,{error:'AI estimates are not configured. The free marketplace links still work.'});
    if (!/^[A-Za-z0-9._-]+$/.test(model)) return reply(503,{error:'Invalid server model configuration.'});
    try {
      const result = await fetcher('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method:'POST', headers:{'content-type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(15000),
        body:JSON.stringify({contents:[{parts:[{text:'Return a JSON array only of rough, unverified examples for this input: '+
          JSON.stringify({query:inputs.query, platforms:links.map(x=>x.platform)})+
          '. Each item has platform, model, amount (number), currency (USD or NGN). No ratings, links, availability, claims of live search, reviews or savings.'}]}],generationConfig:{responseMimeType:'application/json'}})
      });
      if (!result.ok) return reply(502,{error:'AI estimates are unavailable. Check the marketplace links.'});
      const data = await result.json();
      return reply(200,{estimates:parseEstimates(data.candidates?.[0]?.content?.parts?.map(p=>p.text).join('') || '[]',links)});
    } catch { return reply(502,{error:'AI estimates are unavailable. Check the marketplace links.'}); }
  };
}
