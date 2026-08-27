const db = require('./supabaseClient');
const { textSearch, toWhatsappNumber } = require('./placesService');

const MAX_PER_QUERY = 25;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runSearchForQuery({ city, keyword }) {
  const results = (await textSearch(keyword, city)).slice(0, MAX_PER_QUERY);
  const newLeads = [];

  for (const biz of results) {
    if (biz.website) continue; // tayari ana website - siyo lead yetu

    const existing = await db.select('leads', { place_id: `eq.${biz.osmId}` }, 'id');
    if (existing && existing.length) continue;

    const phone = biz.phone || null;
    const whatsappNumber = biz.whatsapp ? toWhatsappNumber(biz.whatsapp) : toWhatsappNumber(phone);

    const leadRow = {
      place_id: biz.osmId,
      name: biz.name,
      category: keyword,
      city,
      address: biz.address,
      phone,
      whatsapp_number: whatsappNumber,
      has_website: false,
      website: null,
      lat: biz.lat,
      lng: biz.lng,
      status: 'new',
      source_query: `${keyword} - ${city}`,
    };

    try {
      await db.insert('leads', leadRow);
      newLeads.push(leadRow.name);
    } catch (err) {
      if (!err.message.includes('duplicate')) console.error('[searchRunner] insert error:', err.message);
    }
  }

  return newLeads;
}

async function runFullSearch() {
  const queries = await db.select('search_queries', { active: 'eq.true' }, 'city,keyword');

  const summary = [];
  for (const q of queries || []) {
    try {
      const newLeads = await runSearchForQuery(q);
      summary.push({ ...q, newLeadsCount: newLeads.length, newLeads });
    } catch (err) {
      console.error(`[searchRunner] query error (${q.keyword}, ${q.city}):`, err.message);
      summary.push({ ...q, error: err.message });
    }
    await sleep(2000);
  }

  return summary;
}

module.exports = { runFullSearch };
