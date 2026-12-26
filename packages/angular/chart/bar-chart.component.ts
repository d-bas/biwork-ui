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
  computeChartTooltipPosition,
  computeNiceScale,
  formatCompactNumber,
  getChartSeriesColor,
  type BarChartOrientation,
  type ChartSeries,
} from '@biwork/core';

interface BarRect {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  color: string;
}

@Component({
  selector: 'bw-bar-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()" style="width: 100%;">
      <div #wrapEl class="bw-chart__svg-wrap" [style.height.px]="height()">
        <svg
          class="bw-chart__svg"
          [attr.viewBox]="'0 0 ' + svgWidth() + ' ' + height()"
          role="img"
          aria-label="Bar chart"
          (mousemove)="onMouseMove($event)"
          (mouseleave)="onMouseLeave()"
        >
          @if (orientation() === 'vertical') {
            @for (t of yTicks(); track t.value) {
              @if (showGrid()) {
                <line
                  [attr.x1]="pad().left"
                  [attr.y1]="t.pos"
                  [attr.x2]="svgWidth() - pad().right"
                  [attr.y2]="t.pos"
                  class="bw-chart__grid-line"
                />
              }
              @if (showAxes()) {
                <text
                  [attr.x]="pad().left - 8"
                  [attr.y]="t.pos + 4"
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
                [attr.y1]="pad().top + plotH()"
                [attr.x2]="svgWidth() - pad().right"
                [attr.y2]="pad().top + plotH()"
                class="bw-chart__axis-line"
              />
            }
          } @else {
            @for (t of xTicks(); track t.value) {
              @if (showGrid()) {
                <line
                  [attr.x1]="t.pos"
                  [attr.y1]="pad().top"
                  [attr.x2]="t.pos"
                  [attr.y2]="pad().top + plotH()"
                  class="bw-chart__grid-line"
                />
              }
              @if (showAxes()) {
                <text
                  [attr.x]="t.pos"
                  [attr.y]="height() - 8"
                  text-anchor="middle"
                  class="bw-chart__axis-label"
                >
                  {{ t.label }}
                </text>
              }
            }
          }

          @for (cat of categories(); track cat.index) {
            <g (mouseenter)="hoveredIdx.set(cat.index)">
              <rect
                [attr.x]="cat.hitX"
                [attr.y]="cat.hitY"
                [attr.width]="cat.hitW"
                [attr.height]="cat.hitH"
                fill="transparent"
              />
              @for (b of cat.bars; track b.key) {
                <rect
                  class="bw-chart__bar"
                  [attr.data-dimmed]="hoveredIdx() !== null && hoveredIdx() !== cat.index ? 'true' : null"
                  [attr.x]="b.x"
                  [attr.y]="b.y"
                  [attr.width]="b.width"
                  [attr.height]="b.height"
                  [attr.rx]="b.rx"
                  [attr.fill]="b.color"
                />
              }
              @if (showAxes()) {
                <text
                  [attr.x]="cat.labelX"
                  [attr.y]="cat.labelY"
                  [attr.text-anchor]="orientation() === 'vertical' ? 'middle' : 'end'"
                  class="bw-chart__axis-label"
                >
                  {{ cat.label }}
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
            @for (item of legendItems(); track item.key) {
              <div class="bw-chart__tooltip-row">
                <span style="display: inline-flex; align-items: center; gap: 0.35rem;">
                  <span class="bw-chart__legend-dot" [style.background-color]="item.color"></span>
                  {{ item.label }}
                </span>
                <span class="bw-chart__tooltip-val">
                  {{ formatValue()(item.data[hoveredIdx()!] ?? 0) }}
                </span>
              </div>
            }
          </div>
        }
      </div>

      @if (showLegend() && series().length > 1) {
        <div class="bw-chart__legend">
          @for (item of legendItems(); track item.key) {
            <span class="bw-chart__legend-item">
              <span class="bw-chart__legend-dot" [style.background-color]="item.color"></span>
              {{ item.label }}
            </span>
          }
        </div>
      }
    </div>
  `,
})
export class BwBarChartComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly wrapEl = viewChild<ElementRef<HTMLDivElement>>('wrapEl');
  private readonly tooltipEl = viewChild<ElementRef<HTMLDivElement>>('tooltipEl');
  protected readonly svgWidth = signal(520);

  readonly labels = input.required<ReadonlyArray<string>>();
  readonly series = input.required<ReadonlyArray<ChartSeries>>();
  readonly orientation = input<BarChartOrientation>('vertical');
  readonly stacked = input(false);
  readonly height = input(240);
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
    left: this.showAxes() ? (this.orientation() === 'horizontal' ? 76 : 42) : 8,
  }));

  protected readonly plotW = computed(() => this.svgWidth() - this.pad().left - this.pad().right);
  protected readonly plotH = computed(() => this.height() - this.pad().top - this.pad().bottom);

  private readonly scale = computed(() => {
    const ser = this.series();
    const lbl = this.labels();
    if (this.stacked()) {
      const totals = lbl.map((_, i) =>
        ser.reduce((sum, s) => sum + Math.max(0, s.data[i] ?? 0), 0),
      );
      return computeNiceScale(totals, 4);
    }
    return computeNiceScale(ser.flatMap((s) => s.data), 4);
  });

  protected readonly yTicks = computed(() => {
    const s = this.scale();
    const span = s.max - s.min || 1;
    const p = this.pad();
    const ph = this.plotH();
    const fmt = this.formatValue();
    return s.ticks.map((value) => ({
      value,
      pos: p.top + ph - ((value - s.min) / span) * ph,
      label: fmt(value),
    }));
  });

  protected readonly xTicks = computed(() => {
    const s = this.scale();
    const span = s.max - s.min || 1;
    const p = this.pad();
    const pw = this.plotW();
    const fmt = this.formatValue();
    return s.ticks.map((value) => ({
      value,
      pos: p.left + ((value - s.min) / span) * pw,
      label: fmt(value),
    }));
  });

  protected readonly legendItems = computed(() =>
    this.series().map((s, idx) => ({
      ...s,
      color: getChartSeriesColor(idx, s.color),
    })),
  );

  protected readonly categories = computed(() => {
    const lbl = this.labels();
    const ser = this.legendItems();
    const p = this.pad();
    const pw = this.plotW();
    const ph = this.plotH();
    const sc = this.scale();
    const span = sc.max - sc.min || 1;
    const catCount = Math.max(1, lbl.length);
    const sCount = Math.max(1, ser.length);
    const isStacked = this.stacked();
    const isVert = this.orientation() === 'vertical';

    return lbl.map((label, catIdx) => {
      const bars: BarRect[] = [];
      let stackCursor = 0;

      if (isVert) {
        const slotW = pw / catCount;
        const slotX = p.left + catIdx * slotW;
        const groupPad = Math.min(12, slotW * 0.22);
        const groupW = Math.max(4, slotW - groupPad * 2);
        const barGap = isStacked ? 0 : Math.min(4, groupW * 0.08);
        const singleW = isStacked ? groupW : Math.max(3, (groupW - barGap * (sCount - 1)) / sCount);
        const zeroY = p.top + ph - ((0 - sc.min) / span) * ph;

        ser.forEach((s, sIdx) => {
          const val = s.data[catIdx] ?? 0;
          if (isStacked) {
            const prev = stackCursor;
            stackCursor += Math.max(0, val);
            const topY = p.top + ph - ((stackCursor - sc.min) / span) * ph;
            const botY = p.top + ph - ((prev - sc.min) / span) * ph;
            bars.push({
              key: s.key,
              x: slotX + groupPad,
              y: topY,
              width: singleW,
              height: Math.max(0, botY - topY),
              rx: sIdx < ser.length - 1 ? 0 : 4,
              color: s.color,
            });
          } else {
            const valY = p.top + ph - ((val - sc.min) / span) * ph;
            bars.push({
              key: s.key,
              x: slotX + groupPad + sIdx * (singleW + barGap),
              y: Math.min(valY, zeroY),
              width: singleW,
              height: Math.max(1.5, Math.abs(zeroY - valY)),
              rx: 4,
              color: s.color,
            });
          }
        });

        return {
          index: catIdx,
          label,
          bars,
          hitX: slotX,
          hitY: p.top,
          hitW: slotW,
          hitH: ph,
          labelX: slotX + slotW / 2,
          labelY: this.height() - 8,
        };
      }

      const slotH = ph / catCount;
      const slotY = p.top + catIdx * slotH;
      const groupPad = Math.min(8, slotH * 0.2);
      const groupH = Math.max(4, slotH - groupPad * 2);
      const barH = isStacked ? groupH : Math.max(3, (groupH - (sCount - 1) * 2) / sCount);

      ser.forEach((s, sIdx) => {
        const val = Math.max(0, s.data[catIdx] ?? 0);
        if (isStacked) {
          const x = p.left + ((stackCursor - sc.min) / span) * pw;
          stackCursor += val;
          const endX = p.left + ((stackCursor - sc.min) / span) * pw;
          bars.push({
            key: s.key,
            x,
            y: slotY + groupPad,
            width: Math.max(0, endX - x),
            height: barH,
            rx: sIdx < ser.length - 1 ? 0 : 4,
            color: s.color,
          });
        } else {
          bars.push({
            key: s.key,
            x: p.left,
            y: slotY + groupPad + sIdx * (barH + 2),
            width: Math.max(1.5, ((val - sc.min) / span) * pw),
            height: barH,
            rx: 4,
            color: s.color,
          });
        }
      });

      return {
        index: catIdx,
        label,
        bars,
        hitX: p.left,
        hitY: slotY,
        hitW: pw,
        hitH: slotH,
        labelX: p.left - 8,
        labelY: slotY + slotH / 2 + 4,
      };
    });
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
