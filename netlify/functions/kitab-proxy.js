// Proksi untuk Turath. Hanya meneruskan permintaan ke host yang diizinkan.
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS'
};

exports.handler = async (event) => {
  // Preflight CORS (dibutuhkan saat aplikasi Capacitor memanggil fungsi ini lintas-asal)
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }
  const target = event.queryStringParameters?.u || '';
  const diizinkan = ['https://api.turath.io/'];
  if (!diizinkan.some(a => target.startsWith(a))) {
    return { statusCode: 400, headers: CORS_HEADERS, body: 'URL tidak diizinkan' };
  }
  const r = await fetch(target, { headers: { Accept: 'application/json' } });
  const body = await r.text();
  return {
    statusCode: r.status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': r.headers.get('content-type') || 'application/json'
    },
    body
  };
};
