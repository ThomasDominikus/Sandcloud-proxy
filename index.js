const https = require('https');
const http = require('http');

const SENDCLOUD_KEY    = 'd1fb4426-09ac-4d89-94ae-f6d784a93341';
const SENDCLOUD_SECRET = 'aeedacb4ced941a0a865ac2a7b8de8cf';
const AUTH_HEADER      = 'Basic ' + Buffer.from(SENDCLOUD_KEY + ':' + SENDCLOUD_SECRET).toString('base64');
const PORT             = process.env.PORT || 3000;

const server = http.createServer((req, res) => {

  // CORS headers zodat het dashboard de proxy mag aanroepen
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end(JSON.stringify({ error: 'Alleen GET verzoeken zijn toegestaan' }));
    return;
  }

  // Alleen /parcels en /user toestaan
  const urlPath = req.url.split('?')[0];
  const allowed = urlPath === '/parcels' || urlPath === '/user' || urlPath.startsWith('/parcels/');
  if (!allowed) {
    res.writeHead(403);
    res.end(JSON.stringify({ error: 'Endpoint niet toegestaan' }));
    return;
  }

  const apiUrl = 'https://panel.sendcloud.sc/api/v2' + req.url;
  const options = {
    headers: {
      'Authorization': AUTH_HEADER,
      'Content-Type': 'application/json',
      'User-Agent': 'SendcloudDashboard/1.0'
    }
  };

  https.get(apiUrl, options, (apiRes) => {
    let data = '';
    apiRes.on('data', chunk => data += chunk);
    apiRes.on('end', () => {
      res.writeHead(apiRes.statusCode);
      res.end(data);
    });
  }).on('error', (err) => {
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Proxy fout: ' + err.message }));
  });

});

server.listen(PORT, () => {
  console.log('Sendcloud proxy draait op poort ' + PORT);
});
