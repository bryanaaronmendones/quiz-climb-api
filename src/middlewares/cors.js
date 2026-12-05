// Allow only browser origins listed in CORS_ORIGINS. Requests without an Origin
// header (Postman, the Hub server, and command-line clients) work as usual.
function cors(allowedOrigins) {
  const allowed = new Set(allowedOrigins);
  return function handleCors(req, res, next) {
    const origin = req.get('Origin');
    res.vary('Origin');
    if (origin && allowed.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.set('Access-Control-Allow-Headers', 'Authorization,Content-Type,X-Hub-Key');
    }
    if (req.method === 'OPTIONS') return res.status(204).end();
    return next();
  };
}

module.exports = cors;
