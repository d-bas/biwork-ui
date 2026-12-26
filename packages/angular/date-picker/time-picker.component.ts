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
  buildTimeSlots,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  type BiWorkSize,
  type CalendarTimeRange,
} from '@biwork/core';
import { BwCardComponent } from '@biwork/angular/card';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextTimePickerId = 0;

@Component({
  selector: 'bw-time-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCardComponent, BwCloseButtonComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwTimePickerComponent),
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
        #controlEl
        [class]="controlClass()"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.data-open]="open() ? 'true' : null"
        (click)="toggleOpen()"
      >
        <button
          #triggerEl
          [id]="ids().inputId"
          type="button"
          [attr.aria-expanded]="open()"
          aria-haspopup="listbox"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          [disabled]="isDisabled()"
          class="bw-select-field__trigger"
        >
          <span
            class="bw-select-field__value"
            [class.bw-select-field__placeholder]="!value()"
          >
            {{ value() || placeholder() }}
          </span>
        </button>

        <span class="bw-select-field__actions">
          @if (clearable() && value() && !isDisabled()) {
            <bw-close-button
              size="sm"
              label="Clear time"
              (clicked)="clear($event)"
            />
          }
          <span class="bw-picker__trigger-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </span>
      </div>

      @if (error()) {
        <p [id]="ids().errorId" class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p [id]="ids().helperId" class="bw-input-field__helper">{{ helperText() }}</p>
      }

      <bw-overlay
        [(open)]="open"
        [anchor]="controlEl"
        placement="bottom-start"
        [offset]="4"
        [matchAnchorWidth]="true"
        layer="dropdown"
        backdrop="none"
      >
        <bw-card variant="dropdown" padding="none">
          <div class="bw-time-picker__popover" role="listbox">
            <div class="bw-time-picker__list">
              @for (slot of slots(); track slot.value) {
                <button
                  type="button"
                  role="option"
                  [attr.aria-selected]="value() === slot.value"
                  [disabled]="slot.disabled"
                  class="bw-calendar__time-slot"
                  [attr.data-selected]="value() === slot.value ? 'true' : null"
                  (click)="selectSlot(slot.value, slot.disabled)"
                >
                  {{ slot.value }}
                </button>
              }
            </div>
          </div>
        </bw-card>
      </bw-overlay>
    </div>
  `,
})
export class BwTimePickerComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-time-picker-${++nextTimePickerId}`;
  private readonly triggerEl = viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input('HH:mm');
  readonly value = model<string | null>(null);
  readonly timeStep = input(30);
  readonly timeOptions = input<ReadonlyArray<string> | undefined>(undefined);
  readonly disabledTimeRanges = input<ReadonlyArray<CalendarTimeRange> | undefined>(undefined);
  readonly clearable = input(true);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(true);

  protected readonly open = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() => getInputControlClasses('bw-select-field__control'));
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );
  protected readonly slots = computed(() =>
    buildTimeSlots(this.timeStep(), this.disabledTimeRanges(), this.timeOptions()),
  );

  private onChange: (val: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: string | null | undefined): void {
    this.value.set(val ?? null);
  }

  registerOnChange(fn: (val: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected toggleOpen(): void {
    if (this.isDisabled()) return;
    this.open.set(!this.open());
  }

  protected selectSlot(slotValue: string, slotDisabled: boolean): void {
    if (slotDisabled) return;
    this.value.set(slotValue);
    this.onChange(slotValue);
    this.onTouched();
    this.open.set(false);
    this.triggerEl()?.nativeElement.focus();
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.value.set(null);
    this.onChange(null);
    this.triggerEl()?.nativeElement.focus();
  }
}
