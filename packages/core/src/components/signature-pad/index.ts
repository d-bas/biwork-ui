export interface SignaturePoint {
  x: number;
  y: number;
}

export type SignatureStroke = SignaturePoint[];

export function strokesToSvg(
  strokes: SignatureStroke[],
  width: number,
  height: number,
  strokeColor = '#111827',
  strokeWidth = 2,
): string {
  const paths = strokes
    .filter((s) => s.length > 0)
    .map((stroke) => {
      if (stroke.length === 1) {
        const p = stroke[0];
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(strokeWidth / 2).toFixed(1)}" fill="${strokeColor}" />`;
      }
      const d = stroke
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      return `<path d="${d}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${paths}</svg>`;
}
