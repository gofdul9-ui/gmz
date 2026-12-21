# Phoebicubi Alphabet Adventure

Fondasi modular permainan edukasi huruf A–Z untuk anak usia dini, berbahasa Indonesia. Game menyediakan tiga kegiatan tanpa timer, hukuman, keyboard, atau drag-and-drop: **Belajar Huruf**, **Cari Huruf**, dan **Cari Gambar**. Progres huruf disimpan di `localStorage` pada perangkat pemain.

> **Status aset yang jujur:** inspeksi checkout awal menemukan hanya `README.md`; tidak ada game Phoebicubi, mascot resmi, audio, atau gambar sebelumnya. Ilustrasi kubus Phoebicubi di `assets/mascot/phoebicubi-placeholder.svg` adalah ilustrasi sementara baru yang dibuat untuk fondasi ini—bukan aset resmi yang diberikan pemilik brand. Audio hewan natural dan voice-over maskot belum tersedia. Tidak ada audio yang diunduh dari situs pihak ketiga atau dipalsukan sebagai rekaman hewan/manusia.

## Jalankan game

ES Modules dan pemuatan data JSON membutuhkan HTTP lokal. Dari root repository:

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000/` atau langsung `/games/alphabet-adventure/`. Alternatifnya gunakan ekstensi Live Server pada editor. Untuk pemakaian offline, simpan/checkout seluruh repository dan jalankan server lokal—tidak dibutuhkan koneksi internet ketika game dimainkan. Membuka `index.html` langsung sebagai `file://` tidak didukung oleh browser yang membatasi `fetch()` modul.

## Struktur proyek

```text
index.html, home.css                  # katalog/beranda proyek
README.md
assets/
  mascot/phoebicubi-placeholder.svg   # ilustrasi sementara buatan proyek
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

- **Maskot:** ganti ilustrasi sementara dengan aset brand resmi yang telah disetujui; sesuaikan `mascotAsset` di `games/alphabet-adventure/config.js`. PNG/SVG lokal dapat digunakan. Pertahankan hak aksesibilitas dan kompres ukuran gambar.
- **Ekspresi Phoebicubi:** simpan ekspresi resmi berlisensi di `assets/mascot/<nama-ekspresi>/`, dokumentasikan sumber/lisensi, lalu perluas `components/mascot.js` agar memilih ekspresi berdasarkan mood. Saat ini kode memberi reaksi dengan animasi sederhana; tidak ada set ekspresi resmi.
- **Musik latar:** tambahkan file lokal yang legal ke `assets/audio/background-music/`, lalu daftarkan nama dan path relatif di `data/audio-manifest.json`. Panggil `audio.playMusic('nama')`. Gunakan loop yang halus dan loudness yang lembut.
- **Sound effect:** tempatkan file di kategori `assets/audio/sound-effects/` yang sesuai, daftarkan di objek `soundEffects`, lalu panggil `audio.playSFX('nama')`. Audio manager tidak memerlukan perubahan untuk nama SFX baru.
- **Suara hewan baru:** simpan rekaman asli yang izin penggunaannya jelas di `assets/audio/animals/<id>/<id>.mp3` (atau `.wav`); buat direktori khusus bila belum ada. Tambahkan entri `"<id>": "../../../assets/audio/animals/<id>/<id>.mp3"` ke objek `animals` pada manifest. Field `animal` pada huruf di `data/alphabet.json` memakai ID yang sama. Audio manager mengambil entri manifest, jadi tidak perlu mengubah kodenya. Catat sumber, pemilik, lisensi, durasi, dan atribusi di `docs/AUDIO-MANIFEST.md` serta `docs/ASSET-LICENSES.md`. Jangan daftarkan audio sebelum filenya benar-benar tersedia dan sah.
- **Voice-over:** masukkan rekaman maskot yang disetujui ke `assets/audio/voice-over/`, daftarkan dalam `voiceOver` dan panggil `audio.playVoice('id')`. `voiceOver` kosong sampai rekaman disediakan.
- **Huruf:** tambahkan/ubah objek huruf di `data/alphabet.json` (`letter`, `word`, `emoji`, dan opsional `animal`/`sound`). Untuk alfabet Indonesia A–Z, tetap pertahankan 26 huruf dan urutan. Ilustrasi kata saat ini menggunakan emoji sistem, bukan 26 berkas gambar lokal.

## Audio dan aset

Aplikasi runtime hanya mereferensikan berkas lokal; tidak ada URL audio/CDN wajib dan stylesheet tidak memuat font daring. Enam efek dan empat musik yang tersedia adalah **audio sintetis orisinal sederhana** yang dibuat lokal untuk fondasi interaksi ini, bukan rekaman komersial atau rekaman natural. Format WAV dipilih agar dapat diputar langsung oleh browser tanpa codec tambahan. Audio mulai setelah interaksi pertama, mempunyai kontrol volume kanal di AudioManager, dan musik direndahkan saat voice/hewan prioritas lebih tinggi diputar. Karena rekaman hewan serta voice-over belum ada, pemanggilan aset tersebut kembali dengan aman dan game tetap berjalan.

Lihat [laporan audio](docs/AUDIO-MANIFEST.md), [lisensi aset](docs/ASSET-LICENSES.md), dan [panduan development](docs/DEVELOPMENT.md). Periksa berkas lokal dengan:

```sh
node scripts/validate-assets.mjs
```

Opsi `--strict` memberi exit code gagal jika daftar aset hewan wajib belum lengkap; untuk checkout ini hal tersebut **memang diperkirakan gagal** karena rekaman hewan belum tersedia.
