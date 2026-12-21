# Panduan development

## Struktur dan rute

- `index.html` adalah beranda statis dengan tautan hanya ke dua permainan aktif.
- `games/balloon-adventure/` dan `games/feeding-time/` adalah permainan mandiri dengan entrypoint HTML dan modul JavaScript masing-masing.
- `js/game-navigation.js` berbagi perilaku tombol kembali/beranda; `css/game-nav.css` mengatur tampilannya.
- `assets/mascot/expressions/optimized/` menyimpan ekspresi Phoebe WebP yang digunakan kedua game.

Semua URL aset dan modul menggunakan path relatif, sehingga cocok untuk dibuka di bawah path GitHub Pages `/gmz/`. Kedua Canvas menyesuaikan area portrait ponsel dan world width landscape agar mengisi layar PC tanpa letterbox besar. Pointer Events mendukung sentuhan, mouse, dan trackpad; keyboard bukan syarat bermain. Pengunjung hanya perlu browser modern; Python/server backend tidak diperlukan. Server statis lokal hanya opsi development. Contoh dengan Node.js: `npx serve .` (atau `python3 -m http.server 8000` bila Python telah tersedia).

## Balloon Adventure

- `games/balloon-adventure/js/game.js`: loop animasi Canvas, sentuhan/usapan, balon dan momen Phoebe ikut terbang.
- `js/phoebe.js`: ekspresi, lambaian, animasi naik/melayang/jatuh dan mendarat.
- `js/balloon.js`, `js/interaction.js`, `js/scene.js`: objek balon, input ramah sentuhan, dan gambar taman.
- Phoebe ikut misi mengumpulkan balon bintang; progres tampil pada HUD. Saat misi selesai, Phoebe terbang dan merayakan. Ekspresi kaget, gerak membesar, halo bintang, dan efek audio lokal menandai momen penting.
- Sebanyak 30 balon tersedia saat awal; spawner otomatis menambah hingga target 36 (batas keras 40). Kecepatan naik per misi. Bom meledak saat diklik dan menampilkan overlay gelap yang memudar kembali; bom yang melayang jauh dihapus oleh batas atas. Tidak ada hitung mundur, progres yang hilang, atau game-over.

## Feeding Time

- `games/feeding-time/js/game.js`: loop kolam, input sentuh, camilan, ikan dan reaksi Phoebe.
- `js/fish.js`, `js/phoebe.js`, `js/scene.js`: perilaku ikan, animasi ekspresi, dan gambar kolam.
- Setiap beberapa camilan, satu camilan bintang memantik reaksi kejutan; saat dimakan, Phoebe dan ikan ikut merayakan.
- Kolam memiliki populasi 20 ikan dengan warna keadaan: terang = kenyang (tidak mengejar makanan), redup = lapar (mengejar perlahan), gelap = sangat lapar (mengejar cepat). Ikan berubah dari kenyang menjadi lapar lalu sangat lapar; jika dibiarkan sangat lapar selama 18 detik, ikan akan mati dan kembali setelah jeda enam detik.
- HUD menampilkan progres memberi makan seluruh 20 ikan dan legenda warna. Ikan yang mati sementara tidak mengurangi target populasi; camilan bintang memberi reaksi kaget dan satu putaran lengkap membuat Phoebe dan ikan bergoyang merayakan.
- Interaksi utama berupa sentuhan pada air; game tidak mensyaratkan keyboard, drag presisi, kuis, skor, hitung mundur, atau game-over.

## Audio dan lisensi

Audio musik dan efek yang tersedia adalah file lokal sintetis nonverbal. Audio eksternal Phoebe bersifat best-effort; bisa tidak tersedia, dan hak pemutaran/distribusinya belum diverifikasi. Tidak ada klaim tentang rekaman lokal yang belum diperiksa. Lihat `docs/AUDIO-MANIFEST.md` dan `docs/ASSET-LICENSES.md` untuk inventaris dan batas izin aset.

## Pemeriksaan

```sh
node scripts/validate-assets.mjs
```

Lalu jalankan `node --check` untuk modul JS dan smoke test HTTP atas `/`, `/games/balloon-adventure/index.html`, `/games/feeding-time/index.html`, serta aset yang dirujuk. Pastikan dua halaman game tetap dapat dimuat langsung, tanpa bergantung pada riwayat halaman sebelumnya.
