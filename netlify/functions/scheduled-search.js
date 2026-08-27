const { runFullSearch } = require('./lib/searchRunner');

exports.handler = async () => {
  console.log('[scheduled-search] Kuanza utafutaji wa leads...');
  try {
    const summary = await runFullSearch();
    const total = summary.reduce((sum, s) => sum + (s.newLeadsCount || 0), 0);
    console.log(`[scheduled-search] Umekamilika. Lead mpya: ${total}`);
  } catch (err) {
    console.error('[scheduled-search] Hitilafu:', err.message);
  }
  return { statusCode: 200, body: 'ok' };
};
