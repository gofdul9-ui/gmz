# Panduan development

## Entrypoints dan game

- Root `index.html` menampilkan halaman pemilih; kartu membuka empat game dari path masing-masing dan tombol kembali browser kembali ke pemilih.
- `games/abc-learning/` berisi pengalaman literacy A–Z; `js/main.js` mengatur lima aktivitas dan Pointer Events.
- `games/balloon-adventure/` adalah salinan mandiri Balloon Adventure; modul asli/asset root yang dibuat sebelumnya tetap dipertahankan.
- `games/feeding-time/` dan `games/alphabet-adventure/` tetap terpisah.

## ABC Learning Adventure

- `js/alphabet.js`, `vowels.js`, `phonics.js`, dan `syllables.js`: data/panel vokal, A–Z, bunyi huruf, serta kombinasi B/M/P/K/S.
- `js/audio.js`: satu antrean guru untuk mencegah voice tumpang-tindih, MP3 musik/SFX lokal, dan fallback Browser Speech API dengan tag `id-ID`.
- `js/phoebe.js`: ekspresi user-supplied lokal, idle/kedip, dan reaksi.
- `js/interaction.js`: Pointer Events satu-jari, swipe untuk berpindah aktivitas dan memberi goyangan ringan pada balok.
- `css/style.css`, `css/animations.css`: viewport mobile, lima panel tanpa scroll, dan balok huruf CSS bergradasi.
- `data/alphabet.json`: 26 huruf, nama Indonesia dan contoh kata.

Audio manager memakai file lokal jika tersedia. Pada checkout ini belum ada audio lokal ujaran Piper (0/82) atau fonem (0/4); untuk teks spoken runtime mencoba Web Speech API dengan bahasa Indonesia, yang kualitas/voice-nya bergantung perangkat. Klip fonem tidak disintesis dari nama huruf. Lirik lagu original dibaca, bukan dinyanyikan, karena belum ada rekaman/mesin singing yang ditinjau.

## Membuat dan memvalidasi audio

WAV musik/SFX original dapat dibuat dengan `python3 scripts/generate-abc-music.py` dan `python3 scripts/generate-abc-sfx.py`; WAV sumber dan MP3 runtime sudah disertakan. Piper script tidak mengunduh model: `python3 scripts/generate-abc-tts.py --model <local.onnx> --config <local.json>`. Perlu instalasi Piper/eSpeak NG dan model lokal yang sah. Script menghasilkan WAV ujaran yang belum tervalidasi; dengarkan dan koreksi setiap file sebelum distribusi.

Validasi: `node scripts/validate-assets.mjs`; sintaks: `node --check` pada setiap modul. Untuk HTTP smoke test jalankan `python3 -m http.server 8000`, lalu periksa `/`, `/games/abc-learning/index.html`, `/games/balloon-adventure/index.html`, `/games/feeding-time/index.html`, dan `/games/alphabet-adventure/index.html` beserta asetnya.

## Batas lisensi

Detail model/TTS dan SFX di `games/abc-learning/audio-sources/SOURCES.md` serta `LICENSES.md`. Model Piper yang ditautkan pengguna belum diunduh dan lisensinya belum diverifikasi. Aset Phoebe disediakan pengguna; distribusi karakter/audio eksternal membutuhkan izin masing-masing. Musik/SFX dihasilkan lokal tanpa sampling.
