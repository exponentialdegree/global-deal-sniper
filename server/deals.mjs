const platforms = {
  AliExpress: q => 'https://www.aliexpress.com/wholesale?SearchText=' + q,
  Temu: q => 'https://www.temu.com/search_result.html?search_key=' + q,
  Jumia: q => 'https://www.jumia.com.ng/catalog/?q=' + q,
  Konga: q => 'https://www.konga.com/search?search=' + q,
};
export function getSearchLinks(query, selection) {
  const q = query.trim();
  if (!q || q.length > 120) throw new Error('Enter a search of 1 to 120 characters.');
  const selected = selection === 'Compare All' ? Object.keys(platforms) : [selection];
  return selected.map(platform => {
    if (!Object.hasOwn(platforms, platform)) throw new Error('Choose a supported marketplace.');
    return { platform, url: platforms[platform](encodeURIComponent(q)) };
  });
}
export function parseEstimates(raw, links) {
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error('Unexpected response');
  const allowed = new Set(links.map(link => link.platform));
  const estimates = [];
  for (const item of data.slice(0, 12)) {
    if (!item || !allowed.has(item.platform) || !['NGN', 'USD'].includes(item.currency) ||
        !Number.isFinite(item.amount) || item.amount <= 0 || item.amount > 1e10 ||
        typeof item.model !== 'string' || !item.model.trim() || item.model.length > 120) continue;
    estimates.push({platform: item.platform, currency: item.currency, amount: item.amount, model: item.model.trim()});
  }
  return estimates;
}
