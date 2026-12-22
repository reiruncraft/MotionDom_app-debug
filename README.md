# GrapesJS Prototype Builder

Editor web berbasis [GrapesJS](https://grapesjs.com) untuk membuat website animasi multi-frame dalam satu html, tanpa menulis CSS animasi secara manual. Proyek ini dikembangkan dari **`grapesjs-preset-webpage`**, lalu ditambah fitur prototype, preview browser, dan runtime alur interaksi.

## Daftar Isi

- [Fitur](#fitur)
- [Struktur Folder](#struktur-folder)
- [Menjalankan Proyek](#menjalankan-proyek)
- [Panduan Prototype](#panduan-prototype)
- [Atribut data-proto-*](#atribut-data-proto)
- [Konfigurasi](#konfigurasi)
- [Spesifikasi Website](#spesifikasi-website)
- [Batasan Saat Ini](#batasan-saat-ini)
- [Opsi Plugin (Preset Asli)](#opsi-plugin-preset-asli)
- [Penggunaan di Browser (Preset Asli)](#penggunaan-di-browser-preset-asli)
- [Lisensi](#lisensi)

## Fitur

### Dari preset asli

- Block: `link-block`, `quote`, `text-basic`
- Command: import HTML, pilih device (desktop, tablet, mobile), dan clear canvas
- Panel Style Manager, Traits, Layers, dan Blocks

### Fitur yang dikembangkan

- **Tab Prototype** di panel views (tab ke-5, di antara tombol bawaan).
- **Daftar Frame**: section `slide` (Home, Profile, Gallery) tampil sebagai daftar dengan nomor page.
- **Duplicate Frame**: menduplikat frame terpilih di memori. Lebar `.track` dan lebar tiap frame dihitung ulang otomatis.
- **Form Interaction** untuk tombol dan elemen biasa:
  - Trigger: `click`, `hover`, `delay`
  - Action: `navigate-frame`, `open-overlay`, `close-overlay`, `scroll-to`, `external-url`
  - Destination: pilih frame dari daftar, atau isi target bebas untuk aksi lain
  - Transition: `instant`, `dissolve`, `slide-left`, `slide-right`, `slide-up`, `smart-camera`, `custom`
  - Duration, Easing, Delay, dan JSON untuk transisi custom
  - **Area klik sesuai teks**: area klik mengikuti lebar teks, bukan lebar blok penuh
  - Perubahan baru berlaku setelah tombol **Terapkan**. Tombol **Batal** mengembalikan nilai sebelumnya, dan **Hapus interaksi** menghapus semua atribut interaksi
- **Preview di tab browser baru**: setiap klik Preview membuka halaman lengkap (HTML, CSS situs, CSS editor, dan runtime). Halaman ini tidak berjalan di dalam kanvas, jadi drag dan kursor editor tidak ikut.
- **Live update**: setiap perubahan di editor dikirim ke semua tab Preview yang terbuka lewat `BroadcastChannel`, tanpa reload.
- **Runtime alur** di Preview:
  - Navigasi bawaan situs (`data-go`) berjalan seperti `app.js`, dengan kamera (`smart-camera`) sebagai default.
  - Status tombol navigasi atas (`.navi.on`) mengikuti halaman aktif.
  - Grid galeri (`.grid`) disembunyikan di Preview.
- **Webpack dev server** melayani file statis dari root proyek (`target.html`, `assets/`).

## Struktur Folder

```
.
├── assets/                  # style.css, app.js, gambar latar, dan karakter (vixell.webp)
├── src/
│   ├── index.ts             # Entry plugin: opsi, tema, dan pemanggilan modul
│   ├── blocks.ts            # Block bawaan preset
│   ├── consts.ts            # ID command dan konstanta
│   ├── panels.ts            # Tombol toolbar (termasuk tab Prototype dan Preview)
│   ├── grapesjs.d.ts        # Deklarasi tipe untuk grapesjs 0.21
│   ├── commands/
│   │   ├── index.ts         # Pendaftaran command
│   │   ├── openImport.ts    # Modal import HTML
│   │   └── prototype.ts     # Panel Prototype: daftar frame, duplicate, form Interaction
│   └── runtime/
│       ├── engine.ts        # Runtime alur (JavaScript biasa, dipakai di Preview dan export)
│       └── preview.ts       # Membuka Preview dan mengirim update realtime
├── target.html              # Website yang dimuat ke editor
├── webpack.config.js        # Konfigurasi dev server (melayani file statis)
├── ATURAN_SPESIFIKASI_WEBSITE.md  # Aturan perilaku website
├── package.json
└── tsconfig.json
```

## Menjalankan Proyek

Syarat: Node.js dan npm.

```sh
npm install
npm start
```

Buka `http://localhost:8080`. Website dari `target.html` akan dimuat ke kanvas.

> **Catatan build:** `npm run build` memakai `grapesjs-cli`. Jika build gagal dengan error `date-fns/format`, pasang versi yang sesuai dengan perintah `npm install date-fns@2 --no-save`.

## Panduan Prototype

1. Klik ikon **play** di panel kanan (tab Prototype).
2. Daftar frame muncul di panel. Klik frame di daftar atau di kanvas untuk memilihnya.
3. Untuk menduplikat halaman, pilih frame lalu klik **Duplicate Frame**. Frame baru muncul setelah frame asal.
4. Untuk membuat interaksi, pilih tombol atau teks di kanvas, lalu klik **+ Tambah interaksi**.
5. Atur Trigger, Action, Destination, dan Transition. Klik **Terapkan** agar perubahan tersimpan.
6. Jika ingin area klik hanya sebesar teks, centang **Area klik sesuai teks** lalu klik **Terapkan**.
7. Klik ikon **Preview** (mata) di toolbar atas. Halaman preview terbuka di tab baru. Setiap perubahan berikutnya di editor langsung tampil di tab itu.

## Atribut data-proto-*

| Atribut | Nilai | Keterangan |
| - | - | - |
| `data-proto-trigger` | `click`, `hover`, `delay` | Pemicu aksi |
| `data-proto-action` | `navigate-frame`, `open-overlay`, `close-overlay`, `scroll-to`, `external-url` | Aksi yang dijalankan |
| `data-proto-target` | id frame, id elemen, atau URL | Tujuan aksi |
| `data-proto-transition` | `instant`, `dissolve`, `slide-left`, `slide-right`, `slide-up`, `smart-camera`, `custom` | Jenis transisi |
| `data-proto-duration` | angka (ms) | Default `1300` |
| `data-proto-easing` | string CSS easing | Default `cubic-bezier(.72,0,.18,1)` |
| `data-proto-delay` | angka (ms) | Default `0` |
| `data-proto-custom` | JSON | Hanya untuk transisi `custom`: `pulseClasses`, `keyframes`, `rawCss` |
| `data-proto-hit` | `fit` | Area klik mengikuti lebar teks |

Frame ditandai dengan `data-proto-frame="true"`, `data-proto-page`, dan `data-proto-frame-name`.

## Konfigurasi

`webpack.config.js` menambahkan `devServer.static` agar file di root proyek (`target.html`, `assets/`) bisa diakses saat `npm start`. Jika file ini diubah, restart `npm start`.

## Spesifikasi Website

Aturan perilaku website (struktur frame, navigasi, kamera, grid, Preview, atribut, dan aturan export) ada di [ATURAN_SPESIFIKASI_WEBSITE.md](./ATURAN_SPESIFIKASI_WEBSITE.md).

## Batasan Saat Ini

- **Export belum selesai.** HTML hasil export belum menyertakan runtime alur dan CSS per-page untuk frame duplikat.
- **Smart-camera penuh hanya untuk frame 0 sampai 2.** Efek latar dan karakter masih bergantung pada aturan `body[data-page="0|1|2"]` di `assets/style.css`.
- **Mode overview** (frame berdampingan seperti kanvas Figma) belum dibuat.
- **Filter kategori di Gallery** (chip) belum berjalan di Preview.
- Delay trigger tidak diulang setelah live update di Preview.

## Opsi Plugin (Preset Asli)

| Option | Description | Default |
| - | - | - |
| `blocks` | Which blocks to add | `['link-block', 'quote', 'text-basic']` |
| `block` | Add custom block options, based on block id | `(blockId) => ({})` |
| `modalImportTitle` | Modal import title | `'Import'` |
| `modalImportButton` | Modal import button text | `'Import'` |
| `modalImportLabel` | Import description inside import modal | `''` |
| `modalImportContent` | Default content to setup on import model open. Could also be a function with a dynamic content return (must be a string) eg. `modalImportContent: editor => editor.getHtml()` | `''` |
| `importViewerOptions` | Code viewer (eg. CodeMirror) options | `{}` |
| `textCleanCanvas` | Confirm text before cleaning the canvas | `'Are you sure to clean the canvas?'` |
| `showStylesOnChange` | Show the Style Manager on component change | `true` |
| `useCustomTheme` | Load custom preset theme | `true` |

## Penggunaan di Browser (Preset Asli)

```html
<link href="path/to/grapes.min.css" rel="stylesheet"/>
<script src="path/to/grapes.min.js"></script>
<script src="path/to/grapesjs-preset-webpage.min.js"></script>

<div id="gjs"></div>

<script type="text/javascript">
  var editor = grapesjs.init({
      container : '#gjs',
      ...
      plugins: ['grapesjs-preset-webpage'],
      pluginsOpts: {
        'grapesjs-preset-webpage': {
          // options
        }
      }
  });
</script>
```

Modern javascript:

```js
import grapesjs from 'grapesjs';
import plugin from 'grapesjs-preset-webpage';

const editor = grapesjs.init({
  container : '#gjs',
  // ...
  plugins: [plugin],
  pluginsOpts: {
    [plugin]: { /* options */ }
  }
  // or
  plugins: [
    editor => plugin(editor, { /* options */ }),
  ],
});
```

Sumber asli preset: [GrapesJS/preset-webpage](https://github.com/GrapesJS/preset-webpage). Demo: [grapesjs.com/demo.html](http://grapesjs.com/demo.html).

## Lisensi

Copyright (c) 2017, Artur Arseniev
All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

- Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.
- Redistributions in binary form must reproduce the above copyright notice, this
  list of conditions and the following disclaimer in the documentation and/or
  other materials provided with the distribution.
- Neither the name "GrapesJS" nor the names of its contributors may be
  used to endorse or promote products derived from this software without
  specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
