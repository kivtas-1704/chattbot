const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const inferenceBase = (process.env.FREELLMAPI_BASE_URL || 'http://127.0.0.1:3001/v1').replace(/\/+$/, '');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/api/chat') {
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 1_000_000) req.destroy(); });
    req.on('end', async () => {
      try {
        const { apiKey, messages, model } = JSON.parse(raw);
        if (typeof apiKey !== 'string' || !apiKey.trim()) return send(400, { error: 'Add your FreeLLMAPI unified key in Settings to get started.' });
        if (!Array.isArray(messages) || messages.length === 0) return send(400, { error: 'Add a message before sending.' });
        const upstream = await fetch(`${inferenceBase}/chat/completions`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey.trim()}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: typeof model === 'string' && model ? model : 'auto', messages: messages.slice(-30) })
        });
        const data = await upstream.json();
        if (!upstream.ok) return send(upstream.status, { error: data.error?.message || data.error || 'FreeLLMAPI could not complete that request.' });
        return send(200, { reply: data.choices?.[0]?.message?.content || '' });
      } catch (error) {
        return send(500, { error: error.message || 'Something went wrong while contacting the AI service.' });
      }
    });
    function send(status, data) { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); }
    return;
  }

  const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});

server.listen(process.env.PORT || 3000, '127.0.0.1', () => console.log(`Chatbot ready at http://localhost:${process.env.PORT || 3000}`));
