import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  clampNumber,
  formatNumberValue,
  getNumberStepperClasses,
  parseNumberInput,
  sanitizeNumberDraft,
  stepNumberValue,
  type BiWorkSize,
  type NumberStepperVariant,
} from '@biwork/core';

let nextStepperFieldId = 0;

@Component({
  selector: 'bw-number-stepper-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwNumberStepperFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div
      [class]="rootClass()"
      [attr.data-size]="size()"
      [attr.data-variant]="variant()"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
      [attr.data-invalid]="error() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
    >
      @if (label()) {
        <div class="bw-input-field__label-row">
          <label [attr.for]="fieldId" class="bw-input-field__label">
            {{ label() }}
            @if (required()) {
              <span class="bw-input-field__required">*</span>
            } @else if (optional()) {
              <span class="bw-input-field__optional">{{ optionalText() }}</span>
            }
          </label>
        </div>
      }

      <div
        class="bw-num-stepper__control"
        [attr.data-invalid]="error() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
      >
        <button
          type="button"
          class="bw-num-stepper__btn bw-num-stepper__btn--dec"
          aria-label="Decrease value"
          [disabled]="!canDec()"
          (pointerdown)="onPointerDown($event, -1)"
          (pointerup)="stopRepeat()"
          (pointerleave)="stopRepeat()"
          (pointercancel)="stopRepeat()"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M5 12h14" stroke-linecap="round" />
          </svg>
        </button>

        <div class="bw-num-stepper__center" [attr.data-invalid]="error() ? 'true' : null">
          @if (prefix()) {
            <span class="bw-num-stepper__affix">{{ prefix() }}</span>
          }
          <input
            [id]="fieldId"
            [attr.name]="name() || null"
            type="text"
            inputmode="decimal"
            role="spinbutton"
            [attr.aria-valuemin]="min() ?? null"
            [attr.aria-valuemax]="max() ?? null"
            [attr.aria-valuenow]="value() ?? null"
            [attr.aria-invalid]="error() ? 'true' : null"
            [attr.placeholder]="placeholder() || null"
            [value]="draft()"
            [required]="required()"
            [disabled]="isDisabled()"
            [readOnly]="readOnly()"
            class="bw-num-stepper__input"
            (focus)="focused.set(true)"
            (blur)="onBlur()"
            (input)="onInput($event)"
            (keydown)="onKeyDown($event)"
          />
          @if (suffix()) {
            <span class="bw-num-stepper__affix">{{ suffix() }}</span>
          }
        </div>

        <button
          type="button"
          class="bw-num-stepper__btn bw-num-stepper__btn--inc"
          aria-label="Increase value"
          [disabled]="!canInc()"
          (pointerdown)="onPointerDown($event, 1)"
          (pointerup)="stopRepeat()"
          (pointerleave)="stopRepeat()"
          (pointercancel)="stopRepeat()"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M12 5v14M5 12h14" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="bw-input-field__helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class BwNumberStepperFieldComponent implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  private delayTimer: ReturnType<typeof setTimeout> | null = null;
  private repeatTimer: ReturnType<typeof setInterval> | null = null;

  readonly fieldId = `bw-num-stepper-${++nextStepperFieldId}`;

  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly step = input(1);
  readonly precision = input<number | undefined>(undefined);
  readonly prefix = input<string | undefined>(undefined);
  readonly suffix = input<string | undefined>(undefined);
  readonly variant = input<NumberStepperVariant>('joined');
  readonly size = input<BiWorkSize>('md');
  readonly fullWidth = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly repeatOnHold = input(true);
  readonly className = input('');

  readonly value = model<number | null>(0);

  private readonly cvaDisabled = signal(false);
  protected readonly focused = signal(false);
  protected readonly draft = signal('');

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getNumberStepperClasses(this.className()));
  protected readonly canDec = computed(() => {
    if (this.isDisabled() || this.readOnly()) return false;
    const min = this.min();
    const val = this.value();
    return min === undefined || val === null || val > min;
  });
  protected readonly canInc = computed(() => {
    if (this.isDisabled() || this.readOnly()) return false;
    const max = this.max();
    const val = this.value();
    return max === undefined || val === null || val < max;
  });

  private onChange: (val: number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const val = this.value();
      const prec = this.precision();
      if (!this.focused()) {
        this.draft.set(formatNumberValue(val, prec));
      }
    });
    this.destroyRef.onDestroy(() => this.stopRepeat());
  }

  writeValue(val: number | null): void {
    this.value.set(val);
    this.draft.set(formatNumberValue(val, this.precision()));
  }

  registerOnChange(fn: (val: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onPointerDown(event: PointerEvent, dir: 1 | -1): void {
    if (event.button !== 0 || this.isDisabled() || this.readOnly()) return;
    this.stopRepeat();
    this.doStep(dir);
    if (!this.repeatOnHold()) return;
    this.delayTimer = setTimeout(() => {
      this.repeatTimer = setInterval(() => this.doStep(dir), 75);
    }, 400);
  }

  protected stopRepeat(): void {
    if (this.delayTimer) {
      clearTimeout(this.delayTimer);
      this.delayTimer = null;
    }
    if (this.repeatTimer) {
      clearInterval(this.repeatTimer);
      this.repeatTimer = null;
    }
  }

  protected onInput(event: Event): void {
    const min = this.min();
    const prec = this.precision();
    const cleaned = sanitizeNumberDraft((event.target as HTMLInputElement).value, {
      allowNegative: min === undefined || min < 0,
      allowDecimal: prec === undefined ? !Number.isInteger(this.step()) : prec > 0,
    });
    this.draft.set(cleaned);
    const parsed = parseNumberInput(cleaned);
    if (parsed !== null) {
      this.value.set(parsed);
      this.onChange(parsed);
    } else if (cleaned === '') {
      this.value.set(null);
      this.onChange(null);
    }
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.commit(parseNumberInput(this.draft()));
    this.onTouched();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled() || this.readOnly()) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.doStep(1, event.shiftKey ? 10 : 1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.doStep(-1, event.shiftKey ? 10 : 1);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      this.doStep(1, 10);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      this.doStep(-1, 10);
    } else if (event.key === 'Home' && this.min() !== undefined) {
      event.preventDefault();
      this.commit(this.min()!);
    } else if (event.key === 'End' && this.max() !== undefined) {
      event.preventDefault();
      this.commit(this.max()!);
    }
  }

  private commit(next: number | null): void {
    const clamped = next !== null ? clampNumber(next, this.min(), this.max()) : null;
    this.value.set(clamped);
    this.draft.set(formatNumberValue(clamped, this.precision()));
    this.onChange(clamped);
  }

  private doStep(dir: 1 | -1, multiplier = 1): void {
    if (this.isDisabled() || this.readOnly()) return;
    const next = stepNumberValue(this.value(), dir, {
      step: this.step(),
      min: this.min(),
      max: this.max(),
      precision: this.precision(),
      multiplier,
    });
    this.commit(next);
  }
}
