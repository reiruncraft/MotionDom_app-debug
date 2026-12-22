Taruh media galeri di folder ini (assets/gif/).
Cara memasang di setiap slot (halaman Gallery, 9 slot per tab):
1. Slot dibuat otomatis oleh assets/app.js (lihat loop cats.forEach).
2. Untuk perangkat low-end, disarankan memakai <video autoplay loop muted playsinline> (WebM/MP4) atau lazy-load gambar agar tidak membebani CPU.
3. Lapisan gelap dan logo video akan hilang otomatis saat slot ditekan.
