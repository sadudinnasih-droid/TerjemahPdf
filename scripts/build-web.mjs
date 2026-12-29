// Menyalin berkas web ke folder www/ (webDir Capacitor).
// Dipakai oleh Capacitor (npm run sync) dan oleh Netlify (build command).
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const OUT = 'www';
const FILES = ['index.html', 'config.js', '_redirects'];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const f of FILES) {
  if (!existsSync(f)) {
    console.error(`Berkas tidak ditemukan: ${f}`);
    process.exit(1);
  }
  cpSync(f, `${OUT}/${f}`);
}

console.log(`Web siap di ./${OUT} (${FILES.join(', ')})`);
