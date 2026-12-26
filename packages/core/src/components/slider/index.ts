import { clampNumber, getDecimalPrecision } from '../number-field/index.js';

export type SliderValueDisplay = 'bubble' | 'text' | 'none';
export type SliderRangeValue = [number, number];

export interface SliderMark {
  value: number;
  label?: string;
}

export interface SliderSnapOptions {
  min?: number;
  max?: number;
  step?: number;
  values?: ReadonlyArray<number>;
}

/** Sorts & deduplicates discrete slider values when provided. */
export function normalizeSliderValues(values?: ReadonlyArray<number>): number[] | undefined {
  if (!values || values.length === 0) return undefined;
  return Array.from(new Set(values)).sort((a, b) => a - b);
}

/** Computes effective `[min, max]` bounds from explicit props or discrete `values`. */
export function getSliderBounds(
  min = 0,
  max = 100,
  values?: ReadonlyArray<number>,
): { min: number; max: number; sortedValues?: number[] } {
  const sorted = normalizeSliderValues(values);
  if (sorted && sorted.length > 0) {
    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      sortedValues: sorted,
    };
  }
  return { min, max: max < min ? min : max };
}

/** Snaps a raw numeric value to either the nearest discrete item or the configured `step`. */
export function snapSliderValue(raw: number, options: SliderSnapOptions = {}): number {
  const { min, max, sortedValues } = getSliderBounds(options.min, options.max, options.values);

  if (sortedValues && sortedValues.length > 0) {
    let best = sortedValues[0];
    let bestDist = Math.abs(raw - best);
    for (let i = 1; i < sortedValues.length; i++) {
      const dist = Math.abs(raw - sortedValues[i]);
      if (dist < bestDist) {
        best = sortedValues[i];
        bestDist = dist;
      }
    }
    return best;
  }

  const step = options.step && options.step > 0 ? options.step : 1;
  const clamped = clampNumber(raw, min, max);
  const stepsFromMin = Math.round((clamped - min) / step);
  const snapped = min + stepsFromMin * step;
  const digits = Math.max(getDecimalPrecision(min), getDecimalPrecision(step));
  const rounded = digits > 0 ? Number(snapped.toFixed(digits)) : Math.round(snapped);
  return clampNumber(rounded, min, max);
}

export function sliderValueToPercent(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clampNumber(((value - min) / (max - min)) * 100, 0, 100);
}

export function percentToSliderValue(percent: number, options: SliderSnapOptions = {}): number {
  const { min, max } = getSliderBounds(options.min, options.max, options.values);
  const raw = min + (clampNumber(percent, 0, 100) / 100) * (max - min);
  return snapSliderValue(raw, options);
}

/** Moves a slider value by `direction` steps (respecting discrete `values` when set). */
export function stepSliderValue(
  current: number,
  direction: 1 | -1,
  options: SliderSnapOptions & { multiplier?: number } = {},
): number {
  const { sortedValues, min, max } = getSliderBounds(options.min, options.max, options.values);
  const multiplier = options.multiplier ?? 1;

  if (sortedValues && sortedValues.length > 0) {
    const idx = sortedValues.indexOf(snapSliderValue(current, options));
    const nextIdx = Math.max(0, Math.min(sortedValues.length - 1, idx + direction * multiplier));
    return sortedValues[nextIdx];
  }

  const step = options.step && options.step > 0 ? options.step : 1;
  return snapSliderValue(current + step * direction * multiplier, { min, max, step });
}

/** Updates one thumb of a range slider without allowing thumbs to cross. */
export function updateSliderRange(
  current: SliderRangeValue,
  nextValue: number,
  thumbIndex: 0 | 1,
): SliderRangeValue {
  if (thumbIndex === 0) {
    return [Math.min(nextValue, current[1]), current[1]];
  }
  return [current[0], Math.max(nextValue, current[0])];
}
