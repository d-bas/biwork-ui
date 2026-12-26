import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  contentChild,
  input,
  model,
  output,
} from '@angular/core';
import {
  getListClasses,
  getListDividerClasses,
  getListItemClasses,
  getListStickyClasses,
  getListVerticalDividerClasses,
  type BiWorkSize,
  type ListStickyVariant,
  type ListVariant,
} from '@biwork/core';
import { BwDividerComponent } from '@biwork/angular/divider';

function isNestedInteractiveClick(event: MouseEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;
  const interactive = target.closest(
    'button, input, label, select, textarea, a, [role="switch"], [role="checkbox"], [role="radio"]',
  );
  return Boolean(interactive && interactive !== event.currentTarget);
}

/** Marker directive for collapsible nested content inside `<bw-list-item>`. */
@Directive({
  selector: '[bwListNested]',
  standalone: true,
})
export class BwListNestedDirective {}

@Component({
  selector: 'bw-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="role()"
      [class]="listClass()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [attr.data-dividers]="dividers() ? 'true' : null"
      [attr.data-vertical-dividers]="verticalDividers() ? 'true' : null"
      [attr.data-scrollable]="maxHeight() !== undefined ? 'true' : null"
      [style.max-height]="resolvedMaxHeight()"
    >
      <ng-content />
    </div>
  `,
})
export class BwListComponent {
  readonly variant = input<ListVariant>('default');
  readonly size = input<BiWorkSize>('md');
  readonly dividers = input<boolean>(false);
  readonly verticalDividers = input<boolean>(false);
  readonly maxHeight = input<number | string | undefined>(undefined);
  readonly role = input<string>('list');
  readonly className = input<string>('');

  protected readonly listClass = computed(() => getListClasses(this.className()));
  protected readonly resolvedMaxHeight = computed(() => {
    const h = this.maxHeight();
    if (h === undefined) return null;
    return typeof h === 'number' ? `${h}px` : h;
  });
}

@Component({
  selector: 'bw-list-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-sticky]': 'sticky() ? "true" : null',
    '[attr.data-fill]': 'fill() ? "true" : null',
  },
  template: `
    <div [class]="hasNested() ? 'bw-list-item-group' : ''">
      <div
        [attr.role]="role()"
        [attr.tabindex]="isInteractive() ? (role() === 'option' ? -1 : 0) : null"
        [attr.aria-selected]="ariaSelected()"
        [attr.aria-disabled]="disabled() ? 'true' : null"
        [attr.aria-expanded]="hasNested() ? expanded() : null"
        [class]="itemClass()"
        [attr.data-size]="size() || null"
        [attr.data-clickable]="isInteractive() ? 'true' : null"
        [attr.data-selected]="selected() ? 'true' : null"
        [attr.data-highlighted]="highlighted() ? 'true' : null"
        [attr.data-disabled]="disabled() ? 'true' : null"
        [attr.data-sticky]="sticky() ? 'true' : null"
        [attr.data-divider]="divider() ? 'true' : null"
        [attr.data-vertical-dividers]="verticalDividers() ? 'true' : null"
        [attr.data-fill]="fill() ? 'true' : null"
        (click)="handleClick($event)"
        (keydown)="handleKeyDown($event)"
      >
        <span class="bw-list-item__start"><ng-content select="[bwListStart]" /></span>

        <span class="bw-list-item__content">
          @if (title()) {
            <span class="bw-list-item__title">{{ title() }}</span>
            @if (description()) {
              <span class="bw-list-item__description">{{ description() }}</span>
            }
          } @else {
            <ng-content />
          }
        </span>

        <span class="bw-list-item__end">
          <ng-content select="[bwListEnd]" />
          @if (hasNested()) {
            <button
              type="button"
              class="bw-list-item__toggle"
              [attr.aria-label]="expanded() ? 'Collapse section' : 'Expand section'"
              [attr.aria-expanded]="expanded()"
              [attr.data-expanded]="expanded() ? 'true' : null"
              (click)="toggleNested($event)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          }
        </span>
      </div>

      @if (hasNested()) {
        <div
          class="bw-list-item__nested"
          [attr.data-expanded]="expanded() ? 'true' : null"
          [attr.aria-hidden]="!expanded()"
        >
          <div class="bw-list-item__nested-inner">
            <div class="bw-list-item__nested-body">
              <ng-content select="[bwListNested]" />
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class BwListItemComponent {
  private readonly nestedContent = contentChild(BwListNestedDirective);

  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly expanded = model<boolean>(false);
  readonly expandOnClick = input<boolean>(true);
  readonly clickable = input<boolean>(false);
  readonly selected = input<boolean>(false);
  readonly highlighted = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly sticky = input<boolean>(false);
  readonly divider = input<boolean>(false);
  readonly verticalDividers = input<boolean>(false);
  readonly fill = input<boolean>(false);
  readonly size = input<BiWorkSize | undefined>(undefined);
  readonly role = input<string>('listitem');
  readonly ariaSelected = input<boolean | null>(null);
  readonly className = input<string>('');

  readonly itemClick = output<MouseEvent>();

  protected readonly hasNested = computed(() => Boolean(this.nestedContent()));
  protected readonly isInteractive = computed(
    () => !this.disabled() && (this.clickable() || (this.hasNested() && this.expandOnClick())),
  );
  protected readonly itemClass = computed(() => getListItemClasses(this.className()));

  protected toggleNested(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || !this.hasNested()) return;
    this.expanded.set(!this.expanded());
  }

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    if (isNestedInteractiveClick(event)) return;
    if (this.hasNested() && this.expandOnClick()) {
      this.expanded.set(!this.expanded());
    }
    this.itemClick.emit(event);
  }

  protected handleKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || !this.isInteractive()) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this.hasNested() && this.expandOnClick()) {
        this.expanded.set(!this.expanded());
      }
      this.itemClick.emit(event as unknown as MouseEvent);
    }
  }
}

@Component({
  selector: 'bw-list-sticky',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-fill]': 'fill() ? "true" : null',
  },
  template: `
    <div
      role="presentation"
      [class]="stickyClass()"
      [attr.data-variant]="variant()"
      [attr.data-vertical-dividers]="verticalDividers() ? 'true' : null"
      [attr.data-fill]="fill() ? 'true' : null"
    >
      <span class="bw-list-sticky__start"><ng-content select="[bwListStart]" /></span>
      <span class="bw-list-sticky__content"><ng-content /></span>
      <span class="bw-list-sticky__end"><ng-content select="[bwListEnd]" /></span>
    </div>
  `,
})
export class BwListStickyHeaderComponent {
  readonly variant = input<ListStickyVariant>('header');
  readonly verticalDividers = input<boolean>(false);
  readonly fill = input<boolean>(false);
  readonly className = input<string>('');

  protected readonly stickyClass = computed(() => getListStickyClasses(this.className()));
}

@Component({
  selector: 'bw-list-divider',
  standalone: true,
  imports: [BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<bw-divider [class]="dividerClass()" [inset]="inset()" />`,
})
export class BwListDividerComponent {
  readonly inset = input<boolean>(false);
  readonly className = input<string>('');

  protected readonly dividerClass = computed(() => getListDividerClasses(this.className()));
}

@Component({
  selector: 'bw-list-vertical-divider',
  standalone: true,
  imports: [BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<bw-divider orientation="vertical" [decorative]="true" [class]="dividerClass()" />`,
})
export class BwListVerticalDividerComponent {
  readonly className = input<string>('');

  protected readonly dividerClass = computed(() =>
    getListVerticalDividerClasses(this.className()),
  );
}
