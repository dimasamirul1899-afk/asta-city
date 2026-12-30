# Asta City — city.astastore.id

Kota interaktif 3D bertembok (5 × 5 km), dulunya "Kota Madani". Masjid Agung Asta di pusat,
Kanal Asta melingkar, 8 distrik, metro, monorel, wisata perahu. Dikelola Malika sebagai
gubernur kota atas mandat Bung Asta: tata kota, desain, aset, utilitas, kebutuhan masyarakat.

## Tech stack (modern, mudah dikembangkan)

| Lapisan | Teknologi |
|---|---|
| Client overlay | TypeScript + Vite + Three.js (panel Balai Kota, viewer GLB masjid) |
| Mesin kota 3D | Bundle legacy terenkapsulasi (`legacy/`) + pipeline patch terassert (`scripts/patch-legacy.mjs`) + layer pengembangan (`enhance.js`) |
| API | Node 22 + Fastify 5 (TypeScript, dibundle esbuild jadi satu file) |
| Data | Satu registry bersama `src/data/city.ts` — dipakai web **dan** API |
| Model 3D | GLB prosedural (`make_glb.py`, tanpa dependensi) |
| Hosting | VPS Bung: nginx (80+443, origin cert) → PM2 `asta-city` :3049, Cloudflare proxied |

Pengembangan berikutnya: fitur baru masuk sebagai modul TS di `src/client/` dan aset baru
didaftarkan di `src/data/city.ts` (otomatis muncul di API). Mesin legacy hanya disentuh
lewat patch terassert; migrasi bertahap per distrik ke modul Three.js TS bila diperlukan.

## Perbaikan v2.0.0 (29 Des 2026)

- **Nama kota: Asta City** (header, papan nama, denah, status, gerbang).
- **Kanal Asta turun 5 m**: permukaan air tepat **−5,0 m** di bawah jalan/tanah
  (sebelumnya +0,16 m di atas tanah). Tanah dipotong jadi parit (r 586–622 m),
  dinding penahan batu kedua tepi, coping, railing dengan celah di jembatan/dermaga,
  promenade (lampu, bangku, pohon, life ring, tong sampah), jalur sepeda, sensor
  kualitas air, sirene banjir, papan ukur muka air.
- **32 jembatan datar**: dek sejajar jalan (0,08 m, kemiringan 0°), tanpa tanjakan;
  abutmen di tepi kanal, parapet, fasad teal, lampu di jembatan raya.
  Jalan kaki menyeberang tidak naik lagi; perahu mengapung di −5 m, dermaga
  punya ponton −4,6 m + tangga turun dari quay.
- **Masjid Agung lebih realistis**: kubah berusuk emas + bulan sabit, drum berjendela,
  4 menara berbalcon + corbel + speaker, portal pishtaq berlengkung runcing + papan nama,
  arcade riwaq, 2 air mancur wudu, kaca patri, merlon atap, lampu gantung, medali kubah,
  mihrab muqarnas, minbar berkanopi, rak sepatu, papan jadwal salat, keran wudu.
  Tersedia sebagai **GLB** yang bisa diunduh/dipakai agent lain.
- **Utilitas & layanan warga**: PLTS + baterai, Instalasi Air Bersih, Bank Sampah &
  Daur Ulang, Terminal + EV Charging, Perpustakaan, Sentra UMKM, Taman Bermain,
  pos damkar + menara latihan, ambulans, halte bus, zebra cross, plaza bendera Balai Kota.

## API publik untuk agent lain

JSON, CORS terbuka, tanpa kunci. Koordinat meter: x=timur, z=selatan (utara=−z),
y=elevasi dari jalan (0 m), origin Masjid Agung.

- `GET /api` — indeks endpoint
- `GET /api/city` — metadata, tech stack, ringkasan kanal, hitungan aset
- `GET /api/assets?category=&q=` — seluruh aset terdaftar; `GET /api/assets/:id` detail
- `GET /api/locations` · `/api/districts` · `/api/utilities` · `/api/transport`
- `GET /api/canal` · `/api/bridges` (32 jembatan datar + koordinat) · `/api/dermaga`
- `GET /api/mosque` — spesifikasi masjid + tautan GLB
- `GET /api/openapi.json` · `GET /llms.txt` · `GET /agents.json`
- `GET /assets/masjid-agung-asta-city.glb` — model 3D masjid
- Di halaman: `window.AstaCity` (metadata + endpoint)

## Build & deploy

```bash
npm install
npm run build        # GLB + patch legacy + client (Vite) + server (esbuild)
npm start            # 127.0.0.1:3049 (PORT env)
npm run typecheck
```

Deploy VPS: tar `dist/ public/ package.json` → `/srv/asta-city`, PM2 `asta-city`
(`pm2 save`), nginx vhost `city` (80+443 → 127.0.0.1:3049, origin cert self-signed),
DNS Cloudflare A `city` → 202.155.143.244 proxied.

## Rencana gubernur (bertahap)

1. **Air & banjir**: pintu air di 4 titik kanal, tanggul promenade, pompa distrik rendah.
2. **Mobilitas**: halte + rute bus lingkar, parkir sepeda di dermaga/metro, penyeberangan aman sekolah.
3. **Energi**: PLTS atap gedung publik, target bauran surya, lampu jalan hemat energi.
4. **Lingkungan**: bank sampah per distrik, hutan kota tepi danau, koridor hijau kanal.
5. **Layanan**: puskesmas tiap distrik, perpustakaan keliling, sentra UMKM per gerbang.
6. **Data terbuka**: API aset (selesai v2), lalu API status utilitas & jadwal transportasi.
