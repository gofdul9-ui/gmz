# Phoebe Chubby — dua permainan

Situs ini adalah aplikasi web statis: halaman depan hanya menampilkan **Balloon Adventure** dan **Feeding Time**. Kedua permainan memakai HTML, CSS, JavaScript modules, Canvas, dan aset lokal. Pengunjung cukup membuka `https://gofdul9-ui.github.io/gmz/`—Python tidak diperlukan untuk bermain maupun untuk GitHub Pages.

## Permainan

- **Balloon Adventure** — `games/balloon-adventure/index.html`. Misi bintang bertahap: sentuh balon bintang untuk mengajak Phoebe terbang dan merayakan kemajuan.
- **Feeding Time** — `games/feeding-time/index.html`. Beri camilan kepada semua ikan; camilan bintang dan putaran lengkap memicu reaksi kejutan serta perayaan Phoebe.

Keduanya punya musik latar, efek suara, kontrol suara, dan HUD misi yang ringkas. Tantangan tidak memakai hitung mundur, penalti, atau game-over.

Kedua permainan dapat dibuka langsung dari tautannya dan memiliki tombol **kembali** serta **beranda** di pojok kanan atas. Phoebe menggunakan ekspresi WebP yang disediakan pengguna. Musik dan efek lokal adalah audio sintetis nonverbal. Audio Phoebe eksternal masih best-effort dan hak pemutaran/distribusinya belum diverifikasi; permainan tetap berjalan tanpa audio.

## Development lokal (opsional)

Server lokal membantu menguji ES modules dan rute, tetapi tidak perlu dipasang pengunjung. Dengan Node.js:

```sh
npx serve .
```

Atau, jika Python sudah tersedia, `python3 -m http.server 8000` juga bisa dipakai. Tidak ada backend atau proses Python saat situs dibuka di GitHub Pages.

## Validasi

```sh
node scripts/validate-assets.mjs
```

Periksa juga sintaks modul JavaScript dengan `node --check` dan lakukan smoke test HTTP untuk halaman beranda, dua halaman permainan, modul, CSS, serta aset yang mereka gunakan. Rincian sumber dan batas lisensi ada di `docs/ASSET-LICENSES.md` dan `docs/AUDIO-MANIFEST.md`.
