import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getCellSelectClasses,
  type BiWorkSize,
  type InlineSelectTone,
  type InlineSelectVariant,
  type OverlayPlacement,
  type SelectOption,
} from '@biwork/core';
import { BwInlineSelectFieldComponent } from '@biwork/angular/inline-select-field';

@Component({
  selector: 'bw-cell-select-field',
  standalone: true,
  imports: [BwInlineSelectFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwCellSelectFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div class="bw-cell-select-wrap">
      <div
        #cellEl
        [class]="cellClass()"
        [attr.data-size]="size()"
        [attr.data-compact]="!description() ? 'true' : null"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        (click)="onCellClick($event)"
      >
        <span class="bw-cell-select__start" aria-hidden="true">
          <ng-content select="[bwCellIcon]" />
        </span>

        <div class="bw-cell-select__body">
          <span class="bw-cell-select__label">{{ label() }}</span>
          @if (description()) {
            <span class="bw-cell-select__description">{{ description() }}</span>
          }
        </div>

        <span class="bw-cell-select__control">
          <bw-inline-select-field
            [options]="options()"
            [value]="value()"
            (valueChange)="onSelectChange($event)"
            [placeholder]="placeholder()"
            [prefix]="prefix()"
            [size]="size()"
            [variant]="variant()"
            [tone]="tone()"
            [placement]="placement()"
            [clearable]="clearable()"
            [hideChevron]="hideChevron()"
            [disabled]="isDisabled()"
            [ariaLabel]="label()"
          />
        </span>

        @if (name()) {
          <input
            type="hidden"
            [attr.name]="name()"
            [value]="value() ?? ''"
            [disabled]="isDisabled()"
          />
        }
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
})
export class BwCellSelectFieldComponent<T extends string = string>
  implements ControlValueAccessor
{
  private readonly cellEl = viewChild<ElementRef<HTMLDivElement>>('cellEl');

  readonly name = input<string | undefined>(undefined);
  readonly label = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly invalid = input(false);
  readonly options = input.required<ReadonlyArray<SelectOption<T>>>();
  readonly placeholder = input('Select...');
  readonly prefix = input<string | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly variant = input<InlineSelectVariant>('ghost');
  readonly tone = input<InlineSelectTone>('default');
  readonly placement = input<OverlayPlacement>('bottom-end');
  readonly clearable = input(false);
  readonly hideChevron = input(false);
  readonly disabled = input(false);
  readonly className = input('');

  readonly value = model<T | null>(null);

  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly cellClass = computed(() => getCellSelectClasses(this.className()));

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

  protected onCellClick(event: MouseEvent): void {
    if (this.isDisabled()) return;
    const target = event.target as HTMLElement | null;
    const host = this.cellEl()?.nativeElement;
    if (!target || !host || !host.contains(target)) return;
    if (target.closest('.bw-inline-select, .bw-inline-select__menu, button, a, input, [role="combobox"], [role="listbox"], [role="option"]')) return;
    const trigger = host.querySelector<HTMLElement>('.bw-inline-select');
    trigger?.focus();
    trigger?.click();
  }

  protected onSelectChange(next: T | null): void {
    if (this.isDisabled()) return;
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
