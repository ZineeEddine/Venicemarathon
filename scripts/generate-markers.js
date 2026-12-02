const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const files = {
  coliseum: 'ic_marker_coluseum.svg',
  pasta: 'ic_marker_pasta.svg',
  pizza: 'ic_marker_pizza.svg',
  venice_boat: 'ic_marker_venice_boat.svg',
  vespa: 'ic_marker_vespa.svg',
};

let out = '// Généré par scripts/generate-markers.js, ne pas modifier à la main\n';
out += 'export const markerXml = {\n';
for (const [code, file] of Object.entries(files)) {
  const xml = fs.readFileSync(path.join(root, 'assets', file), 'utf8').trim();
  out += `  ${code}: ${JSON.stringify(xml)},\n`;
}
out += '};\n';

const dir = path.join(root, 'presentation', 'markers');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'markerXml.js'), out);
console.log('markerXml.js généré');
