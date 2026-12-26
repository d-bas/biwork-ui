import { cn } from '../../utils/index.js';
import { clampNumber, getDecimalPrecision } from '../number-field/index.js';

export type CellSliderColor = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type CellSliderThumbVisibility = 'dimmed' | 'hidden' | 'always';

export function getCellSliderClasses(extraClass?: string): string {
  return cn('bw-cell-slider', extraClass);
}

/**
 * Converts a numeric slider value to a clamped percentage `[0, 100]`.
 */
export function valueToCellSliderPercent(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return 0;
  }
  return clampNumber(((value - min) / (max - min)) * 100, 0, 100);
}

/**
 * Converts a percentage `[0, 100]` to a snapped, clamped numeric slider value
 * without floating-point rounding drift.
 */
export function percentToCellSliderValue(
  percent: number,
  min: number,
  max: number,
  step = 1,
  precision?: number,
): number {
  const safePercent = clampNumber(percent, 0, 100);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return min;
  const safeStep = step > 0 && Number.isFinite(step) ? step : 1;
  const raw = min + ((max - min) * safePercent) / 100;
  const snapped = min + Math.round((raw - min) / safeStep) * safeStep;
  const digits =
    precision !== undefined
      ? precision
      : Math.max(getDecimalPrecision(min), getDecimalPrecision(safeStep));
  const rounded = digits > 0 ? Number(snapped.toFixed(digits)) : Math.round(snapped);
  return clampNumber(rounded, min, max);
}
