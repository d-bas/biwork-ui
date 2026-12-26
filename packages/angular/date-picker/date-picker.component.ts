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
  formatPickerDateTime,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  type BiWorkSize,
  type CalendarDot,
  type CalendarLegendItem,
  type CalendarStatus,
  type CalendarTimeRange,
  type CalendarWeekStart,
} from '@biwork/core';
import { BwCalendarComponent } from '@biwork/angular/calendar';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextDatePickerId = 0;

@Component({
  selector: 'bw-date-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCalendarComponent, BwCloseButtonComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwDatePickerComponent),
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
          aria-haspopup="dialog"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          [disabled]="isDisabled()"
          class="bw-select-field__trigger"
        >
          <span
            class="bw-select-field__value"
            [class.bw-select-field__placeholder]="!display()"
          >
            {{ display() || placeholder() || (showTime() ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD') }}
          </span>
        </button>

        <span class="bw-select-field__actions">
          @if (clearable() && value() && !isDisabled()) {
            <bw-close-button
              size="sm"
              label="Clear date"
              (clicked)="clear($event)"
            />
          }
          <span class="bw-picker__trigger-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="4" y="5" width="16" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M4 11h16" stroke-linecap="round" />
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
        layer="dropdown"
        backdrop="none"
      >
        <div class="bw-picker__calendar-popover">
          <bw-calendar
            mode="single"
            [value]="value()"
            (valueChange)="onDatePicked($event)"
            [initialMonth]="initialMonth()"
            [weekStartsOn]="weekStartsOn()"
            [locale]="locale()"
            [minDate]="minDate()"
            [maxDate]="maxDate()"
            [disabledDates]="disabledDates()"
            [dayStatuses]="dayStatuses()"
            [dayDots]="dayDots()"
            [legend]="legend()"
            [showTime]="showTime()"
            [(time)]="time"
            [timeStep]="timeStep()"
            [timeOptions]="timeOptions()"
            [disabledTimeRanges]="disabledTimeRanges()"
          />
        </div>
      </bw-overlay>
    </div>
  `,
})
export class BwDatePickerComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-date-picker-${++nextDatePickerId}`;
  private readonly triggerEl = viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly value = model<string | null>(null);
  readonly time = model<string | null>('09:00');
  readonly showTime = input(false);
  readonly timeStep = input(30);
  readonly timeOptions = input<ReadonlyArray<string> | undefined>(undefined);
  readonly disabledTimeRanges = input<ReadonlyArray<CalendarTimeRange> | undefined>(undefined);
  readonly initialMonth = input<string | Date | undefined>(undefined);
  readonly weekStartsOn = input<CalendarWeekStart>(1);
  readonly locale = input('en-US');
  readonly minDate = input<string | Date | undefined>(undefined);
  readonly maxDate = input<string | Date | undefined>(undefined);
  readonly disabledDates = input<ReadonlyArray<string | Date> | undefined>(undefined);
  readonly dayStatuses = input<Record<string, CalendarStatus> | undefined>(undefined);
  readonly dayDots = input<Record<string, ReadonlyArray<CalendarDot>> | undefined>(undefined);
  readonly legend = input<ReadonlyArray<CalendarLegendItem> | undefined>(undefined);
  readonly clearable = input(true);
  readonly closeOnSelect = input<boolean | undefined>(undefined);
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
  protected readonly display = computed(() =>
    formatPickerDateTime(this.value(), this.time(), this.showTime()),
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

  protected onDatePicked(iso: string | null): void {
    this.value.set(iso);
    this.onChange(iso);
    this.onTouched();
    const shouldClose = this.closeOnSelect() ?? !this.showTime();
    if (shouldClose) {
      this.open.set(false);
      this.triggerEl()?.nativeElement.focus();
    }
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.value.set(null);
    this.onChange(null);
    this.triggerEl()?.nativeElement.focus();
  }
}
