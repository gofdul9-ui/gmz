# Phoebe Chubby — Game collection

Root `index.html` membuka halaman pemilih empat game, tanpa redirect otomatis. Pilih kartu **ABC Learning Adventure**, **Balloon Adventure**, **Feeding Time**, atau **Alphabet Adventure** untuk masuk ke game. Tombol kembali browser membawa pengguna ke pemilih. Di dalam ABC, navigasi aktivitas dilakukan dengan swipe horizontal; layar juga bergerak ke aktivitas selanjutnya secara perlahan setelah sekitar 52 detik tanpa sentuhan.

## Jalankan lokal

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000/`. Browser harus mendukung ES Modules, Pointer Events, dan canvas tidak diperlukan untuk ABC. `file://` tidak didukung.

## Game

- **ABC Learning Adventure**: `games/abc-learning/index.html`. Lima aktivitas: vokal A I U E O, alfabet A–Z, pengenalan fonem, 25 suku kata, dan dua lagu berlirik original.
- **Balloon Adventure**: `games/balloon-adventure/index.html`.
- **Feeding Time**: `games/feeding-time/index.html`.
- **Alphabet Adventure** (game terdahulu): `games/alphabet-adventure/index.html`.

Semua game tetap dalam repository. Halaman root hanya menjadi pemilih dan masing-masing game memiliki URL/path independen.

## ABC Learning Adventure

`games/abc-learning/js/` berisi `main.js`, `alphabet.js`, `vowels.js`, `phonics.js`, `syllables.js`, `animations.js`, `audio.js`, `phoebe.js`, dan `interaction.js`. CSS dipisah menjadi `css/style.css` dan `css/animations.css`. Data alfabet 26 huruf ada di `data/alphabet.json`.

- Mulai dari vokal dengan lima balok besar; semua A–Z bisa disentuh pada grid 6×5.
- Mode fonem menampilkan B, M, S, K dan simbol `/b/`, `/m/`, `/s/`, `/k/`; ia hanya memutar klip fonem lokal bila klip tersedia. Tidak mengganti fonem dengan nama huruf yang dapat menambahkan vokal.
- Grid suku kata B/M/P/K/S × A/I/U/E/O memicu audio, animasi gabung, dan contoh objek.
- Phoebe memakai ekspresi WebP lokal, idle, kedip, dan reaksi; sentuhan maskot dapat memicu suara best-effort.
- Swipe satu jari mengubah aktivitas; sentuhan kartu memilih materi. Tidak ada skor, kuis, keyboard, scrolling, atau tombol Play.
- Musik instrumental baru tersedia sebagai MP3 lokal looping; delapan efek nonverbal juga tersedia MP3 lokal dengan WAV sumber.

### Batasan suara yang perlu diketahui

**Belum ada rekaman TTS Piper lokal.** Model yang diminta pengguna dari Hugging Face tidak diunduh dari sandbox ini, jadi 0/82 klip lokal untuk vokal, nama huruf, contoh kata, dan suku kata. Runtime menggunakan Web Speech API `id-ID` pada browser/OS sebagai fallback; keberadaan voice dan kualitasnya berbeda per perangkat dan belum diuji di browser target. Audio fonem murni 0/4 agar tidak menyesatkan dengan pengucapan nama huruf. Lirik lagu original dibacakan oleh voice perangkat, bukan dinyanyikan.

Audio Phoebe lokal juga belum tersedia; URL MyInstants yang pengguna berikan dipakai hanya sebagai fallback best-effort. Hak audio online belum diverifikasi. Musik dan efek game ABC adalah audio sintetis nonverbal original, bukan rekaman suara atau nyanyian.

Untuk menghasilkan bank suara lokal setelah model Piper didapat secara sah, jalankan:

```sh
python3 scripts/generate-abc-tts.py --model /path/to/id_ID-news_tts-medium-q8.onnx --config /path/to/id_ID-news_tts-medium-q8.onnx.json
```

Script menghasilkan WAV lokal tetapi **tidak mengunduh model**. Dengarkan dan koreksi setiap vokal/nama/kata/suku kata sebelum rilis. Ia sengaja tidak menghasilkan klip konsonan murni. Petunjuk sumber dan status lisensi ada di `games/abc-learning/audio-sources/`.

## Generator musik dan SFX

```sh
python3 scripts/generate-abc-music.py
python3 scripts/generate-abc-sfx.py
```

Keduanya menulis WAV sumber yang sudah disertakan. File MP3 runtime dibangun lokal dari sumber WAV. Generator tidak memakai sampel eksternal.

## Validasi

```sh
node scripts/validate-assets.mjs
```

Jalankan juga `node --check` pada modul JS dan smoke test halaman dari server HTTP. Validator menghitung aset ABC, memeriksa header MP3/WAV, dan melaporkan bank TTS/fonem yang masih kosong. Atribusi dan batas lisensi tercatat di `games/abc-learning/audio-sources/SOURCES.md` dan `LICENSES.md`, serta `docs/` untuk game lain.
