import React, {useState} from 'react';
import {DealGrid} from './components/DealGrid';
import {requestEstimates} from './services/geminiService';
import {getSearchLinks} from './server/deals.mjs';
import './app.css';
type Estimate = Awaited<ReturnType<typeof requestEstimates>>[number];
export default function App() {
  const [query,setQuery] = useState('');
  const [platform,setPlatform] = useState('Compare All');
  const [search,setSearch] = useState<{query:string;platform:string;links:Array<{platform:string;url:string}>}>();
  const [estimates,setEstimates] = useState<Estimate[]>([]);
  const [pending,setPending] = useState(false);
  const [notice,setNotice] = useState('');
  async function estimate() {
    if (!search || pending) return;
    setPending(true); setEstimates([]); setNotice('');
    try {
      const values = await requestEstimates(search.query,search.platform);
      setEstimates(values);
      if (!values.length) setNotice('No valid estimates returned.');
    } catch(error) { setNotice(error instanceof Error ? error.message : 'Estimates unavailable.'); }
    finally { setPending(false); }
  }
  return <main>
    <header><p>NTK SHOPPING TOOLS</p><h1>Global Deal Sniper</h1><p>Build marketplace searches without an account or API key. Check prices and availability on the seller’s site.</p></header>
    <form onSubmit={e=>{e.preventDefault();setEstimates([]);setNotice('');try{setSearch({query,platform,links:getSearchLinks(query,platform)});}catch{setSearch(undefined);setNotice('Enter a product name.');}}}>
      <label>Product <input value={query} onChange={e=>setQuery(e.target.value)} maxLength={120} required placeholder="e.g. USB microphone" /></label>
      <label>Marketplace <select value={platform} onChange={e=>setPlatform(e.target.value)}>{['Compare All','AliExpress','Temu','Jumia','Konga'].map(label=><option key={label}>{label}</option>)}</select></label>
      <button disabled={pending}>Build search links</button>
    </form>
    {search && <section><h2>Marketplace search links</h2><DealGrid links={search.links}/>
      <h2>Optional AI estimates</h2><p>These are not live listings or verified prices. Requesting estimates can use your provider quota or incur provider charges. No request is made until you click.</p>
      <button disabled={pending} onClick={estimate}>{pending?'Requesting…':'Request AI estimates'}</button>
      {['NGN','USD'].map(currency=>{const group=estimates.filter(e=>e.currency===currency);return group.length>0&&<div key={currency}><h3>{currency} · unverified, not ranked</h3><ul>{group.map((e,i)=><li key={i}>{e.model} · {e.platform} · {new Intl.NumberFormat('en-NG',{style:'currency',currency:e.currency}).format(e.amount)}</li>)}</ul></div>;})}</section>}
    {notice && <p role="status">{notice}</p>}
  </main>;
}
