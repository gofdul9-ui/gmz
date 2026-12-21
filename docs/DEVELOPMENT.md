# Panduan development

## Struktur dan rute

- `index.html` adalah beranda statis dengan tautan hanya ke dua permainan aktif.
- `games/balloon-adventure/` dan `games/feeding-time/` adalah permainan mandiri dengan entrypoint HTML dan modul JavaScript masing-masing.
- `js/game-navigation.js` berbagi perilaku tombol kembali/beranda; `css/game-nav.css` mengatur tampilannya.
- `assets/mascot/expressions/optimized/` menyimpan ekspresi Phoebe WebP yang digunakan kedua game.

Semua URL aset dan modul menggunakan path relatif, sehingga cocok untuk dibuka di bawah path GitHub Pages `/gmz/`. Pengunjung hanya perlu browser modern; Python/server backend tidak diperlukan. Server statis lokal hanya opsi development. Contoh dengan Node.js: `npx serve .` (atau `python3 -m http.server 8000` bila Python telah tersedia).

## Balloon Adventure

- `games/balloon-adventure/js/game.js`: loop animasi Canvas, sentuhan/usapan, balon dan momen Phoebe ikut terbang.
- `js/phoebe.js`: ekspresi, lambaian, animasi naik/melayang/jatuh dan mendarat.
- `js/balloon.js`, `js/interaction.js`, `js/scene.js`: objek balon, input ramah sentuhan, dan gambar taman.
- Phoebe bergabung setelah beberapa balon disentuh atau ketika balon didorong bersama-sama; kemunculan di udara dilanjutkan jatuh yang aman ke taman, ekspresi kesal, lalu tertawa. Tidak ada skor, penalti, atau game-over.

## Feeding Time

- `games/feeding-time/js/game.js`: loop kolam, input sentuh, camilan, ikan dan reaksi Phoebe.
- `js/fish.js`, `js/phoebe.js`, `js/scene.js`: perilaku ikan, animasi ekspresi, dan gambar kolam.
- Setiap beberapa camilan, satu camilan bintang memantik reaksi kejutan; saat dimakan, Phoebe dan ikan ikut merayakan.
- Interaksi utama berupa sentuhan pada air; game tidak mensyaratkan keyboard, drag presisi, kuis, skor atau game-over.

## Audio dan lisensi

Audio musik dan efek yang tersedia adalah file lokal sintetis nonverbal. Audio eksternal Phoebe bersifat best-effort; bisa tidak tersedia, dan hak pemutaran/distribusinya belum diverifikasi. Tidak ada klaim tentang rekaman lokal yang belum diperiksa. Lihat `docs/AUDIO-MANIFEST.md` dan `docs/ASSET-LICENSES.md` untuk inventaris dan batas izin aset.

## Pemeriksaan

```sh
node scripts/validate-assets.mjs
```

Lalu jalankan `node --check` untuk modul JS dan smoke test HTTP atas `/`, `/games/balloon-adventure/index.html`, `/games/feeding-time/index.html`, serta aset yang dirujuk. Pastikan dua halaman game tetap dapat dimuat langsung, tanpa bergantung pada riwayat halaman sebelumnya.
