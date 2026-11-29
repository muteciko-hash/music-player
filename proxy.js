export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const endpoint = req.query.endpoint;
  if (!endpoint || !endpoint.startsWith('/')) {
    return res.status(400).json({ error: 'Gecersiz TorBox endpoint parametresi' });
  }

  const targetUrl = `https://api.torbox.app/v1/api${endpoint}`;

  try {
    const headers = {};
    if (req.headers.authorization) {
      headers['Authorization'] = req.headers.authorization;
    }

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? req.body : undefined,
      redirect: 'follow'
    });

    const contentType = upstream.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    // Ses dosyasi akisi (MP3/FLAC stream) icin yonlendirme veya dogrudan aktarim
    res.setHeader('Content-Type', contentType || 'audio/mpeg');
    const buffer = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(buffer);
  } catch (err) {
    return res.status(502).json({ error: 'TorBox API baglanti hatasi', detail: err.message });
  }
}
