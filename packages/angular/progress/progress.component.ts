import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  clampProgressPercent,
  getProgressCircleMetrics,
  getProgressClasses,
  normalizeProgressSegments,
  type BiWorkSize,
  type ProgressColor,
  type ProgressSegment,
  type ProgressType,
} from '@biwork/core';

const DEFAULT_CIRCLE_DIAMETERS: Record<BiWorkSize, number> = {
  sm: 44,
  md: 68,
  lg: 96,
};

const DEFAULT_STROKE_WIDTHS: Record<BiWorkSize, number> = {
  sm: 4,
  md: 6,
  lg: 8,
};

@Component({
  selector: 'bw-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-type]': 'type()',
  },
  template: `
    @if (type() === 'circle') {
      <div
        [class]="progressClass()"
        data-type="circle"
        [attr.data-color]="color()"
        [attr.data-size]="size()"
        [attr.data-indeterminate]="indeterminate() ? 'true' : null"
        [style.--bw-progress-circle-size]="circleSize() ? circleSize() + 'px' : null"
      >
        <div
          class="bw-progress__circle"
          role="progressbar"
          [attr.aria-valuemin]="0"
          [attr.aria-valuemax]="max()"
          [attr.aria-valuenow]="indeterminate() ? null : ariaValueNow()"
          [attr.aria-label]="label() || null"
        >
          <svg
            class="bw-progress__svg"
            [attr.viewBox]="'0 0 ' + diameter() + ' ' + diameter()"
            aria-hidden="true"
          >
            <circle
              class="bw-progress__circle-track"
              [attr.cx]="diameter() / 2"
              [attr.cy]="diameter() / 2"
              [attr.r]="circleMetrics().radius"
              [attr.stroke-width]="stroke()"
            />
            <circle
              class="bw-progress__circle-bar"
              [attr.cx]="diameter() / 2"
              [attr.cy]="diameter() / 2"
              [attr.r]="circleMetrics().radius"
              [attr.stroke-width]="stroke()"
              [attr.stroke-dasharray]="circleMetrics().circumference"
              [attr.stroke-dashoffset]="circleMetrics().dashOffset"
            />
          </svg>
          @if (showValue() && !indeterminate()) {
            <span class="bw-progress__circle-value">{{ formattedValue() }}</span>
          }
        </div>
        @if (label()) {
          <span class="bw-progress__label">{{ label() }}</span>
        }
      </div>
    } @else {
      <div
        [class]="progressClass()"
        data-type="line"
        [attr.data-color]="color()"
        [attr.data-size]="size()"
        [attr.data-indeterminate]="indeterminate() ? 'true' : null"
      >
        @if (label() || (showValue() && !indeterminate())) {
          <div class="bw-progress__header">
            <span class="bw-progress__label">{{ label() ?? '' }}</span>
            @if (showValue() && !indeterminate()) {
              <span class="bw-progress__value">{{ formattedValue() }}</span>
            }
          </div>
        }

        <div
          class="bw-progress__track"
          role="progressbar"
          [attr.aria-valuemin]="0"
          [attr.aria-valuemax]="max()"
          [attr.aria-valuenow]="indeterminate() ? null : ariaValueNow()"
          [attr.aria-label]="label() || null"
        >
          @if (indeterminate()) {
            <div class="bw-progress__bar"></div>
          } @else if (normalized()) {
            @for (seg of normalized()!.items; track seg.key) {
              <div
                class="bw-progress__segment"
                [attr.data-color]="seg.color"
                [style.width.%]="seg.widthPercent"
                [attr.title]="seg.label ? seg.label + ': ' + seg.displayPercent + '%' : seg.displayPercent + '%'"
              ></div>
            }
          } @else {
            <div class="bw-progress__bar" [style.width.%]="percent()"></div>
          }
        </div>

        @if (normalized() && showLegend() && !indeterminate()) {
          <div class="bw-progress__legend">
            @for (seg of normalized()!.items; track seg.key) {
              <span class="bw-progress__legend-item">
                <span class="bw-progress__legend-dot" [attr.data-color]="seg.color" aria-hidden="true"></span>
                @if (seg.label) {
                  <span>{{ seg.label }}</span>
                }
                <span class="bw-progress__legend-value">{{ seg.displayPercent }}%</span>
              </span>
            }
          </div>
        }
      </div>
    }
  `,
})
export class BwProgressComponent {
  readonly type = input<ProgressType>('line');
  readonly value = input(0);
  readonly max = input(100);
  readonly segments = input<ReadonlyArray<ProgressSegment> | undefined>(undefined);
  readonly showValue = input(true);
  readonly valueLabel = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly showLegend = input(true);
  readonly color = input<ProgressColor>('primary');
  readonly size = input<BiWorkSize>('md');
  readonly indeterminate = input(false);
  readonly strokeWidth = input<number | undefined>(undefined);
  readonly circleSize = input<number | undefined>(undefined);
  readonly className = input('');

  protected readonly progressClass = computed(() => getProgressClasses(this.className()));
  protected readonly normalized = computed(() => {
    const segs = this.segments();
    return segs && segs.length > 0 ? normalizeProgressSegments(segs, this.max()) : null;
  });
  protected readonly percent = computed(() => {
    const norm = this.normalized();
    return norm ? norm.totalPercent : Math.round(clampProgressPercent(this.value(), this.max()));
  });
  protected readonly formattedValue = computed(() => this.valueLabel() ?? `${this.percent()}%`);
  protected readonly ariaValueNow = computed(() => Math.round((this.percent() / 100) * this.max()));
  protected readonly diameter = computed(
    () => this.circleSize() ?? DEFAULT_CIRCLE_DIAMETERS[this.size()],
  );
  protected readonly stroke = computed(
    () => this.strokeWidth() ?? DEFAULT_STROKE_WIDTHS[this.size()],
  );
  protected readonly circleMetrics = computed(() =>
    getProgressCircleMetrics(
      this.diameter(),
      this.stroke(),
      this.indeterminate() ? 35 : this.percent(),
    ),
  );
}
