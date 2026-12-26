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
  computeSparklineGeometry,
  resolveChartToneColor,
  type ChartTone,
  type SparklineVariant,
} from '@biwork/core';

let nextSparkId = 0;

@Component({
  selector: 'bw-sparkline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span #rootEl [class]="rootClass()" role="img" [attr.aria-label]="ariaLabel()">
      <svg
        #svgEl
        class="bw-sparkline__svg"
        [attr.width]="width()"
        [attr.height]="height()"
        [attr.viewBox]="'0 0 ' + width() + ' ' + height()"
        [style.cursor]="interactive() ? 'crosshair' : null"
        (mousemove)="onMouseMove($event)"
        (mouseleave)="onMouseLeave()"
      >
        @if (variant() === 'area') {
          <defs>
            <linearGradient [attr.id]="gradId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" [attr.stop-color]="strokeColor()" stop-opacity="0.28" />
              <stop offset="100%" [attr.stop-color]="strokeColor()" stop-opacity="0.02" />
            </linearGradient>
          </defs>
        }

        @if (variant() === 'line' || variant() === 'area') {
          @if (variant() === 'area' && geom().areaPath) {
            <path [attr.d]="geom().areaPath" [attr.fill]="'url(#' + gradId + ')'" />
          }
          @if (geom().linePath) {
            <path
              [attr.d]="geom().linePath"
              class="bw-chart__line"
              [attr.stroke]="strokeColor()"
              [attr.stroke-width]="strokeWidth()"
            />
          }
          @if (hoveredPoint(); as pt) {
            <circle
              [attr.cx]="pt.x"
              [attr.cy]="pt.y"
              r="3.5"
              [attr.fill]="strokeColor()"
              stroke="var(--bw-color-surface)"
              stroke-width="1.5"
            />
          } @else if (showEndDot() && lastPoint(); as pt) {
            <circle
              [attr.cx]="pt.x"
              [attr.cy]="pt.y"
              r="2.5"
              [attr.fill]="strokeColor()"
              stroke="var(--bw-color-surface)"
              stroke-width="1.2"
            />
          }
        }

        @if (variant() === 'bar') {
          @for (b of geom().bars; track $index) {
            <rect
              [attr.x]="b.x"
              [attr.y]="b.y"
              [attr.width]="b.width"
              [attr.height]="b.height"
              rx="1.5"
              [attr.fill]="b.positive ? strokeColor() : 'var(--bw-color-error)'"
              [attr.opacity]="getBarOpacity($index)"
            />
          }
        }

        @if (variant() === 'winloss') {
          @for (b of geom().bars; track $index) {
            <rect
              [attr.x]="b.x"
              [attr.y]="b.positive ? 2 : height() / 2 + 1"
              [attr.width]="b.width"
              [attr.height]="winlossHeight()"
              rx="1"
              [attr.fill]="b.positive ? 'var(--bw-color-success)' : 'var(--bw-color-error)'"
              [attr.opacity]="hoveredIdx() !== null ? ($index === hoveredIdx() ? 1 : 0.35) : 1"
            />
          }
        }
      </svg>

      @if (hoveredValue() !== undefined && tooltipPos(); as pos) {
        <div
          #tooltipEl
          class="bw-chart__tooltip"
          [style.left.px]="pos.left"
          [style.top.px]="pos.top"
          style="padding: 0.25rem 0.4375rem;"
        >
          @if (hoveredLabel()) {
            <span style="color: var(--bw-color-foreground-muted); margin-inline-end: 0.35rem;">
              {{ hoveredLabel() }}:
            </span>
          }
          <span class="bw-chart__tooltip-val">{{ formatValue()(hoveredValue()!) }}</span>
        </div>
      }

      @if (valueLabel() !== undefined) {
        <span class="bw-sparkline__value">{{ valueLabel() }}</span>
      }
    </span>
  `,
})
export class BwSparklineComponent {
  readonly gradId = `bw-spark-${++nextSparkId}`;
  private readonly rootEl = viewChild<ElementRef<HTMLSpanElement>>('rootEl');
  private readonly svgEl = viewChild<ElementRef<SVGSVGElement>>('svgEl');
  private readonly tooltipEl = viewChild<ElementRef<HTMLDivElement>>('tooltipEl');

  readonly data = input.required<ReadonlyArray<number>>();
  readonly labels = input<ReadonlyArray<string> | undefined>(undefined);
  readonly variant = input<SparklineVariant>('line');
  readonly tone = input<ChartTone>('primary');
  readonly color = input<string | undefined>(undefined);
  readonly width = input(88);
  readonly height = input(24);
  readonly strokeWidth = input(1.75);
  readonly smooth = input(true);
  readonly showEndDot = input(true);
  readonly interactive = input(true);
  readonly formatValue = input<(value: number) => string>((v) => String(v));
  readonly valueLabel = input<string | number | undefined>(undefined);
  readonly ariaLabel = input('Sparkline chart');
  readonly className = input('');

  protected readonly hoveredIdx = signal<number | null>(null);
  private readonly pointer = signal<{ x: number; y: number } | null>(null);

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-sparkline ${this.className()}` : 'bw-sparkline',
  );
  protected readonly strokeColor = computed(
    () => this.color() ?? resolveChartToneColor(this.tone()),
  );
  protected readonly geom = computed(() =>
    computeSparklineGeometry(this.data(), this.width(), this.height(), 2, this.smooth()),
  );
  protected readonly lastPoint = computed(() => {
    const pts = this.geom().points;
    return pts.length > 0 ? pts[pts.length - 1] : null;
  });
  protected readonly hoveredPoint = computed(() => {
    const idx = this.hoveredIdx();
    return idx !== null ? this.geom().points[idx] ?? null : null;
  });
  protected readonly hoveredValue = computed(() => {
    const idx = this.hoveredIdx();
    return idx !== null ? this.data()[idx] : undefined;
  });
  protected readonly hoveredLabel = computed(() => {
    const idx = this.hoveredIdx();
    const lbl = this.labels();
    return idx !== null && lbl ? lbl[idx] : undefined;
  });
  protected readonly winlossHeight = computed(() => Math.max(2, this.height() / 2 - 3));
  protected readonly tooltipPos = computed(() => {
    const p = this.pointer();
    if (!this.interactive() || this.hoveredIdx() === null || !p) return null;
    const tip = this.tooltipEl()?.nativeElement;
    const rootRect = this.rootEl()?.nativeElement.getBoundingClientRect();
    return computeChartTooltipPosition(
      p.x,
      p.y,
      tip?.offsetWidth || 72,
      tip?.offsetHeight || 28,
      rootRect ? { left: rootRect.left, top: rootRect.top } : null,
      10,
    );
  });

  protected getBarOpacity(index: number): number {
    const h = this.hoveredIdx();
    if (h !== null) return index === h ? 1 : 0.35;
    return index === this.geom().bars.length - 1 ? 1 : 0.72;
  }

  protected onMouseMove(event: MouseEvent): void {
    const items = this.data();
    if (!this.interactive() || items.length === 0) return;
    const rect = this.svgEl()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const v = this.variant();
    const idx =
      v === 'bar' || v === 'winloss'
        ? Math.min(items.length - 1, Math.floor(ratio * items.length))
        : Math.round(ratio * Math.max(0, items.length - 1));
    this.hoveredIdx.set(idx);
    this.pointer.set({ x: event.clientX, y: event.clientY });
  }

  protected onMouseLeave(): void {
    this.hoveredIdx.set(null);
    this.pointer.set(null);
  }
}
