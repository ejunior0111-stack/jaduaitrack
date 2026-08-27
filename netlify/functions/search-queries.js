const db = require('./lib/supabaseClient');
const { checkAdminKey } = require('./lib/adminAuth');

exports.handler = async (event) => {
  if (event.httpMethod === 'GET') {
    try {
      const data = await db.select('search_queries', {}, '*', { order: 'created_at.asc' });
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }

  if (event.httpMethod === 'POST') {
    const auth = checkAdminKey(event);
    if (!auth.ok) return auth.response;

    const { city, keyword } = JSON.parse(event.body || '{}');
    if (!city || !keyword) return { statusCode: 400, body: JSON.stringify({ error: 'city na keyword vinahitajika.' }) };

    try {
      const data = await db.insert('search_queries', { city, keyword });
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data[0]) };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }

  if (event.httpMethod === 'PATCH') {
    const auth = checkAdminKey(event);
    if (!auth.ok) return auth.response;

    const { id, active } = JSON.parse(event.body || '{}');
    if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id inahitajika.' }) };

    try {
      const data = await db.update('search_queries', { id: `eq.${id}` }, { active });
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data[0]) };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }

  return { statusCode: 405, body: 'Method not allowed' };
};
