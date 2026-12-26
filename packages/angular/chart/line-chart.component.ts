import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  buildAreaPath,
  buildLinePath,
  computeChartTooltipPosition,
  computeNiceScale,
  formatCompactNumber,
  getChartSeriesColor,
  type ChartSeries,
  type Point2D,
} from '@biwork/core';

let nextLineId = 0;

@Component({
  selector: 'bw-line-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()" style="width: 100%;">
      <div #wrapEl class="bw-chart__svg-wrap" [style.height.px]="height()">
        <svg
          class="bw-chart__svg"
          [attr.viewBox]="'0 0 ' + svgWidth() + ' ' + height()"
          role="img"
          aria-label="Line chart"
          (mousemove)="onMouseMove($event)"
          (mouseleave)="onMouseLeave()"
        >
          @if (area()) {
            <defs>
              @for (g of seriesGeom(); track g.key; let i = $index) {
                <linearGradient [attr.id]="baseId + '-g-' + i" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" [attr.stop-color]="g.color" stop-opacity="0.24" />
                  <stop offset="100%" [attr.stop-color]="g.color" stop-opacity="0.01" />
                </linearGradient>
              }
            </defs>
          }

          @for (t of yTicks(); track t.value) {
            @if (showGrid()) {
              <line
                [attr.x1]="pad().left"
                [attr.y1]="t.y"
                [attr.x2]="svgWidth() - pad().right"
                [attr.y2]="t.y"
                class="bw-chart__grid-line"
              />
            }
            @if (showAxes()) {
              <text
                [attr.x]="pad().left - 8"
                [attr.y]="t.y + 4"
                text-anchor="end"
                class="bw-chart__axis-label"
              >
                {{ t.label }}
              </text>
            }
          }

          @if (showAxes()) {
            <line
              [attr.x1]="pad().left"
              [attr.y1]="baselineY()"
              [attr.x2]="svgWidth() - pad().right"
              [attr.y2]="baselineY()"
              class="bw-chart__axis-line"
            />
          }

          @if (hoveredX() !== null) {
            <line
              [attr.x1]="hoveredX()"
              [attr.y1]="pad().top"
              [attr.x2]="hoveredX()"
              [attr.y2]="baselineY()"
              class="bw-chart__crosshair"
            />
          }

          @for (g of seriesGeom(); track g.key; let i = $index) {
            @if (area() && g.areaPath) {
              <path [attr.d]="g.areaPath" [attr.fill]="'url(#' + baseId + '-g-' + i + ')'" />
            }
            <path
              [attr.d]="g.linePath"
              class="bw-chart__line"
              [attr.stroke]="g.color"
              stroke-width="2.25"
            />
            @for (pt of g.points; track $index) {
              @if (showDots() || hoveredIdx() === $index) {
                <circle
                  [attr.cx]="pt.x"
                  [attr.cy]="pt.y"
                  [attr.r]="hoveredIdx() === $index ? 4.5 : 3"
                  [attr.fill]="g.color"
                  class="bw-chart__dot"
                />
              }
            }
          }

          @for (b of hoverBands(); track b.index) {
            <g (mouseenter)="hoveredIdx.set(b.index)">
              <rect
                [attr.x]="b.x"
                [attr.y]="pad().top"
                [attr.width]="b.w"
                [attr.height]="plotH()"
                fill="transparent"
              />
              @if (showAxes()) {
                <text
                  [attr.x]="b.cx"
                  [attr.y]="height() - 8"
                  text-anchor="middle"
                  class="bw-chart__axis-label"
                >
                  {{ b.label }}
                </text>
              }
            </g>
          }
        </svg>

        @if (hoveredIdx() !== null && tooltipPos(); as pos) {
          <div
            #tooltipEl
            class="bw-chart__tooltip"
            [style.left.px]="pos.left"
            [style.top.px]="pos.top"
          >
            <div class="bw-chart__tooltip-title">{{ labels()[hoveredIdx()!] }}</div>
            @for (g of seriesGeom(); track g.key) {
              <div class="bw-chart__tooltip-row">
                <span style="display: inline-flex; align-items: center; gap: 0.35rem;">
                  <span class="bw-chart__legend-dot" [style.background-color]="g.color"></span>
                  {{ g.label }}
                </span>
                <span class="bw-chart__tooltip-val">
                  {{ formatValue()(g.data[hoveredIdx()!] ?? 0) }}
                </span>
              </div>
            }
          </div>
        }
      </div>

      @if (showLegend() && series().length > 1) {
        <div class="bw-chart__legend">
          @for (g of seriesGeom(); track g.key) {
            <span class="bw-chart__legend-item">
              <span class="bw-chart__legend-dot" [style.background-color]="g.color"></span>
              {{ g.label }}
            </span>
          }
        </div>
      }
    </div>
  `,
})
export class BwLineChartComponent {
  readonly baseId = `bw-line-${++nextLineId}`;
  private readonly destroyRef = inject(DestroyRef);
  private readonly wrapEl = viewChild<ElementRef<HTMLDivElement>>('wrapEl');
  private readonly tooltipEl = viewChild<ElementRef<HTMLDivElement>>('tooltipEl');
  protected readonly svgWidth = signal(520);

  readonly labels = input.required<ReadonlyArray<string>>();
  readonly series = input.required<ReadonlyArray<ChartSeries>>();
  readonly height = input(240);
  readonly smooth = input(true);
  readonly area = input(false);
  readonly showDots = input(true);
  readonly showGrid = input(true);
  readonly showLegend = input(true);
  readonly showAxes = input(true);
  readonly formatValue = input<(value: number) => string>(formatCompactNumber);
  readonly className = input('');

  protected readonly hoveredIdx = signal<number | null>(null);
  private readonly pointer = signal<{ x: number; y: number } | null>(null);

  constructor() {
    afterNextRender(() => {
      const el = this.wrapEl()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const measure = () => {
        const next = Math.round(el.getBoundingClientRect().width);
        if (next > 0) this.svgWidth.set(next);
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      this.destroyRef.onDestroy(() => ro.disconnect());
    });
  }

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-chart ${this.className()}` : 'bw-chart',
  );

  protected readonly pad = computed(() => ({
    top: 14,
    right: 16,
    bottom: this.showAxes() ? 28 : 8,
    left: this.showAxes() ? 44 : 8,
  }));

  protected readonly plotW = computed(() => this.svgWidth() - this.pad().left - this.pad().right);
  protected readonly plotH = computed(() => this.height() - this.pad().top - this.pad().bottom);
  protected readonly baselineY = computed(() => this.pad().top + this.plotH());

  private readonly scale = computed(() =>
    computeNiceScale(this.series().flatMap((s) => s.data), 4),
  );

  protected readonly yTicks = computed(() => {
    const s = this.scale();
    const span = s.max - s.min || 1;
    const p = this.pad();
    const ph = this.plotH();
    const fmt = this.formatValue();
    return s.ticks.map((value) => ({
      value,
      y: p.top + ph - ((value - s.min) / span) * ph,
      label: fmt(value),
    }));
  });

  private xForIndex(i: number): number {
    const count = Math.max(1, this.labels().length);
    return count === 1
      ? this.pad().left + this.plotW() / 2
      : this.pad().left + (i / (count - 1)) * this.plotW();
  }

  protected readonly seriesGeom = computed(() => {
    const s = this.scale();
    const span = s.max - s.min || 1;
    const p = this.pad();
    const ph = this.plotH();
    const base = this.baselineY();
    const lbl = this.labels();
    const sm = this.smooth();

    return this.series().map((ser, sIdx) => {
      const color = getChartSeriesColor(sIdx, ser.color);
      const points: Point2D[] = lbl.map((_, i) => ({
        x: this.xForIndex(i),
        y: p.top + ph - (((ser.data[i] ?? 0) - s.min) / span) * ph,
      }));
      return {
        ...ser,
        color,
        points,
        linePath: buildLinePath(points, sm),
        areaPath: buildAreaPath(points, base, sm),
      };
    });
  });

  protected readonly hoverBands = computed(() => {
    const lbl = this.labels();
    const count = lbl.length;
    const p = this.pad();
    const bandW = this.plotW() / Math.max(1, count - 1);
    return lbl.map((label, index) => {
      const cx = this.xForIndex(index);
      return {
        index,
        label,
        cx,
        x: index === 0 ? p.left : cx - bandW / 2,
        w: index === 0 || index === count - 1 ? bandW / 2 : bandW,
      };
    });
  });

  protected readonly hoveredX = computed(() => {
    const idx = this.hoveredIdx();
    return idx === null ? null : this.xForIndex(idx);
  });

  protected readonly tooltipPos = computed(() => {
    const p = this.pointer();
    if (this.hoveredIdx() === null || !p) return null;
    const el = this.tooltipEl()?.nativeElement;
    const rect = this.wrapEl()?.nativeElement.getBoundingClientRect();
    return computeChartTooltipPosition(p.x, p.y, el?.offsetWidth || 168, el?.offsetHeight || 76, rect);
  });

  protected onMouseMove(event: MouseEvent): void {
    this.pointer.set({ x: event.clientX, y: event.clientY });
  }

  protected onMouseLeave(): void {
    this.hoveredIdx.set(null);
    this.pointer.set(null);
  }
}
