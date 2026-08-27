function checkAdminKey(event) {
  const key = event.headers['x-admin-key'] || event.headers['X-Admin-Key'];
  if (!process.env.ADMIN_API_KEY) {
    return { ok: false, response: { statusCode: 500, body: JSON.stringify({ error: 'ADMIN_API_KEY haijawekwa.' }) } };
  }
  if (key !== process.env.ADMIN_API_KEY) {
    return { ok: false, response: { statusCode: 401, body: JSON.stringify({ error: 'Ufunguo wa admin si sahihi.' }) } };
  }
  return { ok: true };
}

module.exports = { checkAdminKey };
