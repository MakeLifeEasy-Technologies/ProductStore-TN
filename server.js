const http = require('node:http');
const { timingSafeEqual } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
function loadEnv() {
  for (const filename of ['.env.local', '.env']) {
    const file = path.join(ROOT, filename);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}
loadEnv();
const PORT = Number(process.env.PORT || 3000);
const previewAuthEnabled = process.env.PREVIEW_AUTH_ENABLED === 'true';
const previewUsers = [
  {
    username:process.env.SUPERADMIN_USERNAME || process.env.PREVIEW_OWNER_USERNAME,
    password:process.env.SUPERADMIN_PASSWORD || process.env.PREVIEW_OWNER_PASSWORD,
  },
  {
    username:process.env.USER_EMAIL || process.env.PREVIEW_SELLER_USERNAME,
    password:process.env.USER_PASSWORD || process.env.PREVIEW_SELLER_PASSWORD,
  },
];
const previewAuthConfigured = previewUsers.every((user) => user.username && user.password);
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp' };

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function hasValidPreviewCredentials(req) {
  const match = req.headers.authorization?.match(/^Basic\s+(.+)$/i);
  if (!match) return false;
  let credentials;
  try { credentials = Buffer.from(match[1], 'base64').toString('utf8'); } catch { return false; }
  const separator = credentials.indexOf(':');
  if (separator < 0) return false;
  const username = credentials.slice(0, separator);
  const password = credentials.slice(separator + 1);
  return previewUsers.some((user) => safeEqual(username, user.username) && safeEqual(password, user.password));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'content-type':'application/json; charset=utf-8', 'cache-control':'no-store' });
    res.end('{"ok":true}');
    return;
  }
  if (previewAuthEnabled && !previewAuthConfigured) {
    res.writeHead(503, { 'content-type':'text/plain; charset=utf-8', 'cache-control':'no-store' });
    res.end('Preview access is not configured.');
    return;
  }
  if (previewAuthEnabled && !hasValidPreviewCredentials(req)) {
    res.writeHead(401, { 'www-authenticate':'Basic realm="MakeLifeEasy UI Preview", charset="UTF-8"', 'content-type':'text/plain; charset=utf-8', 'cache-control':'no-store' });
    res.end('Sign in to view this preview.');
    return;
  }
  if (url.pathname === '/runtime-config.js') {
    const apiBaseUrl = JSON.stringify(process.env.API_BASE_URL || '');
    res.writeHead(200, { 'content-type':'text/javascript; charset=utf-8', 'cache-control':'no-store' });
    res.end(`window.MLE_CONFIG = { API_BASE_URL: ${apiBaseUrl} };`);
    return;
  }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { res.writeHead(400); res.end('Bad request'); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(ROOT, `.${pathname}`);
  if (!file.startsWith(`${ROOT}${path.sep}`)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(file, (error, content) => {
    if (error) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'content-type':MIME[path.extname(file)] || 'application/octet-stream', 'cache-control':'no-cache' });
    res.end(content);
  });
});
server.listen(PORT, '0.0.0.0', () => console.log(`MakeLifeEasy Product Store running on port ${PORT}`));
