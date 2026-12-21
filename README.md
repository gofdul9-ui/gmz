# Phoebicubi Alphabet Adventure

Fondasi modular permainan edukasi huruf A–Z untuk anak usia dini, berbahasa Indonesia. Game menyediakan tiga kegiatan tanpa timer, hukuman, keyboard, atau drag-and-drop: **Belajar Huruf**, **Cari Huruf**, dan **Cari Gambar**. Progres huruf disimpan di `localStorage` pada perangkat pemain.

> **Status aset:** 12 gambar ekspresi Phoebicubi yang diberikan pengguna kini disimpan di `assets/mascot/expressions/` beserta varian WebP teroptimasi yang dipakai game. Lisensi/provenance gambar mengikuti konfirmasi pemilik. Ilustrasi kubus sementara sebelumnya tetap menjadi fallback. Tautan audio MyInstants yang diberikan pengguna tersedia sebagai tombol eksternal; tombol membuka halaman tersebut di tab baru. Audio tidak disematkan sebagai file atau stream dalam game karena tautan yang diberikan adalah halaman, bukan URL berkas audio langsung. Rekaman suara hewan dan voice-over lokal lain belum tersedia.

## Jalankan game

ES Modules dan pemuatan data JSON membutuhkan HTTP lokal. Dari root repository:

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000/` atau langsung `/games/alphabet-adventure/`. Alternatifnya gunakan ekstensi Live Server pada editor. Game inti serta musik/SFX lokal dapat berjalan offline setelah repository tersedia dan server lokal dijalankan; tombol MyInstants opsional memerlukan internet. Membuka `index.html` langsung sebagai `file://` tidak didukung oleh browser yang membatasi `fetch()` modul.

## Struktur proyek

```text
index.html, home.css                  # katalog/beranda proyek
README.md
assets/
  mascot/
    expressions/                       # 12 PNG asli dari lampiran pengguna
    expressions/optimized/*.webp        # varian runtime transparan 512px
    phoebicubi-placeholder.svg         # fallback bila ekspresi gagal dimuat
  audio/
    background-music/*.wav            # empat motif musik lokal buatan proyek
    sound-effects/{interaction,success,failure,transition}/*.wav
    animals/                           # belum ada rekaman yang dapat dipakai
    voice-over/                        # belum ada rekaman yang dapat dipakai
games/alphabet-adventure/
  index.html, game.css, game.js, config.js
  components/                          # alphabet, audio, mascot, navigasi, animasi, progres
  data/alphabet.json
  data/audio-manifest.json
docs/                                   # lisensi, status aset, panduan pengembangan
scripts/validate-assets.mjs
```

## Menambahkan aset

- **Ekspresi Phoebicubi:** 12 ekspresi sudah dipetakan di `games/alphabet-adventure/components/mascot.js`; PNG sumber disimpan tanpa perubahan dan game memakai WebP transparan 512×512 agar lebih ringan. Mood permainan memilih senang, bingung, tertawa, dan ekspresi lain. Bila varian tidak dapat dimuat, maskot SVG fallback digunakan.
- **Musik latar:** tambahkan file lokal yang legal ke `assets/audio/background-music/`, lalu daftarkan nama dan path relatif di `data/audio-manifest.json`. Panggil `audio.playMusic('nama')`. Gunakan loop yang halus dan loudness yang lembut.
- **Sound effect:** tempatkan file di kategori `assets/audio/sound-effects/` yang sesuai, daftarkan di objek `soundEffects`, lalu panggil `audio.playSFX('nama')`. Audio manager tidak memerlukan perubahan untuk nama SFX baru.
- **Suara hewan baru:** simpan rekaman asli yang izin penggunaannya jelas di `assets/audio/animals/<id>/<id>.mp3` (atau `.wav`); buat direktori khusus bila belum ada. Tambahkan entri `"<id>": "../../../assets/audio/animals/<id>/<id>.mp3"` ke objek `animals` pada manifest. Field `animal` pada huruf di `data/alphabet.json` memakai ID yang sama. Audio manager mengambil entri manifest, jadi tidak perlu mengubah kodenya. Catat sumber, pemilik, lisensi, durasi, dan atribusi di `docs/AUDIO-MANIFEST.md` serta `docs/ASSET-LICENSES.md`. Jangan daftarkan audio sebelum filenya benar-benar tersedia dan sah.
- **Voice-over:** masukkan rekaman maskot yang disetujui ke `assets/audio/voice-over/`, daftarkan dalam `voiceOver` dan panggil `audio.playVoice('id')`. `voiceOver` kosong sampai rekaman disediakan.
- **Huruf:** tambahkan/ubah objek huruf di `data/alphabet.json` (`letter`, `word`, `emoji`, dan opsional `animal`/`sound`). Untuk alfabet Indonesia A–Z, tetap pertahankan 26 huruf dan urutan. Ilustrasi kata saat ini menggunakan emoji sistem, bukan 26 berkas gambar lokal.

## Audio dan aset

Musik dan efek game yang tersedia tetap berupa berkas WAV lokal; keenam efek dan empat musik adalah **audio sintetis orisinal sederhana**, bukan rekaman hewan atau suara maskot. Game menyediakan tombol **Suara Phoebicubi** yang membuka halaman MyInstants pilihan pengguna di tab baru. Tombol tersebut membutuhkan koneksi internet dan pemutaran terjadi pada halaman MyInstants, bukan melalui AudioManager atau pemutar audio internal game. Belum ada direct URL berkas audio yang diverifikasi, sehingga audio tidak di-hotlink sebagai sumber `<audio>` dan tidak didaftarkan sebagai voice-over. Aset hewan serta voice-over lokal lain tetap belum tersedia. Musik lokal mulai setelah interaksi pertama, mempunyai kontrol volume kanal di AudioManager, dan direndahkan saat voice/hewan prioritas lebih tinggi dimainkan.

Lihat [laporan audio](docs/AUDIO-MANIFEST.md), [lisensi aset](docs/ASSET-LICENSES.md), dan [panduan development](docs/DEVELOPMENT.md). Periksa berkas lokal dengan:

```sh
node scripts/validate-assets.mjs
```

Opsi `--strict` memberi exit code gagal jika daftar aset hewan wajib belum lengkap; untuk checkout ini hal tersebut **memang diperkirakan gagal** karena rekaman hewan belum tersedia.
