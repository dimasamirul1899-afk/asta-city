import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { join, dirname } from 'node:path';
import { WebSocketServer, WebSocket } from 'ws';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { readFileSync, existsSync } from 'node:fs';
const __dirname = dirname(fileURLToPath(import.meta.url));
import { CITY, CANAL, BRIDGES, DERMAGA, DISTRICTS, UTILITIES, MOSQUE, TRANSPORT, LOCATIONS, ASSETS, LIFE } from '../data/city';

const app = Fastify({ logger: false, trustProxy: true });
await app.register(cors, { origin: true, methods: ['GET', 'HEAD', 'OPTIONS'] });
/* P6: gzip halaman kota (976 KB -> ~399 KB transfer) */
const indexGzip = (() => {
  const f = join(__dirname, '..', 'public', 'index.html');
  return existsSync(f) ? gzipSync(readFileSync(f), { level: 9 }) : null;
})();
app.get('/', async (req, reply) => {
  if (indexGzip && String(req.headers['accept-encoding'] || '').includes('gzip')) {
    return reply.type('text/html; charset=utf-8')
      .header('Content-Encoding', 'gzip').header('Cache-Control', 'no-cache')
      .send(indexGzip);
  }
  return reply.sendFile('index.html');
});
await app.register(fastifyStatic, {
  root: join(__dirname, '..', 'public'), prefix: '/', index: ['index.html'],
  setHeaders: (res, path) => {
    if (path.endsWith('.glb')) res.setHeader('Content-Type', 'model/gltf-binary');
    if (path.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    else res.setHeader('Cache-Control', 'public, max-age=3600');
  },
});

const meta = () => ({ city: CITY.name, version: CITY.version, generatedAt: new Date().toISOString(),
  coordinateSystem: CITY.coordinateSystem, docs: '/api/openapi.json', llms: '/llms.txt' });
const wrap = (data: unknown) => ({ meta: meta(), data });

app.get('/api', async () => wrap({
  name: 'Asta City Asset API', description: 'Baca seluruh aset web interaktif Asta City. JSON, CORS terbuka, tanpa kunci.',
  endpoints: [
    ['GET', '/api/health', 'status layanan'], ['GET', '/api/city', 'metadata kota + tech stack'],
    ['GET', '/api/assets?category=&q=', 'seluruh aset terdaftar (filter kategori/kata kunci)'],
    ['GET', '/api/assets/:id', 'detail satu aset'], ['GET', '/api/locations', 'penanda lokasi kota'],
    ['GET', '/api/districts', '8 distrik/sektor'], ['GET', '/api/utilities', 'utilitas & layanan warga'],
    ['GET', '/api/transport', 'jalan, metro, monorel, gerbang'],
    ['GET', '/api/canal', 'spesifikasi Kanal Asta (air -5 m)'],
    ['GET', '/api/bridges', '32 jembatan datar + koordinat'],
    ['GET', '/api/dermaga', '4 dermaga kanal'], ['GET', '/api/mosque', 'Masjid Agung + tautan GLB'], ['GET', '/api/life', 'sistem kehidupan kota bergerak'],
    ['GET', '/api/openapi.json', 'OpenAPI 3.1'], ['GET', '/llms.txt', 'ringkasan untuk LLM/agent'],
    ['GET', '/agents.json', 'manifest agent'], ['GET', '/assets/masjid-agung-asta-city.glb', 'model 3D masjid (GLB)'],
  ].map(([method, path, description]) => ({ method, path, description })),
  assetCount: ASSETS.length,
}));
app.get('/api/health', async () => ({ status: 'ok', city: CITY.name, version: CITY.version, assets: ASSETS.length }));
app.get('/api/city', async () => wrap({ ...CITY, canal: CANAL, assetCount: ASSETS.length,
  counts: { bridges: BRIDGES.length, dermaga: DERMAGA.length, districts: DISTRICTS.length,
    utilities: UTILITIES.length, locations: LOCATIONS.length, assets: ASSETS.length } }));
app.get('/api/assets', async (req) => {
  const { category, q } = req.query as { category?: string; q?: string };
  let list = ASSETS;
  if (category) list = list.filter(a => a.category === category);
  if (q) { const s = q.toLowerCase();
    list = list.filter(a => (a.id + a.name + a.description + a.tags.join(' ')).toLowerCase().includes(s)); }
  return wrap({ count: list.length, categories: [...new Set(ASSETS.map(a => a.category))], assets: list });
});
app.get('/api/assets/:id', async (req, reply) => {
  const asset = ASSETS.find(a => a.id === (req.params as { id: string }).id);
  if (!asset) return reply.code(404).send({ error: 'asset_not_found', hint: 'GET /api/assets' });
  return wrap(asset);
});
app.get('/api/locations', async () => wrap({ count: LOCATIONS.length, locations: LOCATIONS }));
app.get('/api/districts', async () => wrap({ count: DISTRICTS.length, districts: DISTRICTS }));
app.get('/api/utilities', async () => wrap({ count: UTILITIES.length, utilities: UTILITIES }));
app.get('/api/transport', async () => wrap(TRANSPORT));
app.get('/api/canal', async () => wrap({ ...CANAL, bridges: BRIDGES.length, dermaga: DERMAGA }));
app.get('/api/bridges', async () => wrap({ count: BRIDGES.length, allFlat: BRIDGES.every(b => b.slopeDeg === 0), bridges: BRIDGES }));
app.get('/api/dermaga', async () => wrap({ count: DERMAGA.length, dermaga: DERMAGA }));
app.get('/api/mosque', async () => wrap(MOSQUE));
app.get('/api/life', async () => wrap(LIFE));

app.get('/api/openapi.json', async () => ({
  openapi: '3.1.0',
  info: { title: 'Asta City Asset API', version: CITY.version,
    description: 'Seluruh aset web interaktif Asta City (city.astastore.id) untuk dibaca agent lain. Koordinat meter: x=timur, z=selatan, y=elevasi dari jalan.' },
  servers: [{ url: 'https://city.astastore.id' }],
  paths: Object.fromEntries(['/api', '/api/health', '/api/city', '/api/assets', '/api/assets/{id}',
    '/api/locations', '/api/districts', '/api/utilities', '/api/transport', '/api/canal',
    '/api/bridges', '/api/dermaga', '/api/mosque', '/api/life'].map(p => [p, { get: {
      summary: p, responses: { '200': { description: 'OK', content: { 'application/json': {} } } } } }])),
}));

app.get('/llms.txt', async (_req, reply) => reply.type('text/plain; charset=utf-8').send(
`# Asta City (https://city.astastore.id)
> Kota interaktif 3D bertembok 5x5 km. Masjid Agung Asta di pusat (0,0), Kanal Asta melingkar radius 604 m dengan permukaan air -5,0 m di bawah jalan/tanah, 32 jembatan datar (kemiringan 0 derajat), 4 dermaga, 8 distrik, metro, monorel, utilitas warga.
Koordinat meter: x=timur, z=selatan (utara=-z), y=elevasi dari permukaan jalan (0 m).
## API (JSON, CORS terbuka, tanpa kunci)
- /api — indeks endpoint
- /api/city — metadata kota, tech stack, ringkasan kanal
- /api/assets?category=&q= — seluruh aset terdaftar (${ASSETS.length} aset: masjid, kanal, 32 jembatan, dermaga, utilitas, metro, gerbang, alam)
- /api/assets/{id} — detail aset
- /api/locations, /api/districts, /api/utilities, /api/transport, /api/canal, /api/bridges, /api/dermaga, /api/mosque
- /api/openapi.json — OpenAPI 3.1
- /assets/masjid-agung-asta-city.glb — model 3D Masjid Agung (glTF Binary, meter, origin pusat masjid)
`));
app.get('/agents.json', async () => ({
  name: 'Asta City', url: CITY.url, version: CITY.version,
  description: 'Interactive 3D city; read all assets via the public JSON API.',
  api: { base: CITY.apiBase, openapi: `${CITY.url}/api/openapi.json`, auth: 'none', cors: true },
  models: [{ name: MOSQUE.name, format: 'glb', url: MOSQUE.model.url }],
  coordinateSystem: CITY.coordinateSystem,
}));

/* ---- Metaverse presence: /ws avatar positions ---- */
const wss = new WebSocketServer({ noServer: true });
interface PeerState { id: string; name: string; color: number; x: number; z: number; heading: number }
const peerStates = new Map<WebSocket, PeerState>();
const PEER_COLORS = [0xd94f3d, 0x2e7fb8, 0xf2b134, 0x3da35d, 0x7a5fb0, 0x1f8a8a, 0xef7aa0];
let peerSeq = 0;
function broadcast(obj: unknown, except?: WebSocket) {
  const data = JSON.stringify(obj);
  for (const client of wss.clients)
    if (client !== except && client.readyState === WebSocket.OPEN) client.send(data);
}
app.server.on('upgrade', (req, socket, head) => {
  if (!req.url?.startsWith('/ws')) { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
});
wss.on('connection', ws => {
  const id = `warga-${++peerSeq}`;
  const state: PeerState = { id, name: 'Warga', color: PEER_COLORS[peerSeq % PEER_COLORS.length], x: 0, z: 64, heading: 0 };
  peerStates.set(ws, state);
  let lastMove = 0;
  ws.on('message', raw => {
    try {
      const msg = JSON.parse(String(raw));
      if (msg.type === 'join') {
        state.name = String(msg.name || 'Warga').replace(/[<>&"']/g, '').slice(0, 24) || 'Warga';
        ws.send(JSON.stringify({ type: 'peers', count: peerStates.size,
          peers: [...peerStates.values()].filter(p => p.id !== id) }));
        broadcast({ type: 'peers', count: peerStates.size, peers: [state] }, ws);
        broadcast({ type: 'count', count: peerStates.size });
      } else if (msg.type === 'move') {
        const now = Date.now(); if (now - lastMove < 60) return; lastMove = now;
        const x = Number(msg.x), z = Number(msg.z), heading = Number(msg.heading);
        if (![x, z, heading].every(Number.isFinite)) return;
        if (Math.hypot(x, z) > 2600) return;
        state.x = x; state.z = z; state.heading = heading;
        broadcast({ type: 'move', id, x, z, heading }, ws);
      }
    } catch { /* abaikan pesan rusak */ }
  });
  ws.on('close', () => {
    peerStates.delete(ws);
    broadcast({ type: 'leave', id });
    broadcast({ type: 'count', count: peerStates.size });
  });
});

const port = Number(process.env.PORT || 3049);
await app.listen({ port, host: '127.0.0.1' });
console.log(`Asta City listening on 127.0.0.1:${port} (${ASSETS.length} assets)`);
