# Aturan Spesifikasi Website: Vixell Commission

Dokumen ini berisi aturan perilaku website yang harus dijaga oleh editor (GrapesJS preset), runtime Preview, dan hasil export.

## 1. Struktur Halaman

- Website terdiri dari 3 frame (halaman) yang berjalan horizontal di dalam `main.track`:
  - Frame 0: **Home** (`data-proto-page="0"`)
  - Frame 1: **Profile** (`data-proto-page="1"`)
  - Frame 2: **Gallery** (`data-proto-page="2"`)
- Setiap frame adalah `section.slide` dengan kelas `s0`, `s1`, atau `s2`.
- Frame duplikat mendapat `data-proto-page` berikutnya (3, 4, dst.) dan nama berakhiran "copy".
- Frame aktif memiliki kelas `active`. Hanya frame aktif yang menampilkan animasi masuk untuk elemen `.rv`.

## 2. Navigasi

- Tombol navigasi atas (`.navi`, `data-go="0|1|2"`) memindahkan ke frame sesuai nomor.
- Tombol "Get Commission" dan kartu di Profile (`data-go="1"` dan `data-go="2"`) juga berpindah frame.
- Tombol berikutnya di bar bawah (`data-go="next"`) pindah ke frame berikutnya dan kembali ke frame pertama setelah frame terakhir.
- Swipe, scroll, dan panah keyboard juga berpindah frame (hanya di website, bukan di editor).
- Tombol `.navi` yang sedang aktif harus mendapat kelas `on`. Hanya satu tombol yang aktif.
- Setiap perpindahan frame memakai kamera (`smart-camera`) kecuali elemen menentukan transisi lain lewat `data-proto-transition`.

## 3. Transisi dan Kamera

- Durasi standar: **1300 ms**.
- Easing standar: **`cubic-bezier(.72,0,.18,1)`**.
- Saat kamera berjalan, kelas `cam` dipasang sementara pada `#stage` dan `.track` selama durasi, lalu dilepas.
- Efek kamera per halaman (latar, karakter, blur) diatur oleh aturan CSS `body[data-page="0|1|2"]` di `assets/style.css`.
- Frame duplikat belum memiliki aturan CSS per halaman. Untuk frame tersebut, hanya gerak geser `.track` yang berjalan.
- Jika animasi dimatikan (kelas `noanim` pada body), semua perpindahan terjadi seketika tanpa transisi.

## 4. Grid Galeri

- Grid galeri (`.grid`, berisi panel dengan 9 slot per kategori) hanya tampil di frame Gallery pada website.
- **Saat mode Preview aktif, grid disembunyikan.** Grid dikembalikan saat Preview ditutup.
- Tombol "See All Portfolio" tidak termasuk aturan ini.

## 5. Mode Editor

- Mode editor menampilkan semua frame dalam bentuk overview (rencana): frame berdampingan seperti kanvas Figma, masing-masing dengan label nama.
- Mode editor tidak menjalankan kamera. Hanya mode Preview yang menjalankan transisi.
- Frame duplikat dibuat di memori. HTML yang diekspor tetap satu file.

## 6. Preview

- Preview dimulai dan dihentikan lewat tombol Preview di toolbar.
- Saat Preview aktif:
  - Klik pada elemen dengan `data-proto-action` menjalankan aksi yang ditentukan.
  - Klik pada elemen dengan `data-go` berpindah frame (sesuai aturan bagian 2).
  - Grid galeri disembunyikan.
- Saat Preview ditutup, semua elemen dikembalikan ke kondisi sebelum Preview (style, kelas, dan `data-page`).

## 7. Atribut Prototype

Setiap elemen yang punya interaksi menyimpan atribut berikut:

| Atribut | Nilai | Keterangan |
|---|---|---|
| `data-proto-trigger` | `click`, `hover`, `delay` | Pemicu aksi |
| `data-proto-action` | `navigate-frame`, `open-overlay`, `close-overlay`, `scroll-to`, `external-url` | Aksi yang dijalankan |
| `data-proto-target` | id frame, id elemen, atau URL | Tujuan aksi |
| `data-proto-transition` | `instant`, `dissolve`, `slide-left`, `slide-right`, `slide-up`, `smart-camera`, `custom` | Jenis transisi |
| `data-proto-duration` | angka (ms) | Durasi, default 1300 |
| `data-proto-easing` | string CSS easing | Default `cubic-bezier(.72,0,.18,1)` |
| `data-proto-delay` | angka (ms) | Jeda sebelum transisi, default 0 |
| `data-proto-custom` | JSON | Hanya jika transisi `custom`: `pulseClasses`, `keyframes`, `rawCss` |

Frame ditandai dengan `data-proto-frame="true"`, `data-proto-page`, dan `data-proto-frame-name`.

## 8. Aturan Export

- Hasil export tetap satu file HTML.
- Atribut `data-proto-*` harus tetap ada pada elemen.
- Blok `<style>` berisi aturan CSS per halaman untuk frame duplikat dan `rawCss` dari transisi kustom.
- Blok `<script>` berisi runtime yang sama dengan Preview, sehingga alur berjalan di browser biasa tanpa editor.
- Jika frame duplikat ada, `.track` memakai lebar N×100% dan setiap frame memakai `flex: 0 0 (100/N)%`.

## 9. Hal yang Tidak Boleh Berubah

- Urutan dan posisi tombol navigasi atas: Home, Profile, Gallery.
- Durasi kamera dan easing standar.
- Tampilan karakter dan latar pada tiap frame asli (Home, Profile, Gallery).
- Gaya teks, kartu, dan grid pada website.
