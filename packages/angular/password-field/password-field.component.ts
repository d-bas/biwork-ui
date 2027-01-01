import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  DEFAULT_HIDE_PASSWORD_LABEL,
  DEFAULT_SHOW_PASSWORD_LABEL,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  getPasswordFieldClasses,
  getPasswordInputType,
  getPasswordToggleClasses,
  getPasswordToggleLabel,
  type BiWorkSize,
} from '@biwork/core';

let nextPasswordId = 0;

@Component({
  selector: 'bw-password-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwPasswordFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div
      [class]="fieldClass()"
      [attr.data-size]="size()"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      @if (label()) {
        <div class="bw-input-field__label-row">
          <label class="bw-input-field__label" [attr.for]="ids().inputId">
            {{ label() }}
          </label>
          @if (required()) {
            <span class="bw-input-field__required" aria-hidden="true">*</span>
          } @else if (optional()) {
            <span class="bw-input-field__optional">{{ optionalText() }}</span>
          }
        </div>
      }

      <div
        [class]="controlClass()"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.data-readonly]="readOnly() ? 'true' : null"
      >
        <span class="bw-input-field__prefix"><ng-content select="[bwPrefix]" /></span>

        <input
          [id]="ids().inputId"
          [attr.type]="inputType()"
          [attr.name]="name() || null"
          [attr.placeholder]="placeholder() || null"
          [attr.autocomplete]="autocomplete() || null"
          [value]="currentValue()"
          [required]="required()"
          [disabled]="isDisabled()"
          [readOnly]="readOnly()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          class="bw-input-field__input"
          (input)="handleInput($event)"
          (blur)="handleBlur()"
        />

        <span class="bw-input-field__suffix">
          <span class="bw-password-field__suffix-group">
            <ng-content select="[bwSuffix]" />
            <button
              type="button"
              [class]="toggleClass()"
              [attr.aria-label]="toggleLabel()"
              [attr.aria-pressed]="isVisible()"
              [attr.title]="toggleLabel()"
              [disabled]="isDisabled()"
              (mousedown)="$event.preventDefault()"
              (click)="toggleVisibility()"
            >
              @if (isVisible()) {
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="bw-password-field__icon"
                  aria-hidden="true"
                >
                  <path d="M10.585 10.587a2 2 0 0 0 2.829 2.828" />
                  <path
                    d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87"
                  />
                  <path d="M3 3l18 18" />
                </svg>
              } @else {
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="bw-password-field__icon"
                  aria-hidden="true"
                >
                  <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                  <path
                    d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"
                  />
                </svg>
              }
            </button>
          </span>
        </span>
      </div>

      @if (error()) {
        <p [id]="ids().errorId" class="bw-input-field__error" role="alert">
          {{ error() }}
        </p>
      } @else if (helperText()) {
        <p [id]="ids().helperId" class="bw-input-field__helper">
          {{ helperText() }}
        </p>
      }
    </div>
  `,
})
export class BwPasswordFieldComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-password-${++nextPasswordId}`;
  private readonly cvaDisabled = signal(false);
  private readonly internalValue = signal('');
  private readonly internalVisible = signal<boolean | undefined>(undefined);

  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly autocomplete = input<string | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly fullWidth = input(true);
  readonly value = input<string | undefined>(undefined);
  readonly visible = input<boolean | undefined>(undefined);
  readonly defaultVisible = input(false);
  readonly showPasswordLabel = input(DEFAULT_SHOW_PASSWORD_LABEL);
  readonly hidePasswordLabel = input(DEFAULT_HIDE_PASSWORD_LABEL);

  readonly valueChange = output<string>();
  readonly visibleChange = output<boolean>();
  readonly blurred = output<void>();

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly currentValue = computed(() => this.value() ?? this.internalValue());
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly isVisible = computed(
    () => this.visible() ?? this.internalVisible() ?? this.defaultVisible(),
  );
  protected readonly inputType = computed(() => getPasswordInputType(this.isVisible()));
  protected readonly toggleLabel = computed(() =>
    getPasswordToggleLabel(this.isVisible(), {
      show: this.showPasswordLabel(),
      hide: this.hidePasswordLabel(),
    }),
  );
  protected readonly fieldClass = computed(() =>
    getInputFieldClasses(getPasswordFieldClasses()),
  );
  protected readonly controlClass = computed(() => getInputControlClasses());
  protected readonly toggleClass = computed(() => getPasswordToggleClasses());
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );

  writeValue(value: string | null | undefined): void {
    this.internalValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected toggleVisibility(): void {
    if (this.isDisabled()) return;
    const next = !this.isVisible();
    if (this.visible() === undefined) {
      this.internalVisible.set(next);
    }
    this.visibleChange.emit(next);
  }

  protected handleInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.internalValue.set(next);
    this.onChange(next);
    this.valueChange.emit(next);
  }

  protected handleBlur(): void {
    this.onTouched();
    this.blurred.emit();
  }
}
