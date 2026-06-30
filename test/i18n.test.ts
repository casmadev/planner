import { describe, expect, it } from 'vitest';
import { defaultMessages, mergeMessages } from '../src/i18n';
import { es } from '../src/locales/es';
import { ptBR } from '../src/locales/pt-BR';

describe('i18n', () => {
  it('returns base when no override given', () => {
    expect(mergeMessages(defaultMessages)).toBe(defaultMessages);
  });

  it('deep-merges a partial override per section', () => {
    const merged = mergeMessages(defaultMessages, {
      panels: { milestones: 'Hitos' },
    });
    expect(merged.panels.milestones).toBe('Hitos');
    // sibling keys preserved
    expect(merged.panels.noMilestones).toBe(defaultMessages.panels.noMilestones);
    // other sections preserved
    expect(merged.toolbar.addRow).toBe(defaultMessages.toolbar.addRow);
  });

  it('ships translated locales with the full key set', () => {
    for (const loc of [es, ptBR]) {
      expect(Object.keys(loc)).toEqual(Object.keys(defaultMessages));
      expect(loc.aria.zoomIn).toBeTruthy();
      expect(loc.toolbar.addRow).toBeTruthy();
    }
    expect(es.panels.milestones).not.toBe(defaultMessages.panels.milestones);
  });
});
