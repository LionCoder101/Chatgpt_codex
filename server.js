const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const root = __dirname;
const dataDirectory = path.join(root, 'data');
const databasePath = path.join(dataDirectory, 'auth-db.json');
const port = Number(process.env.PORT || 3000);
const secureCookie = process.env.COOKIE_SECURE === 'true';
const sessionLifetimeMs = 1000 * 60 * 60 * 24 * 7;
let database;

function send(response, status, body, headers = {}) {
  response.writeHead(status, { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...headers });
  response.end(body);
}

function json(response, status, body, headers = {}) {
  send(response, status, JSON.stringify(body), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
}

function parseCookies(request) {
  return Object.fromEntries((request.headers.cookie || '').split(';').filter(Boolean).map((part) => {
    const index = part.indexOf('=');
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1))];
  }));
}

function sessionKey(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function passwordHash(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [salt, expectedHex] = stored.split(':');
  const actual = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(actual, Buffer.from(expectedHex, 'hex'));
}

async function persistDatabase() {
  await fs.mkdir(dataDirectory, { recursive: true });
  await fs.writeFile(databasePath, JSON.stringify(database, null, 2), { mode: 0o600 });
}

async function loadDatabase() {
  try {
    database = JSON.parse(await fs.readFile(databasePath, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'password';
    database = { users: [{ id: crypto.randomUUID(), username, passwordHash: await passwordHash(password), role: 'admin' }], sessions: {} };
    await persistDatabase();
    if (!process.env.ADMIN_PASSWORD) console.warn('Using development credentials admin/password. Set ADMIN_USERNAME and ADMIN_PASSWORD before the first production start.');
  }
  database.sessions ||= {};
}

function getSession(request) {
  const token = parseCookies(request).ai_path_session;
  if (!token) return null;
  const key = sessionKey(token);
  const session = database.sessions[key];
  if (!session || session.expiresAt < Date.now()) return null;
  return { key, session };
}

function sessionCookie(token, maxAge = Math.floor(sessionLifetimeMs / 1000)) {
  return `ai_path_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secureCookie ? '; Secure' : ''}`;
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 10_000) throw new Error('Request body too large');
  }
  return JSON.parse(body || '{}');
}

async function handleApi(request, response, pathname) {
  if (pathname === '/api/me' && request.method === 'GET') {
    const active = getSession(request);
    if (!active) return json(response, 401, { authenticated: false });
    const user = database.users.find((item) => item.id === active.session.userId);
    return json(response, 200, { authenticated: true, user: { username: user.username, role: user.role } });
  }
  if (pathname === '/api/login' && request.method === 'POST') {
    const { username, password } = await readJson(request);
    const user = database.users.find((item) => item.username === String(username || '').trim());
    if (!user || typeof password !== 'string' || !(await verifyPassword(password, user.passwordHash))) return json(response, 401, { error: 'Invalid username or password.' });
    const token = crypto.randomBytes(32).toString('base64url');
    database.sessions[sessionKey(token)] = { userId: user.id, expiresAt: Date.now() + sessionLifetimeMs };
    await persistDatabase();
    return json(response, 200, { ok: true }, { 'Set-Cookie': sessionCookie(token) });
  }
  if (pathname === '/api/logout' && request.method === 'POST') {
    const active = getSession(request);
    if (active) { delete database.sessions[active.key]; await persistDatabase(); }
    return json(response, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
  }
  return json(response, 404, { error: 'Not found.' });
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png' };
async function serveStatic(response, pathname) {
  const file = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!file.startsWith(root)) return send(response, 403, 'Forbidden');
  try {
    const content = await fs.readFile(file);
    send(response, 200, content, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': path.extname(file) === '.html' ? 'no-store' : 'public, max-age=3600' });
  } catch { send(response, 404, 'Not found'); }
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.startsWith('/api/')) return handleApi(request, response, pathname);
    if ((pathname === '/' || pathname === '/index.html') && !getSession(request)) return send(response, 302, '', { Location: '/login.html', 'Cache-Control': 'no-store' });
    if (pathname === '/login.html' && getSession(request)) return send(response, 302, '', { Location: '/', 'Cache-Control': 'no-store' });
    return serveStatic(response, pathname);
  } catch (error) {
    console.error(error);
    return json(response, 500, { error: 'Server error.' });
  }
});

loadDatabase().then(() => server.listen(port, () => console.log(`AI Path MM is running at http://localhost:${port}`))).catch((error) => { console.error(error); process.exit(1); });
