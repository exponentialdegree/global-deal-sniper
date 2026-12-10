import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import {getSearchLinks,parseEstimates} from './deals.mjs';
import {createDealApi} from './api.mjs';
test('keyless links are fixed-domain and encoded',() => {
 const links=getSearchLinks('USB & mic','Compare All');
 assert.equal(links.length,4);
 assert.equal(new URL(links[2].url).searchParams.get('q'),'USB & mic');
 assert.throws(()=>getSearchLinks('mic','toString'));
});
test('filters unsupported currencies and strips fake sourcing metadata',()=>{
 const links=getSearchLinks('mic','Jumia');
 assert.deepEqual(parseEstimates(JSON.stringify([
  {platform:'Jumia',model:'Mic',amount:5,currency:'NGN',rating:5,url:'https://invalid.test'},
  {platform:'Jumia',model:'Mic',amount:5,currency:'EUR'},
  {platform:'Temu',model:'Mic',amount:5,currency:'USD'}
 ]),links),[{platform:'Jumia',model:'Mic',amount:5,currency:'NGN'}]);
});
async function withServer(api,fn) {
 const s=createServer((req,res)=>api(req,res,()=>{res.statusCode=404;res.end()}));
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 try{ await fn('http://127.0.0.1:'+s.address().port+'/api/estimates'); }
 finally{await new Promise(r=>s.close(r));}
}
const post=(url,body,headers={})=>fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)});
const sample={query:'mic',platform:'Jumia',allowEstimate:true};
test('never calls provider without explicit opt-in or a key',async()=>{
 await withServer(createDealApi({fetcher:()=>assert.fail('provider contacted')}),async url=>{
  assert.equal((await post(url,{...sample,allowEstimate:false})).status,400);
  assert.equal((await post(url,sample)).status,503);
  assert.equal((await post(url,sample,{'sec-fetch-site':'cross-site'})).status,403);
 });
});
test('optional provider is mocked and receives key only server-side',async()=>{
 const fetcher=async(url, options)=>{
  assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com');
  assert.equal(options.headers['x-goog-api-key'],'mock-only');
  return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:'[{"model":"Mic","platform":"Jumia","currency":"NGN","amount":27}]'}]}}]})};
 };
 await withServer(createDealApi({key:'mock-only',fetcher}),async url=>{
  const ans=await post(url,sample); assert.equal(ans.status,200);
  const body=await ans.text();assert.match(body,/Mic/);assert.doesNotMatch(body,/mock-only/);
 });
});
