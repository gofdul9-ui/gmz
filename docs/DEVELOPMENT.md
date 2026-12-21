# Panduan development

## Struktur modul

- `game.js`: inisialisasi, perpindahan mode, interaksi dan integrasi modul.
- `config.js`: path modul/data dan pengaturan kanal audio.
- `components/audio-manager.js`: pemutaran lokal, preload, loading/error events, volume kanal, mute, prioritas dan musik yang duck saat suara prioritas lebih tinggi.
- `components/alphabet.js`: render huruf satu per satu dan papan A–Z.
- `components/navigation.js`: tab, tombol sebelumnya/berikutnya dan swipe horizontal.
- `components/mascot.js`: ilustrasi sementara dan reaksi sederhana.
- `components/animation.js`: konfeti dan animasi objek.
- `components/progress.js`: progres pembelajaran via `localStorage`.
- `data/alphabet.json`: kosakata, emoji, dan ID opsional untuk audio hewan.
- `data/audio-manifest.json`: hanya path audio lokal yang saat ini benar-benar ada.

## Menjalankan dan menguji

Jalankan server HTTP lokal dari root repository (`python3 -m http.server 8000`) lalu buka beranda. Hindari `file://`, karena browser umumnya memblokir pemuatan ES Modules dan JSON lokal dari origin file. Tak ada framework, paket npm, CDN, atau layanan runtime eksternal.

Jalankan pemeriksa aset dengan `node scripts/validate-assets.mjs`. Pemeriksaan standar memvalidasi referensi manifest, header WAV, dan ilustrasi maskot yang ditemukan. `--strict` mengembalikan status gagal jika rekaman hewan wajib masih belum disediakan, sebagaimana keadaan repository sekarang.

## Aturan audio

Panggil `preloadAudio()` saat startup; pemutaran baru diminta sesudah gesture pertama agar aturan autoplay browser dipatuhi. URL manifest di-resolve terhadap URL manifest, bukan origin pihak ketiga. Jangan menambahkan URL remote ke manifest. `playAnimalSound(id)` dan `playVoice(id)` aman ketika berkas tidak ada; event `missing` memungkinkan UI memberi tahu orang tua. Suara dengan prioritas lebih rendah dihentikan saat kanal prioritas lebih tinggi dimainkan; musik latar direndahkan selama voice/hewan aktif. Volume kanal terpisah diatur melalui `setMusicVolume`, `setSFXVolume`, `setVoiceVolume`, dan `setAnimalVolume`.

Untuk mengukur duration berkas saat manifest audio berkembang, gunakan `ffprobe` jika tersedia atau metadata decoder audio lokal. Pastikan file ada dan dapat dibaca browser sebelum manifest diperbarui; catat lisensi/atribusi. Periksa seluruh aset dengan validator sebelum rilis.

## Pertimbangan produksi

Game adalah fondasi fungsional, namun konten audio dan ilustrasi yang hilang sengaja tidak disamarkan. Rekaman hewan/voice-over, mascot resmi beserta ekspresi, dan ilustrasi objek lokal perlu melalui proses akuisisi atau produksi berlisensi sebelum disebut siap rilis. Uji di telepon/tablet target, terutama ukuran sentuh, pengucapan bahasa Indonesia, volume aman, serta dukungan browser offline.
