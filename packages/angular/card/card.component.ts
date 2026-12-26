import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import {
  getCardClasses,
  shouldIgnoreCardInteraction,
  type CardElevation,
  type CardFooterAlign,
  type CardPadding,
  type CardState,
  type CardVariant,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

@Component({
  selector: 'bw-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="cardClass()"
      [attr.role]="role() || null"
      [attr.tabindex]="computedTabIndex()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledBy() || null"
      [attr.aria-describedby]="ariaDescribedBy() || null"
      [attr.aria-modal]="ariaModal() ? 'true' : null"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.aria-pressed]="role() === 'button' && selectable() ? selected() : null"
      [attr.data-variant]="variant()"
      [attr.data-clickable]="clickable() ? 'true' : null"
      [attr.data-selectable]="selectable() ? 'true' : null"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-bordered]="bordered() ? null : 'false'"
      [attr.data-scrollable]="scrollable() ? 'true' : null"
      [attr.data-state]="state() || null"
      [attr.data-padding]="effectivePadding()"
      [attr.data-elevation]="variant() === 'default' ? elevation() : null"
      (click)="handleClick($event)"
      (keydown)="handleKeyDown($event)"
    >
      <ng-content />
    </div>
  `,
})
export class BwCardComponent {
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly variant = input<CardVariant>('default');
  readonly clickable = input(false);
  readonly selectable = input(false);
  readonly selected = model(false);
  readonly disabled = input(false);
  readonly bordered = input(true);
  readonly scrollable = input(false);
  readonly state = input<CardState | undefined>(undefined);
  readonly padding = input<CardPadding | undefined>(undefined);
  readonly elevation = input<CardElevation>('sm');
  readonly role = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly ariaLabelledBy = input<string | undefined>(undefined);
  readonly ariaDescribedBy = input<string | undefined>(undefined);
  readonly ariaModal = input(false);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly cardClick = output<MouseEvent>();

  protected readonly cardClass = computed(() => getCardClasses(this.extraClass()));
  protected readonly isInteractive = computed(() => this.clickable() || this.selectable());
  protected readonly computedTabIndex = computed(() =>
    this.isInteractive() && !this.disabled() ? 0 : null,
  );
  protected readonly effectivePadding = computed<CardPadding>(() => {
    const explicit = this.padding();
    if (explicit) return explicit;
    const v = this.variant();
    return v === 'menu' ? 'none' : v === 'popover' || v === 'dropdown' ? 'sm' : 'md';
  });

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    if (!this.isInteractive()) {
      return;
    }
    if (shouldIgnoreCardInteraction(event.target, event.currentTarget)) {
      return;
    }
    this.cardClick.emit(event);
    if (!event.defaultPrevented && this.selectable()) {
      this.selected.set(!this.selected());
    }
  }

  protected handleKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || !this.isInteractive()) return;
    if (event.target !== event.currentTarget) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      (event.currentTarget as HTMLElement).click();
    }
  }
}

@Component({
  selector: 'bw-card-header',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-card__header" [attr.data-divider]="divider() ? 'true' : null">
      <div class="bw-card__header-start"><ng-content select="[bwCardHeaderStart]" /></div>
      <div class="bw-card__header-content">
        <div [attr.id]="titleId() || null" class="bw-card__title">
          <ng-content />
        </div>
        @if (subtitle()) {
          <p class="bw-card__subtitle">{{ subtitle() }}</p>
        }
      </div>
      <div class="bw-card__header-end">
        <ng-content select="[bwCardHeaderEnd]" />
        @if (closable()) {
          <bw-close-button
            class="bw-card__close"
            size="md"
            [label]="closeLabel()"
            (clicked)="closed.emit()"
          />
        }
      </div>
    </div>
  `,
})
export class BwCardHeaderComponent {
  readonly subtitle = input<string | undefined>(undefined);
  readonly titleId = input<string | undefined>(undefined);
  readonly divider = input(true);
  readonly closable = input(false);
  readonly closeLabel = input('Close');

  readonly closed = output<void>();
}

@Component({
  selector: 'bw-card-body',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-card__body">
      <ng-content />
    </div>
  `,
})
export class BwCardBodyComponent {}

@Component({
  selector: 'bw-card-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bw-card__footer"
      [attr.data-align]="align()"
      [attr.data-divider]="divider() ? 'true' : null"
      [attr.data-subtle]="subtle() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwCardFooterComponent {
  readonly align = input<CardFooterAlign>('between');
  readonly divider = input(true);
  readonly subtle = input(false);
}
