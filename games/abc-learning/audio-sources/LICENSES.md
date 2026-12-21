# Lisensi aset — ABC Learning Adventure

Tanggal pencatatan: 21 Desember 2026.

| Aset / alat                                    | Lisensi yang diketahui                                               | Kepastian dan syarat                                                                                                                                                                                                                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ekspresi Phoebe PNG/WebP                       | Aset yang diberikan pengguna; lisensi independen tidak diverifikasi  | Pertahankan desain karakter dan pastikan hak distribusi sebelum rilis publik.                                                                                                                                                                                                               |
| Background WAV/MP3 dan SFX WAV/MP3 game ABC    | Komposisi dan efek sintetis nonverbal yang dibuat lokal untuk proyek | Bukan sampling audio eksternal. MP3 dibuat dari WAV lokal memakai encoder `@breezystack/lamejs` 1.2.7 yang berlisensi LGPL-3.0; encoder development tidak menjadi dependensi runtime. Distribusi audio hasil encode tidak diasumsikan sebagai distribusi encoder. WAV menjadi sumber utama. |
| Piper Indonesian Q8 ONNX yang dirujuk pengguna | Pengguna menyebut lisensi upstream MIT                               | Belum diunduh atau diperiksa langsung; lisensi voice/model dan lisensi paket `piper-tts`, eSpeak NG, phonemizer, serta dependensinya tetap harus diperiksa satu per satu sebelum menghasilkan atau mendistribusikan audio.                                                                  |
| Chatterbox Indonesian alternatif               | Pengguna menyebut model card Apache-2.0                              | Tidak dipakai; hardware, model card, dan semua dependensi belum diperiksa.                                                                                                                                                                                                                  |
| Web Speech API                                 | Ketentuan browser dan sistem operasi yang menyediakan voice          | Tidak ada voice model platform yang disalin ke repository. Kualitas/voice Indonesia tidak dijamin.                                                                                                                                                                                          |
| Audio Phoebe dari MyInstants                   | Lisensi dan hak distribusi belum diverifikasi                        | Tidak disimpan dalam repository. URL hanya fallback runtime yang diberikan pengguna; gunakan hanya dengan izin.                                                                                                                                                                             |
| Referensi Wikimedia / Lingua Libre             | Lisensi per item (mis. CC0, Public Domain, CC BY)                    | Belum ada file dari sumber tersebut yang diunduh atau digunakan. Periksa halaman lisensi masing-masing item dan simpan atribusi sebelum mengambil aset.                                                                                                                                     |

## Keterbatasan audio yang diketahui

- Tidak ada klip lokal suara TTS alfabet, vokal, kata, atau suku kata pada checkout ini.
- Tidak ada klip fonem murni untuk konsonan; suara nama huruf tidak boleh dianggap sebagai fonem.
- Lirik dua lagu adalah teks original. Runtime membacakan lirik memakai voice `id-ID` yang tersedia di browser; bukan rekaman nyanyian.
- Musik original tersedia sebagai MP3 runtime dan WAV sumber. Efek original tersedia sebagai MP3 runtime dan WAV sumber.

Lihat [SOURCES.md](./SOURCES.md) untuk sumber, tanggal, perubahan, dan lokasi file.
