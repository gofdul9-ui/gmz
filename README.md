# Phoebe Chubby — dua permainan

Situs ini adalah aplikasi web statis: halaman depan hanya menampilkan **Balloon Adventure** dan **Feeding Time**. Kedua permainan memakai HTML, CSS, JavaScript modules, Canvas, dan aset lokal. Pengunjung cukup membuka `https://gofdul9-ui.github.io/gmz/`—Python tidak diperlukan untuk bermain maupun untuk GitHub Pages.

## Permainan

- **Balloon Adventure** — `games/balloon-adventure/index.html`. Sekitar 30–40 balon muncul dan terbang otomatis, semakin cepat per misi. Sentuh bintang untuk maju; bom yang diklik meledak dan menggelapkan taman sejenak tanpa mengurangi progres.
- **Feeding Time** — `games/feeding-time/index.html`. Kolam berisi 20 ikan lebih besar: ikan terang kenyang, redup mulai lapar, dan gelap sangat lapar sehingga mengejar camilan lebih cepat. Ikan yang terlalu lama kelaparan bisa mati, lalu kembali setelah beristirahat.

Keduanya punya musik latar, efek suara, kontrol suara, HUD ringkas, dan tata letak responsif untuk ponsel maupun layar PC lebar. Input memakai sentuhan atau mouse. Tidak ada hitung mundur, penalti, atau game-over.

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
