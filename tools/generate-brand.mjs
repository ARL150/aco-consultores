// Genera los iconos y la imagen para compartir a partir del logotipo oficial. Uso: npm run brand (Node 22.18 o superior).
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { bars, logoPath, taglinePath } from '../src/config/logo.ts';

const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const PAPER = '#f8f7f4';
const GOLD = '#b79b69';

/** Favicon: ACO con su barra dorada, como la app. `tall` estira las letras para que se lean en tamaños diminutos. */
const favicon = (tall = 1.5) => {
  const w = 58, gap = 3.5, bar = 7;
  const s = w / 447;
  const h = 93 * s * tall;
  const x = (64 - w) / 2;
  const y = (64 - h - gap - bar) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="13" fill="#17181b"/><path transform="translate(${x} ${y}) scale(${s} ${s * tall})" fill="#fff" fill-rule="evenodd" d="${logoPath}"/><rect x="${x}" y="${y + h + gap}" width="${w}" height="${bar}" fill="#c9a765"/></svg>`;
};
/** Icono de la app: ACO completo con su barra dorada. `w` es el ancho del logotipo sobre 64. */
const appIcon = (w) => {
  const s = w / 447;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#3b352c"/><stop offset=".6" stop-color="#1c1c1f"/><stop offset="1" stop-color="#101012"/></radialGradient></defs><rect width="64" height="64" fill="url(#g)"/><g transform="translate(${(64 - w) / 2} ${(64 - 150 * s) / 2}) scale(${s})"><path fill="${PAPER}" fill-rule="evenodd" d="${logoPath}"/><rect y="112" width="447" height="38" fill="${GOLD}"/></g></svg>`;
};
const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 64 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

await writeFile(out('favicon.svg'), favicon());
await writeFile(out('apple-touch-icon.png'), await png(appIcon(50), 180));
await writeFile(out('icon-192.png'), await png(appIcon(50), 192));
await writeFile(out('icon-512.png'), await png(appIcon(50), 512));
await writeFile(out('icon-maskable-512.png'), await png(appIcon(42), 512)); // aire para el recorte en círculo

// favicon.ico con 16, 32 y 48 px (Google pide múltiplos de 48)
const sizes = [16, 32, 48];
const imgs = await Promise.all(sizes.map((n) => png(favicon(n === 16 ? 2 : 1.5), n)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((n, i) => {
  const o = 6 + i * 16;
  head.writeUInt8(n, o); head.writeUInt8(n, o + 1);
  head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(imgs[i].length, o + 8); head.writeUInt32LE(offset, o + 12);
  offset += imgs[i].length;
});
await writeFile(out('favicon.ico'), Buffer.concat([head, ...imgs]));

// Imagen para compartir (1200 × 630): centrada, porque WhatsApp puede recortarla en cuadrado.
const sans = "font-family=\"'Avenir Next', 'Helvetica Neue', Arial, sans-serif\"";
const rings = Array.from({ length: 13 }, (_, i) => `<ellipse cx="600" cy="300" rx="${200 + i * 62}" ry="${110 + i * 44}" fill="none" stroke="${i % 4 === 3 ? GOLD : PAPER}" stroke-opacity="${i % 4 === 3 ? 0.4 : 0.07}" stroke-width="1.5"/>`).join('');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><radialGradient id="g" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#34302a"/><stop offset=".55" stop-color="#1e1e21"/><stop offset="1" stop-color="#121214"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>${rings}
  <g transform="translate(324 158) scale(1.235)" fill="${PAPER}">
    <path fill-rule="evenodd" d="${logoPath}"/>
    <path d="${taglinePath}"/><path fill="${GOLD}" d="${bars.full.d}"/><path fill="#121214" d="${bars.full.word}"/>
  </g>
  <rect x="570" y="418" width="60" height="3" fill="${GOLD}"/>
  <text x="600" y="474" text-anchor="middle" ${sans} font-size="30" font-weight="500" fill="${PAPER}">Consultoría empresarial en Xalapa, Veracruz</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(out('og-aco.png'));
console.log('Iconos e imagen para compartir generados en public/');
