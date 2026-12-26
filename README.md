# Arus — Aplikasi Peta & Navigasi Satu Tangan

Prototipe aplikasi peta dan navigasi mobile berbasis web (React, TypeScript, Tailwind CSS, PWA) yang dirancang agar nyaman digunakan dengan satu tangan: kontrol utama di area bawah layar (*thumb zone*), mode terang/gelap otomatis ramah mata, tipografi besar untuk dibaca sekilas saat berkendara, berbagi lokasi berbasis kode, serta dukungan mode offline melalui Service Worker dan IndexedDB.

## Fitur Utama

- **Layar Beranda Peta**: Peta interaktif (geser & zoom), lapisan peta (*Standar*, *Lalu Lintas*, *Minimal*), tombol *Recenter*, pintasan Rumah/Kantor, dan floating bottom sheet yang dapat ditarik naik-turun.
- **Pencarian Cepat**: Kolom pencarian di area bawah, ikon kategori besar (**Makan**, **SPBU**, **Parkir**, **Rumah Sakit**), mode suara, dan riwayat pencarian lokal.
- **Navigasi Turn-by-Turn**: Panel instruksi belokan besar bebas gangguan, panduan lajur, estimasi waktu tiba, tombol **Singgah**, dan tombol **Akhiri** besar.
- **Berbagi Lokasi Berbasis Kode**: Buat kode 6 karakter (contoh `MAP-7K9`), pilih durasi aktif, peringatan privasi singkat, salin kode, tombol **Hentikan Berbagi** satu ketuk, serta pelacakan pin teman dengan sinkronisasi lintas tab (`BroadcastChannel` + `localStorage`).
- **Mode Offline Penuh**: Menu **Peta Offline** dengan Service Worker & IndexedDB/Cache API, pilihan kualitas cache (*Hemat Memori* / *Lengkap*), *auto-update* saat Wi-Fi, simulasi toggle **Online / Offline**, panduan kembali ke rute saat keluar jalur, serta antrean lokal (*offline queue*) untuk berbagi lokasi.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`.

Perintah lain:
```bash
npm run lint    # Pemeriksaan tipe TypeScript
npm run build   # Build produksi ke folder dist/
npm run preview # Pratinjau hasil build produksi
```

## Deploy Otomatis ke GitHub Pages (Langsung Jadi PWA)

Repository ini sudah dilengkapi workflow GitHub Actions di `.github/workflows/deploy.yml`.

1. Push proyek ini ke repository GitHub Anda (branch `main`).
2. Buka **Settings → Pages** di repository GitHub Anda.
3. Pada bagian **Source**, pilih **GitHub Actions**.
4. Setiap push ke branch `main`, aplikasi otomatis di-build dan dipublikasikan ke URL GitHub Pages Anda.
5. Buka URL tersebut di HP (Chrome Android / Safari iOS), lalu pilih **Tambahkan ke Layar Utama** (*Install App*).

## Mengubah Menjadi Aplikasi Android (APK) dengan Capacitor

File konfigurasi `capacitor.config.json` sudah disiapkan. Untuk membangun APK Android secara lokal:

```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```

Setelah Android Studio terbuka, pilih **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Struktur Proyek

```text
├── .github/workflows/deploy.yml   # CI/CD otomatis ke GitHub Pages
├── capacitor.config.json          # Konfigurasi paket Android/iOS (Capacitor)
├── public/
│   ├── icon.svg                   # Ikon PWA
│   ├── manifest.json              # Web App Manifest
│   └── sw.js                      # Service Worker cache & offline fallback
└── src/
    ├── components/                # Komponen UI (Peta, Pencarian, Navigasi, Kode, Offline)
    ├── data/mapData.ts            # Geometri jalan, titik lokasi, dan generator rute
    ├── hooks/usePWAInstall.ts     # Hook prompt instalasi PWA
    ├── types/navigation.ts        # Tipe TypeScript
    └── utils/
        ├── offlineDb.ts           # Penyimpanan IndexedDB & antrean lokasi offline
        └── shareCode.ts           # Generator kode berbagi & sinkronisasi sesi
```
