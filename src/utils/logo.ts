/** Власний знак RE:BOOT: чотири кольорові сектори кнопки живлення. */
export const LOGO_COLORS = ['#e2502d', '#6fb544', '#3d8fe0', '#f3b92b'] as const;

/** Кут початку кожного сектора: угорі лишається розрив для риски живлення. */
const SECTORS = [
  [-78, -8],
  [4, 86],
  [94, 176],
  [188, 258],
] as const;

const rad = (deg: number) => (deg * Math.PI) / 180;

export function drawLogo(c: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const r = size / 2;
  c.save();
  c.translate(x + r, y + r);
  c.lineWidth = size * 0.17;
  SECTORS.forEach(([from, to], i) => {
    c.strokeStyle = LOGO_COLORS[i]!;
    c.beginPath();
    c.arc(0, 0, r * 0.8, rad(from), rad(to));
    c.stroke();
  });
  c.fillStyle = '#e8eef0';
  c.fillRect(-size * 0.07, -r, size * 0.14, r * 0.92);
  c.restore();
}

/** Ті самі сектори як шляхи SVG у полі 0 0 100 100. */
export const logoPaths = SECTORS.map(([from, to], i) => {
  const point = (deg: number) => `${(50 + 40 * Math.cos(rad(deg))).toFixed(2)} ${(50 + 40 * Math.sin(rad(deg))).toFixed(2)}`;
  return { d: `M${point(from)}A40 40 0 0 1 ${point(to)}`, color: LOGO_COLORS[i]! };
});
