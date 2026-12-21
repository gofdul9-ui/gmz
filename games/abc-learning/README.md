# Phoebe Chubby: ABC Learning Adventure

Game mobile-first lima panel: vokal (panel awal), alfabet A–Z, bunyi huruf, 25 suku kata, dan dua panel lirik/lagu. Navigasi swipe kiri/kanan atau setelah 52 detik tanpa sentuhan; sentuh balok untuk audio/animasi. Game utama dimulai dari root `index.html` yang mengarah ke halaman ini.

Jalankan melalui HTTP, misalnya `python3 -m http.server 8000` dari root repository.

## Catatan audio penting

- Background instrumental dan delapan efek nonverbal lokal tersedia dalam MP3 beserta WAV sumber.
- Bank ujaran Piper lokal belum disertakan: saat ini 0/82 klip. Browser Speech API `id-ID` adalah fallback perangkat, bukan jaminan voice atau kualitas.
- Bunyi fonem murni belum tersedia (0/4). UI menunjukkan simbol fonem; game hanya memutar nama huruf ketika klip fonem tidak ada dan tidak membuat bunyi palsu.
- Lirik original dibacakan voice perangkat, bukan dinyanyikan.
- Audio Phoebe lokal belum tersedia; URL eksternal yang diberikan pengguna best-effort, tidak diverifikasi lisensi/ketersediaannya.

Lihat `audio-sources/SOURCES.md` dan `audio-sources/LICENSES.md`. Generator TTS membutuhkan model ONNX Piper yang diperoleh terpisah secara legal; script tidak mengunduh atau meninjau hasil secara otomatis.
