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
  formatPickerDateTime,
  getDatePickerValidationMessage,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  parsePickerInput,
  resolveCalendarLabels,
  type BiWorkSize,
  type CalendarDot,
  type CalendarLabels,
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
        (click)="onControlClick()"
      >
        <input
          #inputEl
          [id]="ids().inputId"
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck="false"
          [attr.inputmode]="showTime() ? 'text' : 'numeric'"
          [readOnly]="readOnly()"
          [disabled]="isDisabled()"
          [value]="draft()"
          [placeholder]="placeholder() || (showTime() ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD')"
          [attr.aria-expanded]="open()"
          aria-haspopup="dialog"
          aria-autocomplete="none"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          class="bw-picker__input"
          (blur)="onInputBlur()"
          (input)="onInputChange($event)"
          (keydown)="onInputKeyDown($event)"
        />

        <span class="bw-select-field__actions">
          @if (clearable() && (value() || draft()) && !isDisabled()) {
            <bw-close-button
              size="sm"
              [label]="resolvedLabels().clearDate"
              (clicked)="clear($event)"
            />
          }
          <button
            type="button"
            tabindex="-1"
            [disabled]="isDisabled()"
            [attr.aria-label]="resolvedLabels().selectMonth"
            class="bw-picker__toggle-btn"
            (click)="toggleOpen($event)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="4" y="5" width="16" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M4 11h16" stroke-linecap="round" />
            </svg>
          </button>
        </span>
      </div>

      @if (effectiveError()) {
        <p [id]="ids().errorId" class="bw-input-field__error" role="alert">{{ effectiveError() }}</p>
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
            [labels]="labels()"
          />
        </div>
      </bw-overlay>
    </div>
  `,
})
export class BwDatePickerComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-date-picker-${++nextDatePickerId}`;
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly invalidDateMessage = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly value = model<string | null>(null);
  readonly time = model<string | null>('09:00');
  readonly showTime = input(false);
  readonly timeStep = input(30);
  readonly timeOptions = input<ReadonlyArray<string> | undefined>(undefined);
  readonly disabledTimeRanges = input<ReadonlyArray<CalendarTimeRange> | undefined>(undefined);
  readonly labels = input<CalendarLabels | undefined>(undefined);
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
  readonly readOnly = input(false);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(true);

  protected readonly open = signal(false);
  protected readonly draft = signal('');
  protected readonly validationError = signal<string | null>(null);
  private prevDisplay: string | null = null;

  protected readonly resolvedLabels = computed(() => resolveCalendarLabels(this.labels()));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly effectiveError = computed(() => this.error() ?? this.validationError());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.effectiveError()));
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() => getInputControlClasses('bw-select-field__control'));
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.effectiveError()),
    }),
  );
  protected readonly display = computed(() =>
    formatPickerDateTime(this.value(), this.time(), this.showTime()),
  );

  private onChange: (val: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const next = this.display();
      if (next !== this.prevDisplay) {
        this.prevDisplay = next;
        this.draft.set(next);
        this.validationError.set(null);
      }
    });
  }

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

  protected onControlClick(): void {
    if (this.isDisabled()) return;
    if (this.readOnly()) {
      this.open.set(!this.open());
    } else {
      this.inputEl()?.nativeElement.focus();
    }
  }

  protected toggleOpen(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.open.set(!this.open());
  }

  protected onInputChange(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.draft.set(next);
    if (this.validationError()) {
      const check = parsePickerInput(next, {
        showTime: this.showTime(),
        minDate: this.minDate(),
        maxDate: this.maxDate(),
        disabledDates: this.disabledDates(),
      });
      if (check.valid) {
        this.validationError.set(null);
      }
    }
  }

  protected onInputBlur(): void {
    if (!this.readOnly() && !this.isDisabled()) {
      this.commitDraft(this.draft());
    }
    this.onTouched();
  }

  protected onInputKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    if (event.key === 'Enter') {
      if (!this.readOnly()) {
        if (this.commitDraft(this.draft())) {
          this.open.set(false);
        }
      } else {
        this.open.set(!this.open());
      }
    } else if (event.key === 'Escape') {
      this.open.set(false);
      this.draft.set(this.display());
      this.validationError.set(null);
    } else if (event.key === 'ArrowDown' && !this.open()) {
      event.preventDefault();
      this.open.set(true);
    }
  }

  private commitDraft(raw: string): boolean {
    const result = parsePickerInput(raw, {
      showTime: this.showTime(),
      minDate: this.minDate(),
      maxDate: this.maxDate(),
      disabledDates: this.disabledDates(),
    });

    if (!result.valid) {
      this.validationError.set(
        this.invalidDateMessage() ??
          getDatePickerValidationMessage(result.reason ?? 'invalid_format', this.showTime()),
      );
      return false;
    }

    this.validationError.set(null);
    if (result.date !== this.value()) {
      this.value.set(result.date);
      this.onChange(result.date);
    }
    if (this.showTime() && result.time && result.time !== this.time()) {
      this.time.set(result.time);
    }
    this.draft.set(formatPickerDateTime(result.date, result.time ?? this.time(), this.showTime()));
    return true;
  }

  protected onDatePicked(iso: string | null): void {
    this.validationError.set(null);
    this.value.set(iso);
    this.onChange(iso);
    this.onTouched();
    this.draft.set(formatPickerDateTime(iso, this.time(), this.showTime()));
    const shouldClose = this.closeOnSelect() ?? !this.showTime();
    if (shouldClose) {
      this.open.set(false);
      this.inputEl()?.nativeElement.focus();
    }
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.validationError.set(null);
    this.draft.set('');
    this.value.set(null);
    this.onChange(null);
    this.inputEl()?.nativeElement.focus();
  }
}
