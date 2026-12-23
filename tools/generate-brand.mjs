// Genera los iconos y la imagen para compartir a partir del logotipo oficial. Uso: npm run brand (Node 22.18 o superior).
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { bars, letters, logoPath, taglinePath } from '../src/config/logo.ts';

const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const INK = '#17181b';
const PAPER = '#f8f7f4';
const GOLD = '#b79b69';

/** Icono: la «A» del logotipo sobre su barra. `pad` deja aire para los iconos recortados en círculo. */
const icon = (radius, pad = 0) => {
  const s = (44 - pad * 2) / 132;
  const h = 93 * s + 11 * s + 20 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${INK}"/><g transform="translate(${(64 - 132 * s) / 2} ${(64 - h) / 2}) scale(${s})"><path fill="${PAPER}" fill-rule="evenodd" d="${letters.A.d}"/><rect y="104" width="132" height="20" fill="${GOLD}"/></g></svg>`;
};
const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 64 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

await writeFile(out('favicon.svg'), icon(12));
await writeFile(out('apple-touch-icon.png'), await png(icon(0, 3), 180));
await writeFile(out('icon-192.png'), await png(icon(0, 5), 192));
await writeFile(out('icon-512.png'), await png(icon(0, 5), 512));

// favicon.ico con un PNG de 32 px dentro
const p32 = await png(icon(12), 32);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6); head.writeUInt8(32, 7);
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
await writeFile(out('favicon.ico'), Buffer.concat([head, p32]));

// Imagen para compartir (1200 × 630): centrada, porque WhatsApp puede recortarla en cuadrado.
const sans = "font-family=\"'Avenir Next', 'Helvetica Neue', Arial, sans-serif\"";
const rings = Array.from({ length: 13 }, (_, i) => `<ellipse cx="600" cy="300" rx="${200 + i * 62}" ry="${110 + i * 44}" fill="none" stroke="${i % 4 === 3 ? GOLD : PAPER}" stroke-opacity="${i % 4 === 3 ? 0.4 : 0.07}" stroke-width="1.5"/>`).join('');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><radialGradient id="g" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#34302a"/><stop offset=".55" stop-color="#1e1e21"/><stop offset="1" stop-color="#121214"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>${rings}
  <g transform="translate(324 158) scale(1.235)" fill="${PAPER}">
    <path fill-rule="evenodd" d="${logoPath}"/>
    <path d="${taglinePath}"/><path d="${bars.full.d}"/><path fill="#1e1e21" d="${bars.full.word}"/>
  </g>
  <rect x="570" y="418" width="60" height="3" fill="${GOLD}"/>
  <text x="600" y="474" text-anchor="middle" ${sans} font-size="30" font-weight="500" fill="${PAPER}">Consultoría empresarial en Xalapa, Veracruz</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(out('og-aco.png'));
console.log('Iconos e imagen para compartir generados en public/');
