import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { computeGaugeGeometry, resolveChartToneColor, type ChartTone } from '@biwork/core';

@Component({
  selector: 'bw-gauge-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="rootClass()"
      [attr.data-compact]="compact() ? 'true' : null"
      [style.width.px]="size()"
      [style.height.px]="boxHeight()"
      role="img"
      [attr.aria-label]="'Gauge ' + roundedPercent() + '%'"
    >
      <svg
        [attr.width]="size()"
        [attr.height]="boxHeight()"
        [attr.viewBox]="'0 0 ' + size() + ' ' + size()"
      >
        <path
          [attr.d]="geom().path"
          class="bw-gauge-chart__track"
          [attr.stroke-width]="strokeWidth()"
        />
        <path
          [attr.d]="geom().path"
          class="bw-gauge-chart__arc"
          [attr.stroke]="strokeColor()"
          [attr.stroke-width]="strokeWidth()"
          [attr.stroke-dasharray]="geom().length + ' ' + geom().length"
          [attr.stroke-dashoffset]="geom().dashOffset"
        />
      </svg>

      <div class="bw-gauge-chart__center">
        <span class="bw-gauge-chart__value">{{ valueLabel() ?? (roundedPercent() + '%') }}</span>
        @if (label() && !compact()) {
          <span class="bw-gauge-chart__label">{{ label() }}</span>
        }
      </div>
    </div>
  `,
})
export class BwGaugeChartComponent {
  readonly value = input.required<number>();
  readonly min = input(0);
  readonly max = input(100);
  readonly size = input(136);
  readonly strokeWidth = input(10);
  readonly tone = input<ChartTone>('primary');
  readonly color = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly valueLabel = input<string | undefined>(undefined);
  readonly compact = input(false);
  readonly className = input('');

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-gauge-chart ${this.className()}` : 'bw-gauge-chart',
  );
  protected readonly strokeColor = computed(
    () => this.color() ?? resolveChartToneColor(this.tone()),
  );
  protected readonly boxHeight = computed(() => (this.compact() ? this.size() : this.size() * 0.78));
  protected readonly geom = computed(() =>
    computeGaugeGeometry(
      this.value(),
      this.min(),
      this.max(),
      this.size(),
      this.strokeWidth(),
      this.compact() ? -140 : -115,
      this.compact() ? 140 : 115,
    ),
  );
  protected readonly roundedPercent = computed(() => Math.round(this.geom().percent));
}
