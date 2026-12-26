import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  output,
  signal,
  type Signal,
} from '@angular/core';
import { getBreadcrumbClasses, type BiWorkSize } from '@biwork/core';

export interface BwBreadcrumbContext {
  separator: Signal<string | undefined>;
  total: Signal<number>;
  maxItems: Signal<number | undefined>;
  expanded: Signal<boolean>;
  expand: () => void;
}

export const BW_BREADCRUMB = new InjectionToken<BwBreadcrumbContext>('BW_BREADCRUMB');

@Component({
  selector: 'bw-breadcrumb-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.display]': 'isHidden() ? "none" : "inline-flex"',
  },
  template: `
    <li class="bw-breadcrumb__item">
      @if (current()) {
        <span aria-current="page" class="bw-breadcrumb__current">
          <span class="bw-breadcrumb__icon" aria-hidden="true"><ng-content select="[bwBreadcrumbIcon]" /></span>
          <span class="bw-breadcrumb__label"><ng-content /></span>
        </span>
      } @else if (href()) {
        <a [href]="href()" class="bw-breadcrumb__link" (click)="itemClick.emit($event)">
          <span class="bw-breadcrumb__icon" aria-hidden="true"><ng-content select="[bwBreadcrumbIcon]" /></span>
          <span class="bw-breadcrumb__label"><ng-content /></span>
        </a>
      } @else {
        <button type="button" class="bw-breadcrumb__link" (click)="itemClick.emit($event)">
          <span class="bw-breadcrumb__icon" aria-hidden="true"><ng-content select="[bwBreadcrumbIcon]" /></span>
          <span class="bw-breadcrumb__label"><ng-content /></span>
        </button>
      }
    </li>

    @if (showSeparator()) {
      <li class="bw-breadcrumb__separator" aria-hidden="true">
        @if (crumb?.separator()) {
          {{ crumb!.separator() }}
        } @else {
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </li>
    }

    @if (showEllipsisAfter()) {
      <li class="bw-breadcrumb__item">
        <button
          type="button"
          class="bw-breadcrumb__ellipsis"
          aria-label="Show full breadcrumb path"
          (click)="crumb?.expand()"
        >
          …
        </button>
      </li>
      <li class="bw-breadcrumb__separator" aria-hidden="true">
        @if (crumb?.separator()) {
          {{ crumb!.separator() }}
        } @else {
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
      </li>
    }
  `,
})
export class BwBreadcrumbItemComponent {
  protected readonly crumb = inject(BW_BREADCRUMB, { optional: true });

  readonly href = input<string | undefined>(undefined);
  readonly current = input(false);
  readonly itemClick = output<MouseEvent>();

  readonly index = signal(0);

  private readonly shouldCollapse = computed(() => {
    if (!this.crumb || this.crumb.expanded()) return false;
    const max = this.crumb.maxItems();
    return max !== undefined && max >= 2 && this.crumb.total() > max;
  });

  protected readonly isHidden = computed(() => {
    if (!this.shouldCollapse() || !this.crumb) return false;
    const idx = this.index();
    const total = this.crumb.total();
    const tailCount = this.crumb.maxItems()! - 1;
    return idx > 0 && idx < total - tailCount;
  });

  protected readonly showEllipsisAfter = computed(
    () => this.shouldCollapse() && this.index() === 0,
  );

  protected readonly showSeparator = computed(() => {
    if (!this.crumb || this.isHidden()) return false;
    return this.index() < this.crumb.total() - 1;
  });
}

@Component({
  selector: 'bw-breadcrumb',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_BREADCRUMB,
      useExisting: forwardRef(() => BwBreadcrumbComponent),
    },
  ],
  template: `
    <nav [attr.aria-label]="ariaLabel()" [class]="breadcrumbClass()" [attr.data-size]="size()">
      <ol class="bw-breadcrumb__list">
        <ng-content />
      </ol>
    </nav>
  `,
})
export class BwBreadcrumbComponent implements BwBreadcrumbContext {
  readonly items = contentChildren(BwBreadcrumbItemComponent);

  readonly separator = input<string | undefined>(undefined);
  readonly maxItems = input<number | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly ariaLabel = input('Breadcrumb');
  readonly className = input('');

  readonly expanded = signal(false);
  readonly total = computed(() => this.items().length);
  protected readonly breadcrumbClass = computed(() => getBreadcrumbClasses(this.className()));

  constructor() {
    effect(() => {
      this.items().forEach((item, idx) => item.index.set(idx));
    });
  }

  expand(): void {
    this.expanded.set(true);
  }
}
