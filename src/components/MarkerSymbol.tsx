import type { MarkerIcon } from '../types';

const PATHS: Record<Exclude<MarkerIcon, 'none' | 'circle'>, string> = {
  diamond: 'M5 0 L10 5 L5 10 L0 5 Z',
  square: 'M1 1 H9 V9 H1 Z',
  triangle: 'M5 0.6 L10 9.4 L0 9.4 Z',
  'triangle-down': 'M0 0.6 L10 0.6 L5 9.4 Z',
};

/** The small symbol shown before a marker's content — in the on-timeline pill
 *  and in the markers panel. Fills with `--cp-marker-color`. */
export function MarkerSymbol({ icon = 'diamond' }: { icon?: MarkerIcon }) {
  if (icon === 'none') return null;
  return (
    <svg
      className="cp-marker-symbol"
      viewBox="0 0 10 10"
      aria-hidden
      focusable={false}
    >
      {icon === 'circle' ? (
        <circle cx="5" cy="5" r="4.5" />
      ) : (
        <path d={PATHS[icon]} />
      )}
    </svg>
  );
}
