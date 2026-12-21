# Laporan audio dan manifest

**Hasil inspeksi:** tidak ada aset audio pada repository awal. Audio fisik yang tersedia sekarang adalah hasil nada/musik sintetis lokal buatan khusus untuk interaksi game. Tidak ada file audio hasil unduhan online, dan tidak ada rekaman natural yang ditandai seolah sudah tersedia.

Semua runtime audio tersedia pada `games/alphabet-adventure/data/audio-manifest.json`. Path manifest bersifat relatif ke berkas JSON, seluruh file yang tercantum berada di dalam repository. Audio: 22,050 Hz, mono, PCM WAV 16-bit; format browser umum. Musik berdurasi pendek dan berulang; efek hanya nada pendek.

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

Jumlah sekarang: **10 berkas fisik audio: 4 musik latar + 6 efek suara.** Tidak ada file yang dibuat untuk menyamar sebagai aset yang hilang.

## Aset wajib yang masih hilang

**Rekaman hewan natural: 0/18.** Belum tersedia: `cow.mp3`, `cat.mp3`, `elephant.mp3`, `tiger.mp3`, `sheep.mp3`, `chicken.mp3`, `duck.mp3`, `bee.mp3`, `snake.mp3`, `zebra.mp3`, `gecko.mp3`, `horse.mp3`, `lion.mp3`, `bird.mp3`, `frog.mp3`, `dog.mp3`, `goat.mp3`, `monkey.mp3`. Aset tidak didaftarkan ke manifest sampai sumber, izin, kualitas, dan file fisiknya terverifikasi. Termasuk suara yang akan menjadi bagian alfabet, seperti kucing, gajah, domba, lebah, ular, sapi, dan zebra.

**Efek suara yang masih hilang (12):** `bubble`, `boing`, `celebration`, `stars`, `applause`, `soft-notification`, `mascot-laugh`, `mascot-happy`, `mascot-surprised`, `mascot-greeting`, `button-click`, `next-page`.

**Voice-over:** belum ada file. Daftar rekaman untuk produksi: sapaan Phoebicubi; nama huruf A–Z; nama benda A–Z; instruksi setiap mode; pujian seperti “Hebat!” dan dukungan seperti “Coba lagi!”. Identitas suara maskot perlu disetujui sebelum rekaman; tak ada suara generik yang dipakai menggantikannya.

## Atribusi

Tidak ada rekaman eksternal di set audio saat ini sehingga tidak ada atribusi eksternal untuk dicantumkan. Audio lokal dibuat dari osilator/nada sintesis programatik sederhana (bukan sampling dari sumber online). Catat URL halaman aset dan atribusi spesifik bila aset pihak ketiga ditambahkan nanti; file harus tetap berada secara lokal untuk pemutaran offline.
