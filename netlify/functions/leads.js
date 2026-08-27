const db = require('./lib/supabaseClient');

exports.handler = async (event) => {
  if (event.httpMethod === 'GET') {
    const { city, category, status } = event.queryStringParameters || {};
    const filters = {};
    if (city) filters.city = `eq.${city}`;
    if (category) filters.category = `eq.${category}`;
    if (status) filters.status = `eq.${status}`;

    try {
      const data = await db.select('leads', filters, '*', { order: 'created_at.desc' });
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }

  if (event.httpMethod === 'PATCH') {
    const body = JSON.parse(event.body || '{}');
    const { id, status, notes } = body;
    if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'id inahitajika.' }) };

    const changes = { updated_at: new Date().toISOString() };
    if (status) changes.status = status;
    if (notes !== undefined) changes.notes = notes;

    try {
      const data = await db.update('leads', { id: `eq.${id}` }, changes);
      if (!data.length) return { statusCode: 404, body: JSON.stringify({ error: 'Lead haijapatikana.' }) };
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data[0]) };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }

  return { statusCode: 405, body: 'Method not allowed' };
};
