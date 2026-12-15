module.exports = async function handler(req, res) {
  const path = String((req.query && req.query.path) || '');
  const allowedPaths = [
    '/sapi/v1/pay/transactions',
    '/sapi/v1/capital/deposit/hisrec'
  ];

  if (!allowedPaths.includes(path)) {
    return res.status(400).json({ code: -1, msg: 'Invalid Binance API path' });
  }

  const apiKey = req.headers['x-mbx-apikey'] || '';
  if (!apiKey) {
    return res.status(400).json({ code: -1, msg: 'Missing X-MBX-APIKEY header' });
  }

  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(req.query || {})) {
    if (k !== 'path' && v !== undefined) {
      params.append(k, String(v));
    }
  }

  const targetUrl = `https://api.binance.com${path}?${params.toString()}`;

  try {
    const upstream = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'X-MBX-APIKEY': String(apiKey),
        'Accept': 'application/json'
      }
    });
    const text = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({ code: -1, msg: err && err.message ? err.message : 'Upstream fetch failed' });
  }
};
