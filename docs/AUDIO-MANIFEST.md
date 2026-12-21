# Laporan audio dan manifest

Repository kini memiliki 18 berkas audio lokal: 4 musik latar lama, 6 efek untuk Alphabet Adventure, dan 8 efek baru Feeding Time. Musik dan efek WAV yang dibuat untuk fondasi game adalah sintetis sederhana, bukan rekaman natural atau suara Phoebe.

## Phoebe Chubby: Feeding Time!

`js/audio.js` memutar `assets/audio/background-music/learning.wav` berulang dengan volume 25% serta delapan efek lokal: splash air, pop, plop makanan, munch ikan, bubbles bawah air, happy bubbles, ripple, dan bubble pop. SFX dibatasi maksimal dua efek bersamaan.

Suara asli memakai URL MP3 yang diberikan pengguna sebagai fallback online: `https://www.myinstants.com/media/sounds/phoebechubby.mp3`. Kode mencoba path lokal `assets/audio/phoebe/phoebechubby.mp3` terlebih dahulu dan beralih ke URL MP3 jika file lokal gagal. Berkas lokal **belum tersedia** karena tidak dapat diunduh dari sesi ini; suara remote tidak diverifikasi atau disimpan di repository. Satu instance audio dipakai ulang, dimulai oleh sentuhan pertama, diredam saat tidak tersedia, dan dipanggil saat sentuhan pertama serta saat ikan makan (dengan antrean/cooldown agar tidak bertumpuk). Game tetap jalan tanpa jaringan.

## Alphabet Adventure

Audio manifest Alphabet Adventure berada di `games/alphabet-adventure/data/audio-manifest.json`, dengan path yang relatif terhadap manifest. Aset yang tercantum masih lokal dan format WAV PCM 22,050 Hz, mono, 16-bit. Daftar berikut berisi seluruh audio fisik di repository.

## Berkas fisik yang tersedia

| Nama file                                                   | Kategori               | Durasi (±) | Format  | Sumber / lisensi                                 | Status              |
| ----------------------------------------------------------- | ---------------------- | ---------: | ------- | ------------------------------------------------ | ------------------- |
| `assets/audio/background-music/home.wav`                    | Musik halaman utama    |   12.3 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/background-music/learning.wav`                | Musik belajar          |   11.7 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/background-music/adventure.wav`               | Musik petualangan      |   10.9 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/background-music/celebration.wav`             | Musik perayaan         |    9.8 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/sound-effects/interaction/tap.wav`            | Interaksi              |   0.09 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/sound-effects/interaction/pop.wav`            | Interaksi              |   0.18 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/sound-effects/interaction/sparkle.wav`        | Interaksi/keberhasilan |   0.38 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/sound-effects/success/success.wav`            | Keberhasilan           |   0.60 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/sound-effects/failure/soft-try-again.wav`     | Coba lagi yang lembut  |   0.35 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |
| `assets/audio/sound-effects/transition/page-transition.wav` | Transisi/navigasi      |   0.24 dtk | WAV PCM | Sintetis orisinal proyek; tanpa sumber eksternal | Tersedia, tercantum |

Jumlah pada tabel Alphabet Adventure di atas: **10 berkas fisik audio**. Tambahan Feeding Time: **8 efek suara WAV** di `assets/audio/effects/` (semuanya PCM 22,050 Hz mono 16-bit, sintetis lokal): `water-splash.wav` (~0.34 dtk), `soft-pop.wav` (~0.16 dtk), `food-plop.wav` (~0.24 dtk), `fish-munch.wav` (~0.34 dtk), `underwater-bubbles.wav` (~0.42 dtk), `happy-bubbles.wav` (~0.48 dtk), `water-ripple.wav` (~0.32 dtk), dan `bubble-pop.wav` (~0.12 dtk). Total fisik repository: **18 file audio (4 musik + 14 efek)**. Suara Phoebe lokal masih missing; fallback MP3 online sudah diatur.

## Aset wajib yang masih hilang

**Rekaman hewan natural: 0/18.** Belum tersedia: `cow.mp3`, `cat.mp3`, `elephant.mp3`, `tiger.mp3`, `sheep.mp3`, `chicken.mp3`, `duck.mp3`, `bee.mp3`, `snake.mp3`, `zebra.mp3`, `gecko.mp3`, `horse.mp3`, `lion.mp3`, `bird.mp3`, `frog.mp3`, `dog.mp3`, `goat.mp3`, `monkey.mp3`. Aset tidak didaftarkan ke manifest sampai sumber, izin, kualitas, dan file fisiknya terverifikasi. Termasuk suara yang akan menjadi bagian alfabet, seperti kucing, gajah, domba, lebah, ular, sapi, dan zebra.

**Efek suara yang masih hilang (12):** `bubble`, `boing`, `celebration`, `stars`, `applause`, `soft-notification`, `mascot-laugh`, `mascot-happy`, `mascot-surprised`, `mascot-greeting`, `button-click`, `next-page`.

**Voice-over lokal:** belum ada file. Feeding Time menggunakan URL MP3 Phoebe yang ditentukan pengguna sebagai fallback runtime; kualitas, hak penggunaan, dan ketersediaannya belum diverifikasi dari sesi ini. Audio Alphabet Adventure belum berisi rekaman maskot.

## Atribusi

Audio remote Phoebe menggunakan URL MP3 yang diberikan pengguna; pemakaian runtime eksternal ini tetap tergantung ketersediaan situs dan jaringan, dan lisensinya perlu dipastikan sebelum rilis publik. Semua efek dan musik lokal dibuat dari osilator/nada sintesis programatik sederhana (bukan sampling dari sumber online).
