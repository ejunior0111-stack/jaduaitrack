// Tunatumia Supabase REST API moja kwa moja kwa fetch (badala ya SDK), ili
// functions hizi zisihitaji node_modules yoyote - hii inafanya drag & drop
// deploy kwenye Netlify iwe rahisi na ya uhakika, bila hatari ya "missing
// dependency" wakati wa deploy.

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL au SUPABASE_SERVICE_KEY hazijawekwa kwenye Netlify Environment Variables.');
  }
  return { url: url.replace(/\/$/, ''), key };
}

function headers(extra = {}) {
  const { key } = config();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function handle(res) {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = data?.message || data?.error || `Supabase error (HTTP ${res.status})`;
    throw new Error(message);
  }
  return data;
}

/**
 * select('leads', { city: 'eq.Arusha' }, '*', { order: 'created_at.desc' })
 */
async function select(table, filters = {}, columns = '*', opts = {}) {
  const { url } = config();
  const params = new URLSearchParams({ select: columns });
  Object.entries(filters).forEach(([k, v]) => params.set(k, v));
  if (opts.order) params.set('order', opts.order);
  const res = await fetch(`${url}/rest/v1/${table}?${params.toString()}`, { headers: headers() });
  return handle(res);
}

async function insert(table, row) {
  const { url } = config();
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: 'POST',
    headers: headers({ Prefer: 'return=representation' }),
    body: JSON.stringify(row),
  });
  return handle(res);
}

async function update(table, filters, changes) {
  const { url } = config();
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => params.set(k, v));
  const res = await fetch(`${url}/rest/v1/${table}?${params.toString()}`, {
    method: 'PATCH',
    headers: headers({ Prefer: 'return=representation' }),
    body: JSON.stringify(changes),
  });
  return handle(res);
}

module.exports = { select, insert, update };
