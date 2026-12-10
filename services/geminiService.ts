export async function requestEstimates(query: string, platform: string) {
  const response = await fetch('/api/estimates', {
    method:'POST', headers:{'content-type':'application/json'},
    body:JSON.stringify({query,platform,allowEstimate:true})
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'AI estimates require the optional local server.');
  return body.estimates as Array<{model:string;platform:string;amount:number;currency:'USD'|'NGN'}>;
}
