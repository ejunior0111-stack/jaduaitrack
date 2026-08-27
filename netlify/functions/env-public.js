exports.handler = async () => {
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jaduWebsiteUrl: process.env.JADU_WEBSITE_URL || 'https://jadutechnologyus.netlify.app/',
    }),
  };
};
