import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getInlineSelectClasses,
  type InlineSelectSize,
  type InlineSelectTone,
  type InlineSelectVariant,
  type OverlayPlacement,
  type SelectOption,
} from '@biwork/core';
import { BwCardComponent } from '@biwork/angular/card';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwListItemComponent } from '@biwork/angular/list';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextInlineSelectId = 0;

@Component({
  selector: 'bw-inline-select-field',
  standalone: true,
  imports: [BwOverlayComponent, BwCardComponent, BwListItemComponent, BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwInlineSelectFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div
      #triggerEl
      role="combobox"
      [attr.aria-controls]="listboxId"
      [attr.aria-expanded]="open() ? 'true' : 'false'"
      aria-haspopup="listbox"
      [attr.aria-disabled]="isDisabled() ? 'true' : null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.tabindex]="isDisabled() ? -1 : 0"
      [class]="rootClass()"
      [attr.data-variant]="variant()"
      [attr.data-tone]="tone()"
      [attr.data-size]="size()"
      [attr.data-open]="open() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
      (click)="toggle()"
      (keydown)="onKeyDown($event)"
    >
      @if (prefix()) {
        <span class="bw-inline-select__prefix">{{ prefix() }}</span>
      }
      <span
        class="bw-inline-select__value"
        [class.bw-inline-select__placeholder]="!selectedOption()"
      >
        {{ selectedOption()?.label ?? placeholder() }}
      </span>

      @if (clearable() && selectedOption() && !isDisabled()) {
        <bw-close-button
          size="xs"
          shape="circle"
          tone="inherit"
          label="Clear selection"
          (clicked)="clear($event)"
        />
      }

      @if (!hideChevron()) {
        <span class="bw-inline-select__chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      }
    </div>

    <bw-overlay
      [(open)]="open"
      [anchor]="triggerEl"
      [placement]="placement()"
      [offset]="4"
      backdrop="none"
      layer="popover"
      [closeOnBackdropClick]="true"
    >
      <bw-card variant="dropdown" padding="none">
        <div [id]="listboxId" role="listbox" class="bw-inline-select__menu">
          @for (opt of options(); track opt.value) {
            <bw-list-item
              size="sm"
              [clickable]="true"
              [selected]="opt.value === value()"
              [disabled]="!!opt.disabled"
              [description]="opt.description"
              (itemClick)="selectOption(opt)"
            >
              {{ opt.label }}
              @if (opt.value === value()) {
                <svg
                  bwEnd
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  style="width: 0.875rem; height: 0.875rem;"
                >
                  <path d="m5 12 5 5L20 7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              }
            </bw-list-item>
          }
        </div>
      </bw-card>
    </bw-overlay>
  `,
})
export class BwInlineSelectFieldComponent<T extends string = string> implements ControlValueAccessor {
  readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerEl');
  readonly listboxId = `bw-inline-select-${++nextInlineSelectId}-listbox`;

  readonly options = input.required<ReadonlyArray<SelectOption<T>>>();
  readonly placeholder = input('Select...');
  readonly prefix = input<string | undefined>(undefined);
  readonly variant = input<InlineSelectVariant>('ghost');
  readonly tone = input<InlineSelectTone>('default');
  readonly size = input<InlineSelectSize>('inherit');
  readonly placement = input<OverlayPlacement>('bottom-start');
  readonly clearable = input(false);
  readonly disabled = input(false);
  readonly hideChevron = input(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly className = input('');

  readonly value = model<T | null>(null);

  protected readonly open = signal(false);
  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getInlineSelectClasses(this.className()));
  protected readonly selectedOption = computed(() =>
    this.options().find((opt) => opt.value === this.value()),
  );

  private onChange: (val: T | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: T | null): void {
    this.value.set(val ?? null);
  }

  registerOnChange(fn: (val: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected toggle(): void {
    if (!this.isDisabled()) this.open.set(!this.open());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.open.set(true);
    } else if (event.key === 'Escape') {
      this.open.set(false);
    }
  }

  protected selectOption(opt: SelectOption<T>): void {
    if (opt.disabled || this.isDisabled()) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.onTouched();
    this.open.set(false);
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.value.set(null);
    this.onChange(null);
    this.onTouched();
  }
}
