/** Lighten a hex color toward white by `p` (0–1). Returns an rgb() string. */
export function tint(hex: string, p = 0.86): string {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const m = (x: number): number => Math.round(x + (255 - x) * p);
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

/** Pick a readable text color (dark or white) for a given background hex. */
export function textOn(hex: string): string {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? '#1c2230' : '#ffffff';
}
