import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  clampNumber,
  formatNumberValue,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  parseNumberInput,
  sanitizeNumberDraft,
  stepNumberValue,
  type BiWorkSize,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

let nextNumberId = 0;

@Component({
  selector: 'bw-number-field',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwNumberFieldComponent),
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
          <label class="bw-input-field__label" [attr.for]="ids().inputId">{{ label() }}</label>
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
        [attr.data-no-stepper]="showStepper() ? null : 'true'"
      >
        <span class="bw-input-field__prefix"><ng-content select="[bwPrefix]" /></span>

        <input
          #inputEl
          [id]="ids().inputId"
          [attr.name]="name() || null"
          type="text"
          [attr.inputmode]="allowDecimal() ? 'decimal' : 'numeric'"
          role="spinbutton"
          [attr.aria-valuemin]="min() ?? null"
          [attr.aria-valuemax]="max() ?? null"
          [attr.aria-valuenow]="value() ?? null"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          [attr.placeholder]="placeholder() || null"
          [value]="draft()"
          [required]="required()"
          [disabled]="isDisabled()"
          [readOnly]="readOnly()"
          class="bw-input-field__input"
          (focus)="focused.set(true)"
          (blur)="onBlur()"
          (input)="onInput($event)"
          (keydown)="onKeyDown($event)"
        />

        @if (clearable() && draft() !== '' && !isDisabled() && !readOnly()) {
          <bw-close-button
            size="sm"
            label="Clear value"
            (mousedown)="$event.preventDefault()"
            (clicked)="clearValue()"
          />
        }

        <span class="bw-input-field__suffix"><ng-content select="[bwSuffix]" /></span>

        @if (showStepper()) {
          <div class="bw-number-field__stepper">
            <button
              type="button"
              tabindex="-1"
              class="bw-number-field__step-btn"
              aria-label="Decrease value"
              [disabled]="!canDecrement()"
              (mousedown)="$event.preventDefault()"
              (click)="stepBy(-1)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14" stroke-linecap="round" />
              </svg>
            </button>
            <button
              type="button"
              tabindex="-1"
              class="bw-number-field__step-btn"
              aria-label="Increase value"
              [disabled]="!canIncrement()"
              (mousedown)="$event.preventDefault()"
              (click)="stepBy(1)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 5v14M5 12h14" stroke-linecap="round" />
              </svg>
            </button>
          </div>
        }
      </div>

      @if (error()) {
        <p [id]="ids().errorId" class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p [id]="ids().helperId" class="bw-input-field__helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class BwNumberFieldComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-number-${++nextNumberId}`;
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly value = model<number | null>(null);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly step = input(1);
  readonly precision = input<number | undefined>(undefined);
  readonly allowNegative = input(true);
  readonly allowDecimal = input(true);
  readonly showStepper = input(true);
  readonly clearable = input(false);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly fullWidth = input(true);

  protected readonly focused = signal(false);
  protected readonly draft = signal('');

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() =>
    getInputControlClasses('bw-number-field__control'),
  );
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );
  protected readonly canDecrement = computed(() => {
    const m = this.min();
    const v = this.value();
    return !this.isDisabled() && !this.readOnly() && (m === undefined || v === null || v > m);
  });
  protected readonly canIncrement = computed(() => {
    const m = this.max();
    const v = this.value();
    return !this.isDisabled() && !this.readOnly() && (m === undefined || v === null || v < m);
  });

  private onChange: (value: number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const val = this.value();
      const prec = this.precision();
      if (!this.focused()) {
        this.draft.set(formatNumberValue(val, prec));
      }
    });
  }

  writeValue(value: number | null | undefined): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  private commit(next: number | null): void {
    const finalValue = next === null ? null : clampNumber(next, this.min(), this.max());
    this.value.set(finalValue);
    this.draft.set(formatNumberValue(finalValue, this.precision()));
    this.onChange(finalValue);
  }

  protected onInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const sanitized = sanitizeNumberDraft(inputEl.value, {
      allowNegative: this.allowNegative(),
      allowDecimal: this.allowDecimal(),
    });
    if (sanitized !== inputEl.value) {
      inputEl.value = sanitized;
    }
    this.draft.set(sanitized);

    const parsed = parseNumberInput(sanitized);
    if (parsed !== null || sanitized === '') {
      const next = sanitized === '' ? null : parsed;
      this.value.set(next);
      this.onChange(next);
    }
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.onTouched();
    const parsed = parseNumberInput(this.draft());
    if (parsed === null) {
      this.commit(null);
      return;
    }
    const clamped = clampNumber(parsed, this.min(), this.max());
    const prec = this.precision();
    this.commit(prec !== undefined ? Number(clamped.toFixed(prec)) : clamped);
  }

  protected stepBy(direction: 1 | -1, multiplier = 1): void {
    if (this.isDisabled() || this.readOnly()) return;
    const next = stepNumberValue(this.value(), direction, {
      step: this.step(),
      min: this.min(),
      max: this.max(),
      precision: this.precision(),
      multiplier,
    });
    this.commit(next);
  }

  protected clearValue(): void {
    if (this.isDisabled() || this.readOnly()) return;
    this.commit(null);
    this.inputEl()?.nativeElement.focus();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled() || this.readOnly()) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.stepBy(1, event.shiftKey ? 10 : 1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.stepBy(-1, event.shiftKey ? 10 : 1);
    }
  }
}
