# Panduan development

## Feeding Time architecture

- `index.html`: game langsung berjalan, tanpa pilihan mode/menu.
- `css/style.css`: viewport penuh dan interaksi touch tanpa scrolling.
- `js/game.js`: loop frame, layout responsif 9:16, perilaku sandbox dan audio/event wiring.
- `js/scene.js`: langit, kolam, air, tumbuhan, partikel, serta painter scene Canvas.
- `js/fish.js`: state ikan `hungry → approach → eating → full → hungry`, gerak lembut dan respons swipe.
- `js/phoebe.js`: memuat ekspresi lokal transparan, idle bob/blink dan fallback SVG.
- `js/interaction.js`: Pointer Events dengan pointer capture; tap pendek, swipe, pointercancel, dan context-menu dicegah.
- `js/audio.js`: musik lokal loop, delapan SFX, satu instance voice Phoebe, volume moderat, cooldown/queue, serta fallback URL remote.

## Menjalankan dan memvalidasi

Dari root jalankan `python3 -m http.server 8000`, lalu buka halaman root. ES Modules membutuhkan HTTP, sehingga `file://` bukan cara uji yang didukung. Tidak ada framework, CDN, font online, atau library eksternal.

Jalankan `node scripts/validate-assets.mjs` untuk validasi berkas audio dan gambar. Uji manual di smartphone portrait: tap di berbagai area (juga area di luar kolam), swipe pendek/panjang, putar audio setelah tap pertama, orientasi landscape, dan browser offline. Tes `node --check` dapat memeriksa sintaks tiap modul.

## Audio dan batasan sumber

SFX dan musik dibaca dari path lokal. Satu MP3 Phoebe online fallback ada di `js/audio.js`; audio elemen dipakai ulang dan suara maskot tidak boleh bertumpuk. Jika file lokal `assets/audio/phoebe/phoebechubby.mp3` tersedia, Audio Manager sudah mencoba file itu terlebih dahulu sebelum menggunakan URL fallback. Untuk distribusi publik, verifikasi izin sumber online dan file lokal.

## Game terdahulu

Game **Phoebicubi Alphabet Adventure** tetap ada pada `games/alphabet-adventure/`; Feeding Time adalah pengalaman utama pada root. Data audio dan dokumentasi aset hewan dari proyek alfabet dipertahankan.
