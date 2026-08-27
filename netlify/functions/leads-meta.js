const db = require('./lib/supabaseClient');

exports.handler = async () => {
  try {
    const data = await db.select('leads', {}, 'city,category');
    const cities = [...new Set(data.map((d) => d.city).filter(Boolean))];
    const categories = [...new Set(data.map((d) => d.category).filter(Boolean))];
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cities, categories }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
