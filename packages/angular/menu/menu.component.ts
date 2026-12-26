import {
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
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  getMenuClasses,
  getMenuItemClasses,
  type MenuItemVariant,
  type OverlayPlacement,
  type VirtualAnchorPoint,
} from '@biwork/core';
import { BwCardComponent } from '@biwork/angular/card';
import { BwDividerComponent } from '@biwork/angular/divider';
import { BwKbdGroupComponent } from '@biwork/angular/kbd';
import { BwOverlayComponent } from '@biwork/angular/overlay';

export interface BwMenuContext {
  closeAll: () => void;
}

export const BW_MENU = new InjectionToken<BwMenuContext>('BW_MENU');

@Component({
  selector: 'bw-menu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCardComponent],
  providers: [
    {
      provide: BW_MENU,
      useExisting: forwardRef(() => BwMenuComponent),
    },
  ],
  template: `
    <span #triggerEl class="bw-menu__trigger" (click)="toggle()">
      <ng-content select="[bwMenuTrigger]" />
    </span>

    <bw-overlay
      [(open)]="open"
      [anchor]="resolvedAnchor()"
      [placement]="placement()"
      [offset]="offset()"
      backdrop="none"
      layer="popover"
      [closeOnBackdropClick]="true"
    >
      <bw-card variant="menu" padding="none">
        <div
          role="menu"
          [class]="menuClass()"
          [style.min-width]="minWidth() || null"
        >
          <ng-content />
        </div>
      </bw-card>
    </bw-overlay>
  `,
})
export class BwMenuComponent implements BwMenuContext {
  private readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerEl');

  readonly open = model(false);
  readonly anchor = input<Element | ElementRef<Element> | VirtualAnchorPoint | null | undefined>(
    undefined,
  );
  readonly placement = input<OverlayPlacement>('bottom-start');
  readonly offset = input(4);
  readonly minWidth = input<string | undefined>(undefined);
  readonly className = input('');

  protected readonly menuClass = computed(() => getMenuClasses(this.className()));
  protected readonly resolvedAnchor = computed(() => this.anchor() ?? this.triggerEl());

  protected toggle(): void {
    this.open.set(!this.open());
  }

  closeAll(): void {
    this.open.set(false);
  }
}

@Component({
  selector: 'bw-menu-item',
  standalone: true,
  imports: [BwKbdGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      role="menuitem"
      [disabled]="disabled()"
      [class]="itemClass()"
      [attr.data-variant]="variant()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      (click)="handleClick($event)"
    >
      <span class="bw-menu__icon"><ng-content select="[bwMenuIcon]" /></span>
      <span class="bw-menu__text"><ng-content /></span>
      <span class="bw-menu__end"><ng-content select="[bwMenuEnd]" /></span>
      @if (shortcut()) {
        <bw-kbd-group
          class="bw-menu__shortcut"
          [shortcut]="shortcut()"
          size="xs"
          variant="subtle"
        />
      }
    </button>
  `,
})
export class BwMenuItemComponent {
  private readonly menu = inject(BW_MENU, { optional: true });

  readonly shortcut = input<string | undefined>(undefined);
  readonly variant = input<MenuItemVariant>('default');
  readonly disabled = input(false);
  readonly closeOnSelect = input(true);
  readonly className = input('');

  readonly selected = output<MouseEvent>();

  protected readonly itemClass = computed(() => getMenuItemClasses(this.className()));

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.selected.emit(event);
    if (this.closeOnSelect()) {
      this.menu?.closeAll();
    }
  }
}

@Component({
  selector: 'bw-menu-submenu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCardComponent],
  providers: [
    {
      provide: BW_MENU,
      useExisting: forwardRef(() => BwMenuSubmenuComponent),
    },
  ],
  template: `
    <button
      #triggerEl
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [disabled]="disabled()"
      [class]="itemClass()"
      [attr.data-open]="open() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      (mouseenter)="openSub()"
      (mouseleave)="scheduleClose()"
      (click)="toggleClick($event)"
      (keydown)="onKeyDown($event)"
    >
      <span class="bw-menu__icon"><ng-content select="[bwMenuIcon]" /></span>
      <span class="bw-menu__text">{{ label() }}</span>
      <span class="bw-menu__chevron" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
    </button>

    <bw-overlay
      [(open)]="open"
      [anchor]="triggerEl"
      [placement]="placement()"
      [offset]="4"
      backdrop="none"
      layer="popover"
      [closeOnBackdropClick]="false"
      [restoreFocus]="false"
    >
      <bw-card variant="menu" padding="none">
        <div
          role="menu"
          class="bw-menu"
          (mouseenter)="clearTimer()"
          (mouseleave)="scheduleClose()"
        >
          <ng-content />
        </div>
      </bw-card>
    </bw-overlay>
  `,
})
export class BwMenuSubmenuComponent implements BwMenuContext {
  private readonly parentMenu = inject(BW_MENU, { optional: true, skipSelf: true });
  private readonly destroyRef = inject(DestroyRef);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly placement = input<OverlayPlacement>('right-start');
  readonly closeDelay = input(120);
  readonly className = input('');

  protected readonly open = signal(false);
  protected readonly itemClass = computed(() => getMenuItemClasses(this.className()));

  closeAll(): void {
    this.open.set(false);
    this.parentMenu?.closeAll();
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimer());
  }

  protected clearTimer(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  protected openSub(): void {
    if (this.disabled()) return;
    this.clearTimer();
    this.open.set(true);
  }

  protected scheduleClose(): void {
    this.clearTimer();
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.open.set(false);
    }, this.closeDelay());
  }

  protected toggleClick(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled()) return;
    this.clearTimer();
    this.open.set(!this.open());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (event.key === 'ArrowRight' || event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      this.openSub();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      this.open.set(false);
    }
  }
}

@Component({
  selector: 'bw-menu-divider',
  standalone: true,
  imports: [BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<bw-divider class="bw-menu__divider" />`,
})
export class BwMenuDividerComponent {}

@Component({
  selector: 'bw-menu-label',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="bw-menu__label"><ng-content /></div>`,
})
export class BwMenuLabelComponent {}
