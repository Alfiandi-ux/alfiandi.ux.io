# Raka Pratama — Liquid Glass Portfolio

Website portofolio pribadi statis dengan tema **liquid glass**: panel kaca, cahaya lembut, gradien ambient, dan interaksi halus. Dibuat tanpa framework dan tanpa proses build, sehingga bisa langsung dibuka atau di-deploy ke hosting statis mana pun.

## Menjalankan

Dari folder ini:

```bash
python3 -m http.server 4173
```

Lalu buka `http://localhost:4173`.

Atau jalankan:

```bash
./start.sh
```

## Halaman

| File | Isi |
| --- | --- |
| `index.html` | Beranda: hero, tentang, galeri foto, ringkasan CV, blog, kontak |
| `cv.html` | CV versi web, siap dicetak |
| `blog.html` | Arsip semua tulisan |
| `artikel.html?slug=liquid-glass` | Halaman baca artikel |
| `assets/cv.pdf` | CV versi PDF satu halaman |

## Struktur

```text
portofolio/
├── index.html
├── cv.html
├── blog.html
├── artikel.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js          # navigasi, reveal, filter, lightbox, form
│   ├── articles.js      # data semua tulisan blog
│   ├── article.js       # render halaman artikel
│   ├── blog.js          # render arsip blog
│   └── cv.js            # tombol cetak CV
├── assets/
│   ├── cv.pdf
│   ├── favicon.svg
│   ├── fonts/
│   └── images/
├── tools/
│   └── generate_cv.py   # generator PDF CV
└── start.sh
```

## Kustomisasi cepat

### 1. Identitas dan kontak

Cari dan ganti di `index.html`, `cv.html`, `artikel.html`, dan `blog.html`:

- `Raka Pratama`
- `hello@rakapratama.studio`
- `+62 812 3456 7890`
- `Bandung, Indonesia`
- tautan LinkedIn, Instagram, Dribbble, dan GitHub

Nama folder dan judul halaman juga bisa disesuaikan.

### 2. Foto

Ganti file di `assets/images/` dengan foto kamu sendiri, menggunakan nama file yang sama:

- `profile.jpg` — foto utama (disarankan portrait, rasio 2:3)
- `gallery-*.jpg` — foto galeri
- `blog-*.jpg` — gambar artikel
- `og-cover.jpg` — gambar preview saat dibagikan di media sosial

Jika rasio foto berbeda, sesuaikan `width` dan `height` pada tag `<img>` agar layout tetap stabil.

### 3. CV

- Edit isi CV web di `cv.html`.
- Edit isi ringkasan CV di `index.html` (bagian `#cv`).
- Untuk memperbarui PDF, ubah data di `tools/generate_cv.py`, lalu jalankan:

```bash
python3 -m pip install fpdf2
python3 tools/generate_cv.py
```

### 4. Blog

Semua tulisan disimpan di `js/articles.js`. Tambahkan objek baru ke array `window.ARTICLES`:

```js
{
  slug: "judul-tulisan",
  title: "Judul tulisan",
  category: "Desain",
  date: "12 Desember 2026",
  isoDate: "2026-12-12",
  readTime: "5 menit baca",
  image: "assets/images/blog-judul.jpg",
  imageAlt: "Deskripsi gambar",
  excerpt: "Ringkasan singkat.",
  body: `<p>Isi tulisan...</p>`
}
```

Kartu blog di beranda (`index.html`) ditulis manual agar bisa dikurasi. Arsip di `blog.html` otomatis mengikuti data di `articles.js`.

### 5. Warna dan gaya

Token desain ada di bagian atas `css/styles.css`:

```css
:root {
  --violet: #bca7ff;
  --cyan: #94ebff;
  --rose: #ffb7c8;
  --lime: #dfffa8;
  --bg: #07080d;
  ...
}
```

## Deploy ke Cloudflare Pages

Situs ini di-deploy ke **Cloudflare Pages** (proyek `alfiandi-ux-io`, branch produksi `main`) memakai Direct Upload API, karena `wrangler` tidak bisa jalan di Termux/Android (`workerd` belum mendukung `android-arm64`).

```bash
npm install          # sekali saja, memasang @noble/hashes untuk hash aset
npm run cf:login     # login OAuth Cloudflare sekali; token disimpan di ~/.config/cloudflare/oauth.json
npm run deploy       # unggah situs ke Cloudflare Pages
```

Atau langsung pakai API token tanpa login OAuth:

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npm run deploy
```

Setelah deploy, situs tayang di <https://alfiandi-ux-io.pages.dev>. Untuk deploy otomatis setiap `git push`, buka dashboard Cloudflare → **Workers & Pages** → proyek `alfiandi-ux-io` → **Settings** → **Builds & deployments** → hubungkan repositori GitHub `Alfiandi-ux/alfiandi.ux.io` (build command kosong, output directory `/`).

## Catatan

- Semua foto saat ini adalah **foto stok placeholder** dari Unsplash dan Wikimedia Commons. Ganti dengan foto pribadi sebelum publikasi.
- Form kontak tidak memakai backend. Form akan membuka aplikasi email pengunjung melalui `mailto:`.
- Efek `backdrop-filter` membutuhkan browser modern. Tampilan tetap terbaca di browser lama, tetapi efek kaca akan lebih sederhana.
- Animasi otomatis dimatikan jika pengunjung mengaktifkan `prefers-reduced-motion`.

## Kredit

- Foto portrait dan galeri: [Unsplash](https://unsplash.com)
- Foto Bandung: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bandung_city_covered_by_morning_fog,shown_from_our_place,shoot_by_dr.Priatna_-_panoramio.jpg)
- Font: [Manrope](https://fonts.google.com/specimen/Manrope) dan [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), keduanya tersedia di bawah SIL Open Font License.
