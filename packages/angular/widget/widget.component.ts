import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getWidgetClasses,
  getWidgetDeltaClasses,
  type WidgetDeltaDirection,
  type WidgetDeltaVariant,
  type WidgetMetricSize,
  type WidgetPadding,
  type WidgetVariant,
} from '@biwork/core';
import { BwEmptyStateComponent } from '@biwork/angular/empty-state';
import { BwSkeletonComponent } from '@biwork/angular/skeleton';

@Component({
  selector: 'bw-widget',
  standalone: true,
  imports: [BwEmptyStateComponent, BwSkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.grid-column]': 'gridColumnStyle()',
  },
  template: `
    <section
      [class]="rootClass()"
      [attr.data-variant]="variant()"
      [attr.data-padding]="padding()"
    >
      <header class="bw-widget__header">
        <div class="bw-widget__header-start">
          <span class="bw-widget__icon" aria-hidden="true">
            <ng-content select="[bwWidgetIcon]" />
          </span>
          @if (title() || subtitle()) {
            <div class="bw-widget__titles">
              @if (title()) {
                <h3 class="bw-widget__title">{{ title() }}</h3>
              }
              @if (subtitle()) {
                <p class="bw-widget__subtitle">{{ subtitle() }}</p>
              }
            </div>
          }
        </div>
        <div class="bw-widget__header-end">
          <ng-content select="[bwWidgetHeaderEnd]" />
          @if (meta()) {
            <span>{{ meta() }}</span>
          }
        </div>
      </header>

      <div class="bw-widget__body">
        @if (loading()) {
          <div class="bw-widget__loading" aria-busy="true">
            <bw-skeleton variant="text" width="38%" />
            <bw-skeleton variant="rect" height="96px" radius="var(--bw-radius-md)" />
          </div>
        } @else if (empty()) {
          <bw-empty-state size="sm" [title]="emptyTitle()" [description]="emptyDescription()" />
        } @else {
          <ng-content />
        }
      </div>

      <footer class="bw-widget__footer">
        <ng-content select="[bwWidgetFooter]" />
      </footer>
    </section>
  `,
})
export class BwWidgetComponent {
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly meta = input<string | undefined>(undefined);
  readonly variant = input<WidgetVariant>('framed');
  readonly padding = input<WidgetPadding>('md');
  readonly colSpan = input<number | undefined>(undefined);
  readonly loading = input(false);
  readonly empty = input(false);
  readonly emptyTitle = input('No data yet');
  readonly emptyDescription = input('Connect a data source or adjust the date range.');
  readonly className = input('');

  protected readonly rootClass = computed(() => getWidgetClasses(this.className()));
  protected readonly gridColumnStyle = computed(() => {
    const span = this.colSpan();
    return span !== undefined ? `span ${span} / span ${span}` : null;
  });
}

@Component({
  selector: 'bw-widget-delta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="rootClass()"
      [attr.data-direction]="direction()"
      [attr.data-variant]="variant()"
    >
      @if (direction() === 'up') {
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
          <path d="M12 19V5m0 0-6 6m6-6 6 6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      } @else if (direction() === 'down') {
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
          <path d="M12 5v14m0 0 6-6m-6 6-6-6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      }
      <span><ng-content /></span>
    </span>
  `,
})
export class BwWidgetDeltaComponent {
  readonly direction = input<WidgetDeltaDirection>('up');
  readonly variant = input<WidgetDeltaVariant>('plain');
  readonly className = input('');

  protected readonly rootClass = computed(() => getWidgetDeltaClasses(this.className()));
}

@Component({
  selector: 'bw-widget-metrics',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="rootClass()"
      [attr.data-dividers]="dividers() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwWidgetMetricsComponent {
  readonly dividers = input(true);
  readonly className = input('');

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-widget-metrics ${this.className()}` : 'bw-widget-metrics',
  );
}

@Component({
  selector: 'bw-widget-metric',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()" [attr.data-size]="size()">
      <div class="bw-widget-metric__main">
        <span class="bw-widget-metric__label">{{ label() }}</span>
        <div class="bw-widget-metric__value-row">
          <span class="bw-widget-metric__value">{{ value() }}</span>
          <ng-content select="[bwMetricDelta]" />
        </div>
        <div class="bw-widget-metric__meta">
          <ng-content select="[bwMetricMeta]" />
        </div>
      </div>

      <div class="bw-widget-metric__visual">
        <ng-content select="[bwMetricVisual]" />
      </div>
    </div>
  `,
})
export class BwWidgetMetricComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly size = input<WidgetMetricSize>('md');
  readonly className = input('');

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-widget-metric ${this.className()}` : 'bw-widget-metric',
  );
}

@Component({
  selector: 'bw-widget-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="rootClass()"
      [style.--bw-wg-cols]="columns()"
      [style.--bw-wg-gap]="gapCss()"
    >
      <ng-content />
    </div>
  `,
})
export class BwWidgetGridComponent {
  readonly columns = input(12);
  readonly gap = input<number | string>('1rem');
  readonly className = input('');

  protected readonly rootClass = computed(() =>
    this.className() ? `bw-widget-grid ${this.className()}` : 'bw-widget-grid',
  );
  protected readonly gapCss = computed(() => {
    const g = this.gap();
    return typeof g === 'number' ? `${g}px` : g;
  });
}
