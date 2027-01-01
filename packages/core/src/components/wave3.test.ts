import { describe, expect, it } from 'vitest';
import { getCopyButtonClasses } from './copy-button/index.js';
import { getDefaultDateRangePresets, normalizeDateRange } from './date-range-picker/index.js';
import { resolveInlineEditCommit } from './inline-edit-text/index.js';
import { moveKanbanCard } from './kanban/index.js';
import { generateQrMatrix, qrMatrixToSvgPath } from './qr-code/index.js';
import { strokesToSvg } from './signature-pad/index.js';

describe('Wave 3 core components', () => {
  it('builds copy-button classes', () => {
    expect(getCopyButtonClasses({ size: 'xs', variant: 'subtle', copied: true })).toContain(
      'bw-copy-button--copied',
    );
  });

  it('resolves inline-edit-text commits cleanly', () => {
    expect(resolveInlineEditCommit({ originalValue: 'Old', draftValue: '  New  ' })).toEqual({
      shouldCommit: true,
      nextValue: 'New',
    });
    expect(resolveInlineEditCommit({ originalValue: 'Old', draftValue: '   ' })).toEqual({
      shouldCommit: false,
      nextValue: 'Old',
    });
  });

  it('normalizes reversed date ranges and generates presets', () => {
    expect(normalizeDateRange({ start: '2026-05-10', end: '2026-05-01' })).toEqual({
      start: '2026-05-01',
      end: '2026-05-10',
    });
    const presets = getDefaultDateRangePresets();
    expect(presets.length).toBeGreaterThanOrEqual(5);
    expect(presets[0].getRange('2026-03-15')).toEqual({ start: '2026-03-15', end: '2026-03-15' });
  });

  it('exports signature strokes to SVG', () => {
    const svg = strokesToSvg(
      [[{ x: 0, y: 0 }, { x: 10, y: 10 }]],
      100,
      50,
    );
    expect(svg).toContain('<svg');
    expect(svg).toContain('<path d="M 0.0 0.0 L 10.0 10.0"');
  });

  it('generates deterministic QR SVG matrix', () => {
    const m1 = generateQrMatrix('https://biwork.app', 'M');
    const m2 = generateQrMatrix('https://biwork.app', 'M');
    expect(m1.size).toBe(25);
    expect(qrMatrixToSvgPath(m1)).toBe(qrMatrixToSvgPath(m2));
    expect(qrMatrixToSvgPath(m1)).toContain('M2 2h1v1h-1z');
  });

  it('moves kanban cards between columns', () => {
    const moved = moveKanbanCard(
      [
        { id: 'a', title: 'A', cardIds: ['c1', 'c2'] },
        { id: 'b', title: 'B', cardIds: ['c3'] },
      ],
      { cardId: 'c1', fromColumnId: 'a', toColumnId: 'b', newIndex: 1 },
    );
    expect(moved[0].cardIds).toEqual(['c2']);
    expect(moved[1].cardIds).toEqual(['c3', 'c1']);
  });
});
