import type { Editor } from 'grapesjs';
import { RUNTIME_JS } from './engine';

const CHANNEL = 'gjs-proto-preview';

const SITE_FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com">' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">';

// Dijalankan di tab Preview: menerima kiriman HTML/CSS baru dari editor lalu memperbarui halaman
const UPDATER_JS = `
(function () {
  function frameIndex() {
    var frames = Array.prototype.slice.call(document.querySelectorAll('[data-proto-frame="true"]'));
    if (!frames.length) frames = Array.prototype.slice.call(document.querySelectorAll('.track > .slide'));
    var idx = 0;
    frames.forEach(function (f, i) { if (f.classList.contains('active')) idx = i; });
    return idx;
  }

  function apply(d) {
    var idx = frameIndex();
    var s1 = document.getElementById('pv-site-css');
    if (s1) s1.textContent = d.siteCss || '';
    var s2 = document.getElementById('pv-editor-css');
    if (s2) s2.textContent = d.css || '';
    var root = document.getElementById('pv-root');
    if (root) root.innerHTML = d.html || '';
    document.querySelectorAll('.grid').forEach(function (g) { g.style.display = 'none'; });
    if (window.protoRuntime) {
      window.protoRuntime.goTo(idx, { transition: 'instant', duration: 0, easing: 'linear', delay: 0, custom: '' });
    }
  }

  try {
    var ch = new BroadcastChannel('gjs-proto-preview');
    ch.onmessage = function (ev) {
      if (ev.data && ev.data.type === 'update') apply(ev.data);
    };
  } catch (e) {}
})();
`;

// Susun halaman lengkap (HTML + CSS situs + CSS hasil editor + runtime + penerima update)
const buildPage = (snap: { html: string; css: string }, siteCss: string): string => {
  const base = new URL('./', window.location.href).href;
  return (
    '<!doctype html><html lang="id"><head>' +
    '<meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
    '<title>Preview</title>' +
    '<base href="' + base + '">' +
    SITE_FONTS +
    '<style id="pv-site-css">' + siteCss + '</style>' +
    '<style id="pv-editor-css">' + snap.css + '</style>' +
    '</head><body data-page="0">' +
    '<div id="pv-root">' + snap.html + '</div>' +
    '<script>window.__PROTO_PREVIEW__ = true;</script>' +
    '<script>' + RUNTIME_JS + '</script>' +
    '<script>' + UPDATER_JS + '</script>' +
    '</body></html>'
  );
};

let previewWin: Window | null = null;
let opened = false;
let channel: BroadcastChannel | null = null;
let siteCss = '';
let timer: number | undefined;

const getChannel = (): BroadcastChannel | null => {
  if (!channel && typeof BroadcastChannel !== 'undefined') channel = new BroadcastChannel(CHANNEL);
  return channel;
};


const snapshot = (editor: any) => ({
  html: String(editor.getHtml()).replace(/<script[\s\S]*?<\/script>/gi, ''),
  css: String(editor.getCss()),
});

const loadSiteCss = async () => {
  const name = (window as any).protoProject?.name || '';
  const base = '/project-files/' + encodeURIComponent(name) + '/assets/';
  const res = await fetch(base + 'style.css?v=' + Date.now());
  if (!res.ok) throw new Error('assets/style.css project tidak ditemukan (' + res.status + ')');
  // Path gambar di CSS dibuat absolut ke folder assets project
  siteCss = (await res.text()).replace(/url\((['"]?)(?!https?:|data:|\/)/g, 'url($1' + base);
};

// Kirim kondisi editor terbaru ke tab Preview yang sedang terbuka
const sendUpdate = (editor: any) => {
  if (!opened) return;
  const ch = getChannel();
  if (!ch) return;
  const snap = snapshot(editor);
  ch.postMessage({ type: 'update', html: snap.html, css: snap.css, siteCss });
};

// Gabungkan beberapa perubahan kecil menjadi satu kiriman
const scheduleUpdate = (editor: any) => {
  if (!opened) return;
  if (timer !== undefined) clearTimeout(timer);
  timer = window.setTimeout(() => sendUpdate(editor), 120);
};

export const openPreviewTab = async (editor: any) => {
  // Setiap klik membuka halaman preview baru. Semua halaman preview yang terbuka ikut menerima update.
  // Dibuka langsung dari klik tombol agar tidak diblokir popup blocker
  const w = window.open('about:blank', '_blank');
  if (!w) {
    alert('Popup diblokir. Izinkan popup untuk localhost:8080 lalu klik Preview lagi.');
    return;
  }
  previewWin = w;
  opened = true;

  w.document.write('<p style="font-family:sans-serif;padding:20px">Menyiapkan preview...</p>');

  try {
    await loadSiteCss();
    const page = buildPage(snapshot(editor), siteCss);
    w.document.open();
    w.document.write(page);
    w.document.close();
  } catch (err: any) {
    w.document.open();
    w.document.write('<p style="font-family:sans-serif;padding:20px;color:#b91c1c">Gagal menyiapkan preview: ' + (err && err.message ? err.message : err) + '</p>');
    w.document.close();
  }
};

// Tombol Preview membuka tab browser. Perubahan di editor langsung dikirim ke tab itu.
export default (editor: Editor) => {
  editor.Commands.add('open-preview-tab', {
    run(ed: any) {
      openPreviewTab(ed);
    },
    stop() {},
  });

  ['update', 'component:update', 'component:styleUpdate', 'component:add', 'component:remove']
    .forEach((ev) => editor.on(ev, () => scheduleUpdate(editor)));
};
