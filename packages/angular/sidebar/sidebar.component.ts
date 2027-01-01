import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InjectionToken,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  type Signal,
} from '@angular/core';
import {
  clampSideBarWidth,
  getSideBarLayoutClasses,
  getSideBarShellClasses,
  type OverlayPlacement,
  type SideBarHoverMode,
  type SideBarSide,
  type SideBarVariant,
} from '@biwork/core';
import { BwDividerComponent } from '@biwork/angular/divider';
import { BwTooltipComponent } from '@biwork/angular/tooltip';

export interface BwSideBarContext {
  side: Signal<SideBarSide>;
  collapsed: Signal<boolean>;
  hoverExpanded: Signal<boolean>;
  isIconOnly: Signal<boolean>;
  toggleCollapsed: () => void;
}

export const BW_SIDEBAR = new InjectionToken<BwSideBarContext>('BW_SIDEBAR');

function toCssLen(v: number | string): string {
  return typeof v === 'number' ? `${v}px` : v;
}

/* ===== Layout Shell ===== */
@Component({
  selector: 'bw-sidebar-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="layoutClass()">
      <ng-content />
    </div>
  `,
})
export class BwSideBarLayoutComponent {
  readonly className = input('');
  protected readonly layoutClass = computed(() => getSideBarLayoutClasses(this.className()));
}

@Component({
  selector: 'bw-sidebar-main',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'bw-sidebar-layout__main',
    style: 'display: block;',
  },
  template: `<ng-content />`,
})
export class BwSideBarMainComponent {}

/* ===== Root SideBar ===== */
@Component({
  selector: 'bw-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents;',
  },
  providers: [
    {
      provide: BW_SIDEBAR,
      useExisting: forwardRef(() => BwSideBarComponent),
    },
  ],
  template: `
    <div
      #shellEl
      [class]="shellClass()"
      [style.--bw-sb-width]="effectiveWidth()"
      [style.--bw-sb-collapsed-width]="collapsedWidthCss()"
      [attr.data-side]="side()"
      [attr.data-variant]="variant()"
      [attr.data-collapsed]="collapsed() ? 'true' : null"
      [attr.data-hover-expanded]="hoverExpanded() ? 'true' : null"
      [attr.data-hover-mode]="hoverMode()"
      [attr.data-resizing]="resizing() ? 'true' : null"
      (mouseenter)="onMouseEnter()"
      (mouseleave)="onMouseLeave()"
    >
      <aside class="bw-sidebar" [attr.data-icon-only]="isIconOnly() ? 'true' : null">
        <ng-content />

        @if (showToggle()) {
          <button
            type="button"
            class="bw-sidebar__edge-toggle"
            [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
            (click)="toggleCollapsed()"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              [style.transform]="chevronTransform()"
            >
              <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }
      </aside>

      @if (resizable() && !collapsed()) {
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          class="bw-sidebar__resizer"
          (pointerdown)="onResizeStart($event)"
        ></div>
      }
    </div>
  `,
})
export class BwSideBarComponent implements BwSideBarContext {
  private readonly destroyRef = inject(DestroyRef);
  private readonly shellEl = viewChild<ElementRef<HTMLElement>>('shellEl');

  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  readonly side = input<SideBarSide>('left');
  readonly variant = input<SideBarVariant>('surface');
  readonly collapsed = model(false);
  readonly expandOnHover = input(false);
  readonly hoverMode = input<SideBarHoverMode>('overlay');
  readonly hoverDelay = input(120);
  readonly hoverCloseDelay = input(160);
  readonly width = input<number | string>(264);
  readonly collapsedWidth = input<number | string>(64);
  readonly showToggle = input(false);
  readonly resizable = input(false);
  readonly minWidth = input(200);
  readonly maxWidth = input(420);
  readonly className = input('');

  readonly widthChange = output<number>();

  readonly hoverExpanded = signal(false);
  protected readonly resizing = signal(false);
  private readonly customWidth = signal<number | null>(null);

  readonly isIconOnly = computed(() => this.collapsed() && !this.hoverExpanded());
  protected readonly shellClass = computed(() => getSideBarShellClasses(this.className()));
  protected readonly effectiveWidth = computed(() => {
    const custom = this.customWidth();
    return custom !== null ? `${custom}px` : toCssLen(this.width());
  });
  protected readonly collapsedWidthCss = computed(() => toCssLen(this.collapsedWidth()));
  protected readonly chevronTransform = computed(() =>
    this.side() === 'left'
      ? this.collapsed()
        ? 'rotate(0deg)'
        : 'rotate(180deg)'
      : this.collapsed()
        ? 'rotate(180deg)'
        : 'rotate(0deg)',
  );

  constructor() {
    effect(() => {
      if (!this.collapsed()) {
        this.clearTimers();
        this.hoverExpanded.set(false);
      }
    });
    this.destroyRef.onDestroy(() => this.clearTimers());
  }

  private clearTimers(): void {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  toggleCollapsed(): void {
    this.clearTimers();
    this.hoverExpanded.set(false);
    this.collapsed.set(!this.collapsed());
  }

  protected onMouseEnter(): void {
    if (!this.expandOnHover() || !this.collapsed() || this.resizing()) return;
    this.clearTimers();
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      this.hoverExpanded.set(true);
    }, this.hoverDelay());
  }

  protected onMouseLeave(): void {
    if (!this.expandOnHover() || this.resizing()) return;
    this.clearTimers();
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.hoverExpanded.set(false);
    }, this.hoverCloseDelay());
  }

  protected onResizeStart(event: PointerEvent): void {
    if (!this.resizable() || this.collapsed()) return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = this.shellEl()?.nativeElement.getBoundingClientRect().width ?? 264;
    this.resizing.set(true);

    const onMove = (e: PointerEvent) => {
      const delta = this.side() === 'left' ? e.clientX - startX : startX - e.clientX;
      const next = clampSideBarWidth(startWidth + delta, this.minWidth(), this.maxWidth());
      this.customWidth.set(next);
      this.widthChange.emit(next);
    };

    const onUp = () => {
      this.resizing.set(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }
}

/* ===== Header / Content / Footer ===== */
@Component({
  selector: 'bw-sidebar-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="bw-sidebar__header"><ng-content /></div>`,
})
export class BwSideBarHeaderComponent {}

@Component({
  selector: 'bw-sidebar-content',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<nav class="bw-sidebar__content"><ng-content /></nav>`,
})
export class BwSideBarContentComponent {}

@Component({
  selector: 'bw-sidebar-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="bw-sidebar__footer"><ng-content /></div>`,
})
export class BwSideBarFooterComponent {}

/* ===== Toggle ===== */
@Component({
  selector: 'bw-sidebar-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="bw-sidebar__toggle"
      [attr.aria-label]="label() ?? (sidebar?.collapsed() ? 'Expand sidebar' : 'Pin sidebar open')"
      [attr.aria-pressed]="sidebar ? !sidebar.collapsed() : null"
      (click)="sidebar?.toggleCollapsed()"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M9 4v16" stroke-linecap="round" />
      </svg>
    </button>
  `,
})
export class BwSideBarToggleComponent {
  protected readonly sidebar = inject(BW_SIDEBAR, { optional: true });
  readonly label = input<string | undefined>(undefined);
}

/* ===== Divider ===== */
@Component({
  selector: 'bw-sidebar-divider',
  standalone: true,
  imports: [BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<bw-divider [decorative]="true" class="bw-sidebar__divider" />`,
})
export class BwSideBarDividerComponent {}

/* ===== Group ===== */
export interface BwSideBarGroupContext {
  accordion: Signal<boolean>;
  expandedValue: Signal<string | null>;
  setItemExpanded: (key: string, nextOpen: boolean) => void;
}

export const BW_SIDEBAR_GROUP = new InjectionToken<BwSideBarGroupContext>('BW_SIDEBAR_GROUP');
const BW_SIDEBAR_NESTED = new InjectionToken<boolean>('BW_SIDEBAR_NESTED');

let sidebarItemUid = 0;

@Component({
  selector: 'bw-sidebar-group',
  standalone: true,
  imports: [BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_SIDEBAR_GROUP,
      useExisting: forwardRef(() => BwSideBarGroupComponent),
    },
  ],
  template: `
    <div class="bw-sidebar__group">
      @if (heading()) {
        @if (isIconOnly()) {
          <bw-divider [decorative]="true" class="bw-sidebar__divider" />
        } @else if (collapsible()) {
          <button
            type="button"
            class="bw-sidebar__group-heading"
            data-collapsible="true"
            [attr.aria-expanded]="open() ? 'true' : 'false'"
            (click)="open.set(!open())"
          >
            <span>{{ heading() }}</span>
            <span
              class="bw-sidebar__chevron"
              [attr.data-open]="open() ? 'true' : 'false'"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </button>
        } @else {
          <div class="bw-sidebar__group-heading">{{ heading() }}</div>
        }
      }

      @if (collapsible() && !isIconOnly()) {
        <div class="bw-sidebar__collapse" [attr.data-open]="open() ? 'true' : 'false'">
          <div class="bw-sidebar__collapse-inner">
            <div class="bw-sidebar__group-list"><ng-content /></div>
          </div>
        </div>
      } @else {
        <div class="bw-sidebar__group-list"><ng-content /></div>
      }
    </div>
  `,
})
export class BwSideBarGroupComponent implements BwSideBarGroupContext {
  private readonly sidebar = inject(BW_SIDEBAR, { optional: true });

  readonly heading = input<string | undefined>(undefined);
  readonly collapsible = input(false);
  readonly open = model(true);
  readonly accordion = input(false);
  readonly expandedValue = model<string | null>(null);

  protected readonly isIconOnly = computed(() => this.sidebar?.isIconOnly() ?? false);

  setItemExpanded(key: string, nextOpen: boolean): void {
    const current = this.expandedValue();
    this.expandedValue.set(nextOpen ? key : current === key ? null : current);
  }
}

/* ===== Item ===== */
@Component({
  selector: 'bw-sidebar-item',
  standalone: true,
  imports: [BwTooltipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: BW_SIDEBAR_NESTED, useValue: true }],
  template: `
    <div class="bw-sidebar__item-wrap">
      <bw-tooltip
        [content]="label()"
        [placement]="tooltipPlacement()"
        [disabled]="!isIconOnly()"
      >
        <button
          type="button"
          class="bw-sidebar__item"
          [disabled]="disabled()"
          [attr.aria-current]="active() ? 'page' : null"
          [attr.aria-expanded]="hasChildren() && !isIconOnly() ? (isExpanded() ? 'true' : 'false') : null"
          [attr.aria-label]="isIconOnly() ? label() : null"
          [attr.data-active]="active() ? 'true' : null"
          [attr.data-disabled]="disabled() ? 'true' : null"
          (click)="handleClick($event)"
        >
          <span class="bw-sidebar__item-icon" aria-hidden="true">
            <ng-content select="[bwSideBarIcon]" />
          </span>
          @if (!isIconOnly()) {
            <span class="bw-sidebar__item-label">{{ label() }}</span>
            <span class="bw-sidebar__item-end">
              <ng-content select="[bwSideBarEnd]" />
              @if (badge() !== undefined) {
                <span class="bw-sidebar__badge">{{ badge() }}</span>
              }
              @if (hasChildren()) {
                <span
                  class="bw-sidebar__chevron"
                  [attr.data-open]="isExpanded() ? 'true' : 'false'"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              }
            </span>
          } @else if (badge() !== undefined) {
            <span class="bw-sidebar__badge-dot" aria-hidden="true"></span>
          }
        </button>
      </bw-tooltip>

      @if (hasChildren() && !isIconOnly()) {
        <div class="bw-sidebar__collapse" [attr.data-open]="isExpanded() ? 'true' : 'false'">
          <div class="bw-sidebar__collapse-inner">
            <div class="bw-sidebar__nested">
              <ng-content />
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class BwSideBarItemComponent {
  private readonly sidebar = inject(BW_SIDEBAR, { optional: true });
  private readonly group = inject(BW_SIDEBAR_GROUP, { optional: true });
  private readonly isNested = inject(BW_SIDEBAR_NESTED, { optional: true, skipSelf: true }) ?? false;
  private readonly children = contentChildren(BwSideBarItemComponent);
  private readonly autoId = `bw-sb-item-${++sidebarItemUid}`;

  readonly value = input<string | undefined>(undefined);
  readonly label = input.required<string>();
  readonly badge = input<number | string | undefined>(undefined);
  readonly active = input(false);
  readonly disabled = input(false);
  readonly expanded = model(false);
  readonly expandOnClick = input(true);

  readonly itemClick = output<MouseEvent>();

  protected readonly itemKey = computed(() => this.value() ?? this.autoId);
  protected readonly usesGroupAccordion = computed(
    () => !this.isNested && Boolean(this.group?.accordion()),
  );
  protected readonly isExpanded = computed(() =>
    this.usesGroupAccordion()
      ? this.group?.expandedValue() === this.itemKey()
      : this.expanded(),
  );
  protected readonly isIconOnly = computed(() => this.sidebar?.isIconOnly() ?? false);
  protected readonly hasChildren = computed(() => this.children().length > 0);
  protected readonly tooltipPlacement = computed<OverlayPlacement>(() =>
    this.sidebar?.side() === 'right' ? 'left' : 'right',
  );

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    if (this.hasChildren() && !this.isIconOnly() && this.expandOnClick()) {
      const next = !this.isExpanded();
      if (this.usesGroupAccordion()) {
        this.group?.setItemExpanded(this.itemKey(), next);
      } else {
        this.expanded.set(next);
      }
    }
    this.itemClick.emit(event);
  }
}
