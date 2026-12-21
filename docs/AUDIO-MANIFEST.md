# Laporan audio dan manifest

## ABC Learning Adventure

Dua background instrumental original berformat MP3 runtime tersedia: `assets/audio/abc-learning/background/abc-background.mp3` dan `vowel-background.mp3`, masing-masing beserta WAV PCM sumber. Delapan efek nonverbal original tersedia sebagai MP3 runtime dan WAV sumber di `assets/audio/abc-learning/effects/`: `letter-pop`, `letter-appear`, `letter-bounce`, `magic-sparkle`, `soft-chime`, `button-tap`, `vowel-glow`, `syllable-merge`.

**Belum ada voice clip Piper lokal:** 0/82 WAV (5 vokal, 26 nama alfabet, 25 suku kata, 26 contoh kata). Tersedia script `scripts/generate-abc-tts.py` untuk model lokal yang diberikan secara sah, tetapi tidak mengunduh model dan output wajib didengar/diperbaiki. **Fonem murni: 0/4**; fonem tidak disamarkan sebagai nama huruf. Runtime memakai Browser Speech API `id-ID` bila tersedia. Kualitas/ketersediaan suara berbeda menurut browser/OS. Dua lirik original ditampilkan dan dibacakan oleh voice perangkat, bukan dinyanyikan.

Sumber, lisensi, dan status lengkap: `games/abc-learning/audio-sources/SOURCES.md` dan `LICENSES.md`.

## Balloon Adventure

`js/audio.js` memakai musik MP3 lokal `assets/audio/background/balloon-background.mp3` untuk loop lembut 12,3 detik. WAV PCM sumber sintesisnya juga disimpan sebagai `assets/audio/background/balloon-background.wav`.

Sepuluh SFX lokal di `assets/audio/effects/` adalah: `balloon-appear.wav`, `balloon-whoosh.wav`, `soft-wind.wav`, `balloon-boing.wav`, `balloon-pop.wav`, `star-sparkle.wav`, `heart-chime.wav`, `rainbow-shimmer.wav`, `bubble-touch.wav`, dan `balloon-bounce.wav`. SFX durasinya pendek (sekitar 0,12–0,58 detik), PCM WAV 22.050 Hz mono 16-bit, dibuat sintetis khusus untuk interaksi ini; bukan rekaman suara Phoebe.

Audio asli Phoebe memakai URL MP3 yang diberikan pengguna sebagai fallback online: `https://www.myinstants.com/media/sounds/phoebechubby.mp3`. Audio Manager memeriksa file lokal `assets/audio/phoebe/phoebechubby.mp3` menggunakan HEAD terlebih dahulu. Jika file tersedia, ia menjadi sumber utama; jika tidak, game mencoba URL online. **File Phoebe lokal belum tersedia**, dan pemutaran URL online tidak dapat diuji dari sandbox ini. Jika remote gagal, game berlanjut tanpa suara maskot. Satu instance audio dipakai ulang dengan cooldown; audio dipicu saat sentuhan pertama, pop, balon spesial, atau swipe yang mendorong banyak balon—bukan setiap swipe.

## Feeding Time

`games/feeding-time/js/audio.js` memakai musik lokal `assets/audio/background-music/learning.wav` berulang pada volume lembut. Delapan efek `assets/audio/effects/` dari game ini adalah `water-splash.wav`, `soft-pop.wav`, `food-plop.wav`, `fish-munch.wav`, `underwater-bubbles.wav`, `happy-bubbles.wav`, `water-ripple.wav`, dan `bubble-pop.wav`.

## Alphabet Adventure

Manifest lokal lama ada di `games/alphabet-adventure/data/audio-manifest.json`. Isinya empat background tracks dan enam SFX WAV PCM yang telah ada sebelumnya.

| Aset                                                        | Kategori                                  | Durasi ± | Format / sumber    | Status   |
| ----------------------------------------------------------- | ----------------------------------------- | -------: | ------------------ | -------- |
| `assets/audio/background-music/home.wav`                    | Musik beranda                             | 12,3 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/background-music/learning.wav`                | Musik belajar (juga dipakai Feeding Time) | 11,7 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/background-music/adventure.wav`               | Musik petualangan                         | 10,9 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/background-music/celebration.wav`             | Musik perayaan                            |  9,8 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/sound-effects/interaction/tap.wav`            | Interaksi                                 | 0,09 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/sound-effects/interaction/pop.wav`            | Interaksi                                 | 0,18 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/sound-effects/interaction/sparkle.wav`        | Sparkle                                   | 0,38 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/sound-effects/success/success.wav`            | Keberhasilan                              | 0,60 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/sound-effects/failure/soft-try-again.wav`     | Coba lagi lembut                          | 0,35 dtk | WAV sintetis lokal | Tersedia |
| `assets/audio/sound-effects/transition/page-transition.wav` | Transisi                                  | 0,24 dtk | WAV sintetis lokal | Tersedia |

## Ringkasan dan aset yang belum tersedia

Repository kini berisi **50 file audio fisik** yang terhitung pada game utama: 4 background lama, 6 SFX Alphabet Adventure, 8 SFX Feeding Time, 10 SFX Balloon Adventure + 2 berkas musiknya, serta 8 SFX ABC Learning Adventure + 2 berkas musiknya; setiap musik/SFX ABC memiliki WAV sumber dan MP3 runtime (20 file). Bank TTS dan suara fonem belum ada; suara Phoebe lokal juga belum tersedia. Audio sintetis adalah musik instrumental/SFX nonverbal, bukan rekaman suara atau nyanyian.

- **Phoebe Chubby:** file lokal `assets/audio/phoebe/phoebechubby.mp3` belum ada; sumber MP3 remote adalah fallback best-effort.
- **Suara hewan natural:** 0/18 tersedia untuk Alphabet Adventure.
- **Voice-over lokal Alphabet:** belum tersedia.
- Daftar efek legacy yang belum tersedia untuk Alphabet Adventure: `bubble`, `boing`, `celebration`, `stars`, `applause`, `soft-notification`, `mascot-laugh`, `mascot-happy`, `mascot-surprised`, `mascot-greeting`, `button-click`, `next-page`. Balloon Adventure punya SFX terpisah dan semua sepuluh file lokalnya tercantum di atas.

Semua audio lokal yang baru dibuat menggunakan osilator/noise sintetis programatik, bukan sampling sumber online. Hak penggunaan suara maskot online harus dipastikan sebelum rilis publik.
