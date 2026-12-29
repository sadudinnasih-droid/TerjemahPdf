# BacaPDF & Terjemah — Capacitor (Android & iOS)

Aplikasi web BacaPDF dibungkus dengan [Capacitor](https://capacitorjs.com) sehingga bisa dipasang sebagai aplikasi Android (APK) dan iOS.

## Struktur

| Berkas / folder | Fungsi |
|---|---|
| `index.html` | Aplikasi web utama (sumber) |
| `config.js` | Alamat situs Netlify untuk backend, dipakai saat berjalan sebagai aplikasi native |
| `netlify/functions/` | Proksi backend (Turath, Shamela). Tetap dijalankan oleh Netlify |
| `_redirects`, `netlify.toml` | Konfigurasi Netlify |
| `resources/` | Sumber ikon dan splash (`icon.png`, `icon-foreground.png`, `icon-background.png`, `splash.png`) |
| `scripts/build-web.mjs` | Menyalin web ke folder `www/` (webDir Capacitor dan build Netlify) |
| `capacitor.config.json` | Konfigurasi Capacitor (appId, nama aplikasi) |
| `.github/workflows/android-apk.yml` | Build APK otomatis di GitHub Actions |

## 1. Isi alamat backend

Buka `config.js` dan ganti `NAMA-SITUS` dengan nama situs Netlify Anda:

```js
window.BACAPDF_BACKEND_URL = 'https://bacapdf-saya.netlify.app';
```

Fitur Turath dan Shamela tetap memakai fungsi Netlify. Aplikasi native harus tahu alamat absolutnya, karena path relatif tidak mengarah ke Netlify dari dalam aplikasi.

## 2. Deploy web ke Netlify (opsional tapi disarankan)

Hubungkan repo GitHub ini ke Netlify. Build command `npm run build:web` dan folder publish `www` sudah diatur di `netlify.toml`. Setelah situs aktif, isi `config.js` dengan alamatnya (langkah 1).

## 3. Sesuaikan appId

Di `capacitor.config.json`, ganti `com.bacapdf.app` dengan ID unik milik Anda, misalnya `com.namaanda.bacapdf`. ID ini tidak boleh berubah setelah aplikasi dipublikasikan.

## 4. Siapkan project di komputer lokal

Prasyarat: Node.js 20+, Git, dan Android Studio (untuk Android) atau Xcode di macOS (untuk iOS).

```bash
npm install
npm run build:web          # menyalin web ke www/
npx cap add android        # membuat folder android/ (sekali saja)
npm run icons              # membuat semua ukuran ikon & splash dari resources/
npx cap sync android       # menyalin www/ ke project Android
npx cap open android       # membuka di Android Studio
```

Untuk iOS (hanya di macOS):

```bash
npx cap add ios
npm run icons
npx cap sync ios
npx cap open ios
```

Setelah `android/` atau `ios/` dibuat, commit folder tersebut ke repo agar bisa dibuild ulang di mana saja.

## 5. Upload ke GitHub

```bash
git init
git add .
git commit -m "Setup Capacitor BacaPDF"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

Setiap push ke `main` akan menjalankan workflow **Build APK (Android)**. Hasilnya ada di tab **Actions** → pilih run terakhir → bagian **Artifacts** → unduh `bacapdf-debug`, lalu pasang `app-debug.apk` di perangkat Android.

Untuk APK rilis (release) yang ditandatangani, buat keystore dan tambahkan sebagai GitHub Secrets. Itu tidak dibahas di sini.

## Catatan

- Saat menambah atau mengubah file web, jalankan `npm run sync` agar perubahan masuk ke aplikasi native.
- Mode koneksi "direct" (api.ezkielyna.store) langsung dipakai dari aplikasi. Pastikan layanan tersebut bisa diakses dari perangkat.
- Versi Capacitor: cek versi terbaru dengan `npm view @capacitor/core version` lalu sesuaikan `package.json` jika perlu.
- Perubahan pada fungsi Netlify (`kitab-proxy.js`, `shamela-mcp.js`) menambahkan penanganan preflight CORS, agar request dari aplikasi native diterima.
