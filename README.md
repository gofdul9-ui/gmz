# Phoebe Chubby: Feeding Time!

Game sandbox satu layar untuk bayi sekitar usia 1 tahun. Begitu halaman dibuka, kolam, ikan, dan Phoebe langsung beranimasi—tanpa menu mulai, instruksi wajib dibaca, skor, level, timer, game over, atau tombol yang harus dipakai anak. Sentuh layar untuk menjatuhkan pelet ikan; usap untuk membuat riak, gelembung, dan menggerakkan ikan.

PNG ekspresi Phoebe yang disediakan pengguna dipertahankan di repository. Game menggambar versi WebP transparan 512×512 agar lebih ringan. Audio Phoebe memakai URL MP3 yang diminta pengguna sebagai fallback online; file lokal akan dicoba lebih dulu bila tersedia.

## Jalankan

Dari root repository:

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000/`. Gunakan server HTTP (bukan `file://`) agar ES Modules, gambar, dan audio lokal dapat dimuat. Musik dan efek lokal tetap berfungsi offline setelah repository tersedia. Suara Phoebe dari MP3 remote membutuhkan koneksi internet jika file lokal belum ditambahkan.

## Struktur utama

```text
index.html                 # Feeding Time langsung dimainkan tanpa menu
css/style.css              # viewport penuh, tanpa scroll, touch-action
js/game.js                 # loop, layout portrait, sandbox dan interaksi
js/fish.js                 # perilaku lapar, mendekat, makan, kenyang
js/phoebe.js               # ekspresi, kedipan, gerak idle
js/interaction.js          # Pointer Events tap/swipe
js/audio.js                # musik loop, efek, suara maskot dan fallback
js/scene.js                # kolam, tanaman, langit, riak, makanan dan ikan
assets/mascot/expressions/ # 12 PNG asli lampiran pengguna
assets/mascot/expressions/optimized/ # WebP runtime
assets/audio/background-music/ # musik lokal; Feeding Time memakai learning.wav
assets/audio/effects/      # delapan efek air/ikan lokal
assets/audio/phoebe/      # lokasi yang diharapkan untuk file MP3 lokal

games/alphabet-adventure/ # game A–Z sebelumnya tetap dipertahankan
```

Game menggunakan Canvas 2D ringan. Pada layar portrait, scene menyesuaikan tinggi perangkat tanpa scrolling; pada landscape, area permainan tetap berorientasi portrait. DPR canvas dibatasi untuk menjaga pemakaian memori.

## Interaksi dan perilaku

- Satu tap pada layar selalu menghasilkan respons. Tap membuat riak dan pelet yang jatuh ke area air terdekat; anak tidak harus membidik dengan presisi.
- Ikan lapar terdekat berenang ke pelet, membuka mulut, memakannya, lalu memunculkan gelembung dan berenang santai ketika kenyang. Setelah jeda, ikan kembali lapar. Tidak ada kondisi gagal.
- Swipe membuat riak di sepanjang jalur, gelembung kecil, dan mendorong ikan mengikuti gerakan air.
- Gerak idle mencakup ikan berenang, gelembung, tanaman yang bergoyang, awan/matahari bergerak, dan Phoebe yang mengambang serta berkedip.
- `prefers-reduced-motion` mengurangi laju beberapa animasi. Sentuhan pertama membuka audio agar mematuhi kebijakan autoplay browser.

## Audio

`js/audio.js` loop musik lokal `assets/audio/background-music/learning.wav` sekitar 25% volume. Delapan SFX lokal dipakai untuk splash, pop, plop, munch, bubbles, ripple, dan bubble pop. Maksimal dua SFX dimainkan bersamaan.

Suara Phoebe yang diminta: `https://www.myinstants.com/media/sounds/phoebechubby.mp3`. Audio Manager mencoba `assets/audio/phoebe/phoebechubby.mp3` terlebih dahulu, lalu memakai URL tersebut bila percobaan lokal gagal. File MP3 belum dapat disimpan di repository pada implementasi ini; karena itu suara maskot membutuhkan internet sampai file legal tersedia secara lokal. Pemanggilan dibatasi cooldown dan pemutaran ikan makan dapat menunggu suara sebelumnya selesai. Bila sumber online gagal, game tetap berjalan tanpa crash.

Jika MP3 lokal telah diperoleh dan izin penyimpanannya dipastikan, letakkan di `assets/audio/phoebe/phoebechubby.mp3`. Lokasi itu otomatis menjadi sumber utama.

## Pemeriksaan aset dan dokumentasi

```sh
node scripts/validate-assets.mjs
```

Validator memeriksa aset WAV, ekspresi PNG/WebP, fallback, serta menandai rekaman Phoebe lokal yang belum tersedia. Lihat [laporan audio](docs/AUDIO-MANIFEST.md), [lisensi/provenance aset](docs/ASSET-LICENSES.md), dan [panduan development](docs/DEVELOPMENT.md).

> Lisensi distribusi PNG ekspresi dan audio MyInstants belum diverifikasi independen; konfirmasikan izin sebelum rilis publik. Rekaman suara hewan yang pernah direncanakan untuk Alphabet Adventure tetap belum tersedia.
