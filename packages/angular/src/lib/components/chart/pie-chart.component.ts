import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  computeChartTooltipPosition,
  computePieSlices,
  formatCompactNumber,
  type ChartSlice,
} from '@biwork/core';

@Component({
  selector: 'bw-pie-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #rootEl [class]="rootClass()" [attr.data-legend-position]="legendPosition()">
      <div class="bw-pie-chart__ring" [style.width.px]="size()" [style.height.px]="size()">
        <svg
          [attr.width]="size()"
          [attr.height]="size()"
          [attr.viewBox]="'0 0 ' + size() + ' ' + size()"
          role="img"
          aria-label="Pie chart"
          (mousemove)="onMouseMove($event)"
          (mouseleave)="onMouseLeave()"
        >
          @for (s of slices(); track s.index) {
            <path
              [attr.d]="s.path"
              [attr.fill]="s.color"
              stroke="var(--bw-color-surface)"
              stroke-width="1.5"
              class="bw-pie-chart__slice"
              [attr.data-dimmed]="hoveredIdx() !== null && hoveredIdx() !== s.index ? 'true' : null"
              (mouseenter)="hoveredIdx.set(s.index)"
            />
          }
        </svg>

        @if (innerRatio() > 0) {
          <div class="bw-pie-chart__center">
            <span class="bw-pie-chart__center-value">{{ displayCenterValue() }}</span>
            <span class="bw-pie-chart__center-label">{{ displayCenterLabel() }}</span>
          </div>
        }
      </div>

      @if (hoveredSlice(); as slice) {
        @if (tooltipPos(); as pos) {
          <div
            #tooltipEl
            class="bw-chart__tooltip"
            [style.left.px]="pos.left"
            [style.top.px]="pos.top"
          >
            <div class="bw-chart__tooltip-row">
              <span style="display: inline-flex; align-items: center; gap: 0.35rem;">
                <span class="bw-chart__legend-dot" [style.background-color]="slice.color"></span>
                {{ slice.label }}
              </span>
              <span class="bw-chart__tooltip-val">
                {{ formatValue()(slice.value) }} ({{ slice.percent.toFixed(1) }}%)
              </span>
            </div>
          </div>
        }
      }

      @if (showLegend()) {
        <div class="bw-chart__legend bw-chart__legend--vertical">
          @for (s of slices(); track s.index) {
            <span
              class="bw-chart__legend-item"
              style="cursor: pointer;"
              [style.opacity]="hoveredIdx() !== null && hoveredIdx() !== s.index ? 0.5 : 1"
              (mouseenter)="hoveredIdx.set(s.index)"
              (mouseleave)="hoveredIdx.set(null)"
            >
              <span class="bw-chart__legend-dot" [style.background-color]="s.color"></span>
              <span>{{ s.label }}</span>
              <span class="bw-chart__legend-value">
                {{ formatValue()(s.value) }} ({{ s.percent.toFixed(0) }}%)
              </span>
            </span>
          }
        </div>
      }
    </div>
  `,
})
export class BwPieChartComponent {
  readonly data = input.required<ReadonlyArray<ChartSlice>>();
  readonly size = input(180);
  readonly innerRatio = input(0.62);
  readonly centerValue = input<string | number | undefined>(undefined);
  readonly centerLabel = input<string | undefined>(undefined);
  readonly showLegend = input(true);
  readonly legendPosition = input<'right' | 'bottom'>('right');
  readonly formatValue = input<(value: number) => string>(formatCompactNumber);
  readonly className = input('');

  private readonly rootEl = viewChild<ElementRef<HTMLDivElement>>('rootEl');
  private readonly tooltipEl = viewChild<ElementRef<HTMLDivElement>>('tooltipEl');
  protected readonly hoveredIdx = signal<number | null>(null);
  private readonly pointer = signal<{ x: number; y: number } | null>(null);

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-pie-chart ${this.className()}` : 'bw-pie-chart',
  );
  protected readonly slices = computed(() =>
    computePieSlices(this.data(), this.size(), this.innerRatio()),
  );
  protected readonly hoveredSlice = computed(() => {
    const idx = this.hoveredIdx();
    return idx !== null ? this.slices()[idx] : null;
  });
  protected readonly tooltipPos = computed(() => {
    const p = this.pointer();
    if (!this.hoveredSlice() || !p) return null;
    const el = this.tooltipEl()?.nativeElement;
    const rect = this.rootEl()?.nativeElement.getBoundingClientRect();
    return computeChartTooltipPosition(p.x, p.y, el?.offsetWidth || 160, el?.offsetHeight || 56, rect);
  });

  protected onMouseMove(event: MouseEvent): void {
    this.pointer.set({ x: event.clientX, y: event.clientY });
  }

  protected onMouseLeave(): void {
    this.hoveredIdx.set(null);
    this.pointer.set(null);
  }
  protected readonly total = computed(() =>
    this.slices().reduce((sum, s) => sum + s.value, 0),
  );
  protected readonly displayCenterValue = computed(() => {
    const idx = this.hoveredIdx();
    if (idx !== null && this.slices()[idx]) {
      return `${this.slices()[idx].percent.toFixed(1)}%`;
    }
    return this.centerValue() ?? this.formatValue()(this.total());
  });
  protected readonly displayCenterLabel = computed(() => {
    const idx = this.hoveredIdx();
    if (idx !== null && this.slices()[idx]) {
      return this.slices()[idx].label;
    }
    return this.centerLabel() ?? 'Total';
  });
}
