/**
 * Genera curvas de nivel (motivo topográfico) de forma determinista en tiempo
 * de build. Produce trazos SVG suaves; no requiere imágenes ni JavaScript en el cliente.
 */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ContourOptions {
  cx: number;
  cy: number;
  rings: number;
  minR: number;
  maxR: number;
  seed?: number;
  /** Aplanamiento vertical (1 = circular). */
  squash?: number;
  points?: number;
}

/** Devuelve una lista de atributos `d` de trazos cerrados concéntricos. */
export function contourPaths({ cx, cy, rings, minR, maxR, seed = 7, squash = 0.72, points = 48 }: ContourOptions): string[] {
  const rand = mulberry32(seed);
  // Armónicos compartidos para que los anillos sean coherentes entre sí.
  const harmonics = Array.from({ length: 4 }, (_, i) => ({
    k: i + 2,
    amp: (0.09 / (i + 1)) * (0.6 + rand()),
    phase: rand() * Math.PI * 2,
    drift: (rand() - 0.5) * 0.9,
  }));

  const paths: string[] = [];
  for (let r = 0; r < rings; r++) {
    const t = rings === 1 ? 0 : r / (rings - 1);
    const radius = minR + (maxR - minR) * Math.pow(t, 0.92);
    const pts: [number, number][] = [];
    for (let i = 0; i < points; i++) {
      const a = (i / points) * Math.PI * 2;
      let f = 1;
      for (const h of harmonics) f += h.amp * (0.5 + t) * Math.sin(h.k * a + h.phase + h.drift * t * 3);
      pts.push([cx + Math.cos(a) * radius * f, cy + Math.sin(a) * radius * f * squash]);
    }
    paths.push(catmullRomClosed(pts));
  }
  return paths;
}

function catmullRomClosed(pts: [number, number][]): string {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n]!;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(p(0)[0])},${f(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0]!)},${f(c1[1]!)} ${f(c2[0]!)},${f(c2[1]!)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}
