// Genera public/og-image.png (1200×630) para Open Graph / Twitter. Uso: npm run og
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const rings = Array.from({ length: 11 }, (_, i) => {
  const r = 60 + i * 52;
  return `<ellipse cx="1060" cy="520" rx="${r * 1.15}" ry="${r * 0.8}" fill="none" stroke="${i === 6 ? '#B79B69' : '#F8F7F4'}" stroke-opacity="${i === 6 ? 0.6 : 0.08}" stroke-width="1.5"/>`;
}).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#142735"/>${rings}
  <text x="90" y="170" font-family="Georgia, serif" font-size="64" letter-spacing="6" fill="#F8F7F4">ACO</text>
  <rect x="148" y="186" width="34" height="3" fill="#B79B69"/>
  <text x="300" y="160" font-family="Helvetica, Arial, sans-serif" font-size="18" letter-spacing="7" fill="#F8F7F4" fill-opacity=".8">CONSULTORES</text>
  <rect x="270" y="128" width="1.5" height="44" fill="#F8F7F4" fill-opacity=".3"/>
  <text font-family="Georgia, serif" font-size="56" fill="#F8F7F4">
    <tspan x="90" y="330">Consultoría empresarial</tspan><tspan x="90" y="400">en Xalapa, Veracruz.</tspan>
  </text>
  <rect x="90" y="470" width="60" height="2" fill="#B79B69"/>
  <text x="90" y="520" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="#F8F7F4" fill-opacity=".7">Análisis · Planeación · Estrategia · Acompañamiento</text>
</svg>`;

const out = fileURLToPath(new URL('../public/og-image.png', import.meta.url));
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log('OG generado:', out);
