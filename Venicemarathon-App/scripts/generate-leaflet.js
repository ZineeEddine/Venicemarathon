const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const distDir = path.join(root, 'node_modules', 'leaflet', 'dist');

const rawCss = fs.readFileSync(path.join(distDir, 'leaflet.css'), 'utf8');
const rawJs = fs.readFileSync(path.join(distDir, 'leaflet.js'), 'utf8');

const safeCss = rawCss.replace(/<\/style/gi, '<\\/style');
const safeJs = rawJs.replace(/<\/script/gi, '<\\/script');

const out = [
  '// Généré par scripts/generate-leaflet.js, ne pas modifier à la main',
  `export const LEAFLET_CSS = ${JSON.stringify(safeCss)};`,
  `export const LEAFLET_JS = ${JSON.stringify(safeJs)};`,
  '',
].join('\n');

const outDir = path.join(root, 'presentation', 'components', 'map');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'leafletAssets.js'), out);
console.log('leafletAssets.js généré');
