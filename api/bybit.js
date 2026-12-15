module.exports = async function handler(req, res) {
  const path = String((req.query && req.query.path) || '');
  const allowedPaths = [
    '/v5/asset/deposit/query-internal-record',
    '/v5/asset/deposit/query-record'
  ];

  if (!allowedPaths.includes(path)) {
    return res.status(400).json({ retCode: -1, retMsg: 'Invalid Bybit API path' });
  }

  const apiKey = req.headers['x-bapi-api-key'] || '';
  const timestamp = req.headers['x-bapi-timestamp'] || '';
  const recvWindow = req.headers['x-bapi-recv-window'] || '5000';
  const sign = req.headers['x-bapi-sign'] || '';

  if (!apiKey || !timestamp || !sign) {
    return res.status(400).json({ retCode: -1, retMsg: 'Missing Bybit auth headers' });
  }

  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(req.query || {})) {
    if (k !== 'path' && v !== undefined) {
      params.append(k, String(v));
    }
  }

  const qs = params.toString();
  const targetUrl = `https://api.bybit.com${path}${qs ? '?' + qs : ''}`;

  try {
    const upstream = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'X-BAPI-API-KEY': String(apiKey),
        'X-BAPI-TIMESTAMP': String(timestamp),
        'X-BAPI-RECV-WINDOW': String(recvWindow),
        'X-BAPI-SIGN': String(sign),
        'Accept': 'application/json'
      }
    });
    const text = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({ retCode: -1, retMsg: err && err.message ? err.message : 'Upstream fetch failed' });
  }
};
