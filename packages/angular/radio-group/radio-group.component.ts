import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getRadioGroupClasses,
  type BiWorkSize,
  type RadioGroupOrientation,
  type RadioGroupVariant,
  type RadioOption,
} from '@biwork/core';

let nextRadioGroupId = 0;

@Component({
  selector: 'bw-radio-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwRadioGroupComponent),
      multi: true,
    },
  ],
  template: `
    <fieldset
      [class]="groupClass()"
      [attr.data-orientation]="orientation()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [disabled]="isDisabled()"
    >
      @if (label()) {
        <legend class="bw-radio-group__legend">
          {{ label() }}
          @if (required()) {
            <span class="bw-radio-group__required" aria-hidden="true">*</span>
          }
        </legend>
      }

      <div
        class="bw-radio-group__items"
        [style.--bw-radio-columns]="orientation() === 'grid' ? safeColumns() : null"
      >
        @for (opt of options(); track opt.value) {
          <label
            [attr.for]="resolvedName() + '-' + opt.value"
            class="bw-radio"
            [attr.data-checked]="value() === opt.value ? 'true' : null"
            [attr.data-disabled]="isDisabled() || opt.disabled ? 'true' : null"
            [attr.data-invalid]="error() ? 'true' : null"
          >
            <input
              [id]="resolvedName() + '-' + opt.value"
              type="radio"
              [attr.name]="resolvedName()"
              [value]="opt.value"
              [checked]="value() === opt.value"
              [disabled]="isDisabled() || !!opt.disabled"
              [required]="required()"
              class="bw-radio__input"
              (change)="selectOption(opt)"
              (blur)="onTouched()"
            />
            <span class="bw-radio__circle" aria-hidden="true"></span>
            <span class="bw-radio__content">
              <span class="bw-radio__label">{{ opt.label }}</span>
              @if (opt.description) {
                <span class="bw-radio__description">{{ opt.description }}</span>
              }
            </span>
          </label>
        }
      </div>

      @if (error()) {
        <p class="bw-radio-group__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="bw-radio-group__helper">{{ helperText() }}</p>
      }
    </fieldset>
  `,
})
export class BwRadioGroupComponent<T = string> implements ControlValueAccessor {
  private readonly fallbackName = `bw-radio-group-${++nextRadioGroupId}`;
  private readonly cvaDisabled = signal(false);

  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly required = input(false);
  readonly disabled = input(false);
  readonly options = input<ReadonlyArray<RadioOption<T>>>([]);
  readonly value = model<T | null>(null);
  readonly orientation = input<RadioGroupOrientation>('vertical');
  readonly columns = input(2);
  readonly variant = input<RadioGroupVariant>('default');
  readonly size = input<BiWorkSize>('md');
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly optionChange = output<RadioOption<T>>();

  protected readonly resolvedName = computed(() => this.name() ?? this.fallbackName);
  protected readonly groupClass = computed(() => getRadioGroupClasses(this.extraClass()));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly safeColumns = computed(() => Math.max(1, this.columns()));

  private onChange: (value: T | null) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  writeValue(value: T | null | undefined): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected selectOption(opt: RadioOption<T>): void {
    if (this.isDisabled() || opt.disabled) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.onTouched();
    this.optionChange.emit(opt);
  }
}
