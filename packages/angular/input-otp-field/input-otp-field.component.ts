import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  applyOtpPaste,
  getInputOtpClasses,
  sanitizeOtpText,
  splitOtpValue,
  type BiWorkSize,
  type OtpInputType,
  type OtpVariant,
} from '@biwork/core';

let nextOtpId = 0;

@Component({
  selector: 'bw-input-otp-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwInputOtpFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div
      [class]="rootClass()"
      [attr.data-size]="size()"
      [attr.data-variant]="variant()"
      [attr.data-invalid]="error() ? 'true' : null"
    >
      @if (label()) {
        <div class="bw-input-field__label-row">
          <label [attr.for]="baseId + '-0'" class="bw-input-field__label">
            {{ label() }}
            @if (required()) {
              <span class="bw-input-field__required">*</span>
            } @else if (optional()) {
              <span class="bw-input-field__optional">{{ optionalText() }}</span>
            }
          </label>
        </div>
      }

      @if (name()) {
        <input type="hidden" [attr.name]="name()" [value]="value()" />
      }

      <div class="bw-otp__slots" role="group" [attr.aria-label]="label() || 'Verification code'">
        @for (char of slots(); track $index; let idx = $index) {
          <input
            #slotEl
            [id]="baseId + '-' + idx"
            [attr.type]="masked() ? 'password' : 'text'"
            [attr.inputmode]="type() === 'numeric' ? 'numeric' : 'text'"
            [attr.autocomplete]="idx === 0 ? 'one-time-code' : 'off'"
            [attr.aria-label]="'Digit ' + (idx + 1) + ' of ' + length()"
            [attr.aria-invalid]="error() ? 'true' : null"
            [value]="char"
            [disabled]="isDisabled()"
            [readOnly]="readOnly()"
            class="bw-otp__slot"
            [attr.data-filled]="char ? 'true' : null"
            [attr.data-group-start]="isGroupStart(idx) ? 'true' : null"
            [attr.data-group-end]="isGroupEnd(idx) ? 'true' : null"
            (focus)="selectInput($event)"
            (input)="onInput(idx, $event)"
            (keydown)="onKeyDown(idx, $event)"
            (paste)="onPaste(idx, $event)"
          />
          @if (separatorAfter() !== undefined && idx === separatorAfter()! - 1 && idx < length() - 1) {
            <span class="bw-otp__separator" aria-hidden="true">–</span>
          }
        }
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="bw-input-field__helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class BwInputOtpFieldComponent implements ControlValueAccessor {
  private readonly slotEls = viewChildren<ElementRef<HTMLInputElement>>('slotEl');

  readonly baseId = `bw-otp-${++nextOtpId}`;

  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly length = input(6);
  readonly type = input<OtpInputType>('numeric');
  readonly variant = input<OtpVariant>('default');
  readonly size = input<BiWorkSize>('md');
  readonly separatorAfter = input<number | undefined>(undefined);
  readonly masked = input(false);
  readonly uppercase = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly className = input('');

  readonly value = model('');
  readonly completed = output<string>();

  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getInputOtpClasses(this.className()));
  protected readonly slots = computed(() => splitOtpValue(this.value(), this.length()));

  private onChange: (val: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: string | null): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected isGroupStart(idx: number): boolean {
    const sep = this.separatorAfter();
    return idx === 0 || (sep !== undefined && idx === sep);
  }

  protected isGroupEnd(idx: number): boolean {
    const sep = this.separatorAfter();
    return idx === this.length() - 1 || (sep !== undefined && idx === sep - 1);
  }

  protected selectInput(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }

  private normalize(raw: string): string {
    const clean = sanitizeOtpText(raw, this.type());
    return this.uppercase() ? clean.toUpperCase() : clean;
  }

  private commit(nextSlots: string[]): void {
    const nextValue = nextSlots.join('');
    this.value.set(nextValue);
    this.onChange(nextValue);
    this.onTouched();
    if (nextSlots.length === this.length() && nextSlots.every((c) => c.length === 1)) {
      this.completed.emit(nextValue);
    }
  }

  private focusSlot(idx: number): void {
    const els = this.slotEls();
    const clamped = Math.max(0, Math.min(this.length() - 1, idx));
    const target = els[clamped]?.nativeElement;
    if (target) {
      target.focus();
      target.select();
    }
  }

  protected onInput(idx: number, event: Event): void {
    if (this.isDisabled() || this.readOnly()) return;
    const inputEl = event.target as HTMLInputElement;
    const raw = inputEl.value;
    const current = this.slots();

    if (!raw) {
      const next = [...current];
      next[idx] = '';
      this.commit(next);
      return;
    }

    const clean = this.normalize(raw);
    if (!clean) {
      inputEl.value = current[idx] ?? '';
      return;
    }

    if (clean.length > 1) {
      const ch = clean.length === 2 && current[idx] ? clean.slice(-1) : null;
      if (ch && ch.length === 1) {
        const next = [...current];
        next[idx] = ch;
        this.commit(next);
        if (idx < this.length() - 1) this.focusSlot(idx + 1);
      } else {
        const result = applyOtpPaste(current, idx, clean, this.type());
        this.commit(result.slots);
        this.focusSlot(result.nextIndex);
      }
      return;
    }

    const next = [...current];
    next[idx] = clean[0]!;
    this.commit(next);
    if (idx < this.length() - 1) this.focusSlot(idx + 1);
  }

  protected onKeyDown(idx: number, event: KeyboardEvent): void {
    if (this.isDisabled() || this.readOnly()) return;
    const current = this.slots();

    if (event.key === 'Backspace') {
      event.preventDefault();
      if (current[idx]) {
        const next = [...current];
        next[idx] = '';
        this.commit(next);
      } else if (idx > 0) {
        const next = [...current];
        next[idx - 1] = '';
        this.commit(next);
        this.focusSlot(idx - 1);
      }
    } else if (event.key === 'Delete') {
      event.preventDefault();
      if (current[idx]) {
        const next = [...current];
        next[idx] = '';
        this.commit(next);
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.focusSlot(idx - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.focusSlot(idx + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.focusSlot(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.focusSlot(this.length() - 1);
    }
  }

  protected onPaste(idx: number, event: ClipboardEvent): void {
    if (this.isDisabled() || this.readOnly()) return;
    event.preventDefault();
    const raw = this.normalize(event.clipboardData?.getData('text') ?? '');
    if (!raw) return;
    const result = applyOtpPaste(this.slots(), idx, raw, this.type());
    this.commit(result.slots);
    this.focusSlot(result.nextIndex);
  }
}
