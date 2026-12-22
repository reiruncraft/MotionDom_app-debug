// Konfigurasi tambahan untuk grapesjs-cli (dibaca otomatis saat `npm start` / `npm run build`).
// Melayani file statis dari root proyek (target.html, assets/) agar editor bisa memuat website.
const path = require('path');

module.exports = (opts = {}) => {
  const config = opts.config || {};
  config.devServer = {
    ...(config.devServer || {}),
    static: [
      { directory: path.resolve(__dirname), watch: true },
    ],
  };
  return config;
};
