// Jembatan ke server MCP Shamela (https://mcp.shamela.ws), transport Streamable HTTP.
// POST  { "tool": "shamela_find" | "shamela_find_scoped" | "shamela_open" | "shamela_open_many", "args": {...} }
// GET   ?op=tools                      -> daftar tool dari server (untuk pemeriksaan)
const ENDPOINT = 'https://mcp.shamela.ws';
const PROTOCOL = '2025-03-26';
const TOOL_DIIZINKAN = ['shamela_find', 'shamela_find_scoped', 'shamela_open', 'shamela_open_many'];
const SESI_MAKS_MS = 10 * 60 * 1000;
let sesiSimpan = { id: '', waktu: 0 };

// Balasan bisa berupa JSON biasa atau aliran SSE (baris "data: {...}")
function bacaBalasan(text, contentType, idDicari) {
  if (/text\/event-stream/.test(contentType || '')) {
    for (const baris of String(text).split(/\r?\n/)) {
      if (!baris.startsWith('data:')) continue;
      try {
        const j = JSON.parse(baris.slice(5).trim());
        if (j.id === idDicari) return j;
      } catch (_) { /* baris bukan JSON, lewati */ }
    }
    return null;
  }
  try { return JSON.parse(text); } catch (_) { return null; }
}

async function kirim(payload, sesi) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
  if (sesi) headers['Mcp-Session-Id'] = sesi;
  const r = await fetch(ENDPOINT, { method: 'POST', headers, body: JSON.stringify(payload) });
  const text = await r.text();
  return { r, text };
}

async function mulaiSesi() {
  const init = {
    jsonrpc: '2.0', id: 1, method: 'initialize',
    params: { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: 'bacapdf', version: '1.0' } }
  };
  const { r, text } = await kirim(init, null);
  if (!r.ok) throw new Error('initialize HTTP ' + r.status + ': ' + text.slice(0, 200));
  const sesi = r.headers.get('mcp-session-id') || '';
  await kirim({ jsonrpc: '2.0', method: 'notifications/initialized' }, sesi);
  return sesi;
}

// Sesi dipakai ulang selama masih baru; jika sudah tua, dibuat yang baru
async function sesiAktif() {
  if (sesiSimpan.waktu && Date.now() - sesiSimpan.waktu < SESI_MAKS_MS) return sesiSimpan.id;
  const id = await mulaiSesi();
  sesiSimpan = { id, waktu: Date.now() };
  return id;
}

async function rpc(method, params, sesi) {
  const id = 2 + Math.floor(Math.random() * 100000);
  const { r, text } = await kirim({ jsonrpc: '2.0', id, method, params }, sesi);
  if (!r.ok) throw new Error(method + ' HTTP ' + r.status + ': ' + text.slice(0, 200));
  const j = bacaBalasan(text, r.headers.get('content-type'), id);
  if (!j) throw new Error(method + ': balasan tidak bisa dibaca');
  if (j.error) throw new Error(method + ': ' + (j.error.message || JSON.stringify(j.error)));
  return j.result;
}

// Panggil satu tool; bila sesi ternyata kedaluwarsa, sesi baru dibuat sekali lagi
async function panggilTool(tool, args) {
  try {
    return await rpc('tools/call', { name: tool, arguments: args }, await sesiAktif());
  } catch (e) {
    sesiSimpan = { id: '', waktu: 0 };
    return await rpc('tools/call', { name: tool, arguments: args }, await sesiAktif());
  }
}

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

exports.handler = async (event) => {
  // Preflight CORS (dibutuhkan saat aplikasi Capacitor memanggil fungsi ini lintas-asal)
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: JSON_HEADERS, body: '' };
  try {
    if (event.httpMethod === 'POST') {
      let body = {};
      try { body = JSON.parse(event.body || '{}'); } catch (_) {
        return { statusCode: 400, headers: JSON_HEADERS, body: JSON.stringify({ error: 'body bukan JSON' }) };
      }
      if (!TOOL_DIIZINKAN.includes(body.tool)) {
        return { statusCode: 400, headers: JSON_HEADERS, body: JSON.stringify({ error: 'tool tidak diizinkan' }) };
      }
      const hasil = await panggilTool(body.tool, body.args || {});
      return { statusCode: 200, headers: JSON_HEADERS, body: JSON.stringify(hasil) };
    }
    const q = event.queryStringParameters || {};
    if (q.op === 'tools') {
      const hasil = await rpc('tools/list', {}, await sesiAktif());
      return { statusCode: 200, headers: JSON_HEADERS, body: JSON.stringify(hasil) };
    }
    return { statusCode: 400, headers: JSON_HEADERS, body: JSON.stringify({ error: 'gunakan POST {tool,args} atau ?op=tools' }) };
  } catch (e) {
    return { statusCode: 502, headers: JSON_HEADERS, body: JSON.stringify({ error: e.message }) };
  }
};
