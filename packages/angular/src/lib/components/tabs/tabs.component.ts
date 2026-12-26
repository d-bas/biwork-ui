import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InjectionToken,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
  type Signal,
} from '@angular/core';
import {
  getTabClasses,
  getTabsClasses,
  type BiWorkSize,
  type TabsOrientation,
  type TabsVariant,
} from '@biwork/core';

let nextTabsId = 0;

export interface BwTabsContext {
  baseId: string;
  value: Signal<string>;
  orientation: Signal<TabsOrientation>;
  variant: Signal<TabsVariant>;
  select: (next: string) => void;
}

export const BW_TABS = new InjectionToken<BwTabsContext>('BW_TABS');

@Component({
  selector: 'bw-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_TABS,
      useExisting: forwardRef(() => BwTabsComponent),
    },
  ],
  template: `
    <div
      [class]="tabsClass()"
      [attr.data-orientation]="orientation()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwTabsComponent implements BwTabsContext {
  readonly baseId = `bw-tabs-${++nextTabsId}`;

  readonly value = model('');
  readonly orientation = input<TabsOrientation>('horizontal');
  readonly variant = input<TabsVariant>('underline');
  readonly size = input<BiWorkSize>('md');
  readonly fullWidth = input(false);
  readonly className = input('');

  protected readonly tabsClass = computed(() => getTabsClasses(this.className()));

  select(next: string): void {
    this.value.set(next);
  }
}

@Component({
  selector: 'bw-tab-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-tabs__bar" [style.max-height]="resolvedMaxHeight()">
      @if (showScrollButtons() && canPrev()) {
        <button
          type="button"
          class="bw-tabs__scroll-btn"
          [attr.aria-label]="isVertical() ? 'Scroll tabs up' : 'Scroll tabs left'"
          (click)="scrollByStep(-1)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            @if (isVertical()) {
              <path d="m18 15-6-6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            } @else {
              <path d="m15 18-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            }
          </svg>
        </button>
      }

      <div
        #listEl
        role="tablist"
        [attr.aria-orientation]="tabs.orientation()"
        class="bw-tabs__list"
        (scroll)="updateScrollState()"
        (keydown)="onKeyDown($event)"
      >
        <ng-content />
      </div>

      @if (showScrollButtons() && canNext()) {
        <button
          type="button"
          class="bw-tabs__scroll-btn"
          [attr.aria-label]="isVertical() ? 'Scroll tabs down' : 'Scroll tabs right'"
          (click)="scrollByStep(1)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            @if (isVertical()) {
              <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            } @else {
              <path d="m9 18 6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
            }
          </svg>
        </button>
      }
    </div>
  `,
})
export class BwTabListComponent implements AfterViewInit {
  protected readonly tabs = inject(BW_TABS);
  private readonly destroyRef = inject(DestroyRef);
  private readonly listEl = viewChild<ElementRef<HTMLDivElement>>('listEl');

  readonly showScrollButtons = input(true);
  readonly maxHeight = input<number | string | undefined>(undefined);

  protected readonly canPrev = signal(false);
  protected readonly canNext = signal(false);
  protected readonly isVertical = computed(() => this.tabs.orientation() === 'vertical');
  protected readonly resolvedMaxHeight = computed(() => {
    const h = this.maxHeight();
    if (h === undefined) return null;
    return typeof h === 'number' ? `${h}px` : h;
  });

  ngAfterViewInit(): void {
    const el = this.listEl()?.nativeElement;
    if (!el) return;
    queueMicrotask(() => this.updateScrollState());

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this.updateScrollState())
        : null;
    ro?.observe(el);
    const onResize = () => this.updateScrollState();
    window.addEventListener('resize', onResize);

    this.destroyRef.onDestroy(() => {
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    });
  }

  protected updateScrollState(): void {
    const el = this.listEl()?.nativeElement;
    if (!el) return;
    if (this.isVertical()) {
      this.canPrev.set(el.scrollTop > 1);
      this.canNext.set(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    } else {
      this.canPrev.set(el.scrollLeft > 1);
      this.canNext.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    }
  }

  protected scrollByStep(dir: -1 | 1): void {
    const el = this.listEl()?.nativeElement;
    if (!el) return;
    const step = this.isVertical()
      ? Math.max(120, el.clientHeight * 0.6)
      : Math.max(160, el.clientWidth * 0.6);
    el.scrollBy({
      top: this.isVertical() ? dir * step : 0,
      left: this.isVertical() ? 0 : dir * step,
      behavior: 'smooth',
    });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const el = this.listEl()?.nativeElement;
    if (!el) return;
    const prevKey = this.isVertical() ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = this.isVertical() ? 'ArrowDown' : 'ArrowRight';
    if (![prevKey, nextKey, 'Home', 'End'].includes(event.key)) return;

    const items = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    let nextIdx = currentIdx;
    if (event.key === nextKey) nextIdx = (currentIdx + 1) % items.length;
    else if (event.key === prevKey) nextIdx = (currentIdx - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = items.length - 1;

    event.preventDefault();
    const nextTab = items[nextIdx];
    nextTab?.focus();
    nextTab?.click();
    nextTab?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
}

@Component({
  selector: 'bw-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [id]="tabId()"
      type="button"
      role="tab"
      [attr.aria-selected]="isActive()"
      [attr.aria-controls]="panelId()"
      [attr.tabindex]="isActive() ? 0 : -1"
      [disabled]="disabled()"
      [class]="tabClass()"
      [attr.data-active]="isActive() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      (click)="handleClick($event)"
    >
      <span class="bw-tab__icon"><ng-content select="[bwTabIcon]" /></span>
      <span class="bw-tab__label"><ng-content /></span>
      <span class="bw-tab__end"><ng-content select="[bwTabEnd]" /></span>
    </button>
  `,
})
export class BwTabComponent {
  private readonly tabs = inject(BW_TABS);

  readonly value = input.required<string>();
  readonly disabled = input(false);
  readonly className = input('');

  protected readonly isActive = computed(() => this.tabs.value() === this.value());
  protected readonly tabId = computed(() => `${this.tabs.baseId}-tab-${this.value()}`);
  protected readonly panelId = computed(() => `${this.tabs.baseId}-panel-${this.value()}`);
  protected readonly tabClass = computed(() => getTabClasses(this.className()));

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.tabs.select(this.value());
    (event.currentTarget as HTMLElement).scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'smooth',
    });
  }
}

@Component({
  selector: 'bw-tab-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [id]="panelId()"
      role="tabpanel"
      [attr.aria-labelledby]="tabId()"
      [hidden]="!isActive()"
      tabindex="0"
      class="bw-tabs__panel"
    >
      @if (isActive()) {
        <ng-content />
      }
    </div>
  `,
})
export class BwTabPanelComponent {
  private readonly tabs = inject(BW_TABS);

  readonly value = input.required<string>();

  protected readonly isActive = computed(() => this.tabs.value() === this.value());
  protected readonly tabId = computed(() => `${this.tabs.baseId}-tab-${this.value()}`);
  protected readonly panelId = computed(() => `${this.tabs.baseId}-panel-${this.value()}`);
}
