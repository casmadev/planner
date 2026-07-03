import type { ExtraClassNames } from '../types';

/** Normalize an `extraClassNames` value into a single class string. Strings
 *  pass through; array entries are kept when they are non-empty strings (or
 *  finite numbers, which are cast); everything else is ignored. */
export function normalizeExtraClassNames(value?: ExtraClassNames): string {
  const entries =
    typeof value === 'string' ? [value] : Array.isArray(value) ? value : [];
  const out: string[] = [];
  for (const entry of entries) {
    if (typeof entry === 'string') {
      const trimmed = entry.trim();
      if (trimmed) out.push(trimmed);
    } else if (typeof entry === 'number' && Number.isFinite(entry)) {
      out.push(String(entry));
    }
  }
  return out.join(' ');
}

/** Compose a component's own `cp-*` classes with consumer extras. */
export function composeClassNames(
  base: string,
  extra?: ExtraClassNames,
): string {
  const extras = normalizeExtraClassNames(extra);
  return extras ? `${base} ${extras}` : base;
}
