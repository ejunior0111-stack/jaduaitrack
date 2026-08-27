const { checkAdminKey } = require('./lib/adminAuth');
const { runFullSearch } = require('./lib/searchRunner');

// KUMBUKA: kwenye Netlify free/personal plan, function za kawaida (siyo
// scheduled/background) zina muda mfupi wa kujibu (~10s). Ukiwa na maneno
// mengi ya kutafutia (search_queries), hii function inaweza kukatika kabla
// haijamaliza yote. Njia ya kutegemewa zaidi ni kusubiri ratiba ya kila siku
// (scheduled-search), ambayo ina muda mrefu zaidi wa kufanya kazi.
// Hii endpoint ni nzuri kwa kujaribu na maneno 1-2 tu.
exports.handler = async (event) => {
  const auth = checkAdminKey(event);
  if (!auth.ok) return auth.response;

  try {
    const summary = await runFullSearch();
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true, summary }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
