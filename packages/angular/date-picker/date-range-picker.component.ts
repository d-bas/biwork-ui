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
  formatPickerRange,
  getDefaultDateRangePresets,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  normalizeDateRange,
  type BiWorkSize,
  type CalendarDot,
  type CalendarLegendItem,
  type CalendarRange,
  type CalendarStatus,
  type CalendarWeekStart,
  type DateRangePreset,
} from '@biwork/core';
import { BwCalendarComponent } from '@biwork/angular/calendar';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextDateRangePickerId = 0;

@Component({
  selector: 'bw-date-range-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCalendarComponent, BwCloseButtonComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwDateRangePickerComponent),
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
            {{ display() || placeholder() }}
          </span>
        </button>

        <span class="bw-select-field__actions">
          @if (clearable() && display() && !isDisabled()) {
            <bw-close-button
              size="sm"
              label="Clear range"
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
        <div
          [class]="hasPresets() ? 'bw-picker__calendar-popover bw-picker__calendar-popover--with-presets' : 'bw-picker__calendar-popover'"
        >
          <bw-calendar
            mode="range"
            [rangeValue]="value()"
            (rangeValueChange)="onRangePicked($event)"
            [initialMonth]="initialMonth()"
            [weekStartsOn]="weekStartsOn()"
            [locale]="locale()"
            [minDate]="minDate()"
            [maxDate]="maxDate()"
            [disabledDates]="disabledDates()"
            [dayStatuses]="dayStatuses()"
            [dayDots]="dayDots()"
            [legend]="legend()"
          />
          @if (hasPresets()) {
            <div class="bw-date-range-picker__presets" role="group" aria-label="Quick presets">
              @for (preset of effectivePresets(); track preset.id) {
                <button
                  type="button"
                  [disabled]="isDisabled()"
                  [attr.aria-pressed]="isPresetActive(preset)"
                  [class]="isPresetActive(preset) ? 'bw-date-range-picker__preset bw-date-range-picker__preset--active' : 'bw-date-range-picker__preset'"
                  (click)="applyPreset(preset)"
                >
                  {{ preset.label }}
                </button>
              }
            </div>
          }
        </div>
      </bw-overlay>
    </div>
  `,
})
export class BwDateRangePickerComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-date-range-picker-${++nextDateRangePickerId}`;
  private readonly triggerEl = viewChild<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input('Start date — End date');
  readonly value = model<CalendarRange>({ start: null, end: null });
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
  readonly closeOnComplete = input(true);
  readonly presets = input<DateRangePreset[] | undefined>(undefined);
  readonly showPresets = input(true);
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
  protected readonly display = computed(() => formatPickerRange(this.value()));
  protected readonly effectivePresets = computed(
    () => this.presets() ?? getDefaultDateRangePresets(),
  );
  protected readonly hasPresets = computed(
    () => this.showPresets() && this.effectivePresets().length > 0,
  );

  private onChange: (val: CalendarRange) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: CalendarRange | null | undefined): void {
    this.value.set(val ?? { start: null, end: null });
  }

  registerOnChange(fn: (val: CalendarRange) => void): void {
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

  protected onRangePicked(next: CalendarRange): void {
    const normalized = normalizeDateRange(next);
    this.value.set(normalized);
    this.onChange(normalized);
    this.onTouched();
    if (this.closeOnComplete() && normalized.start && normalized.end) {
      this.open.set(false);
      this.triggerEl()?.nativeElement.focus();
    }
  }

  protected applyPreset(preset: DateRangePreset): void {
    this.onRangePicked(preset.getRange());
  }

  protected isPresetActive(preset: DateRangePreset): boolean {
    const range = preset.getRange();
    const current = this.value();
    return current.start === range.start && current.end === range.end;
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    const empty: CalendarRange = { start: null, end: null };
    this.value.set(empty);
    this.onChange(empty);
    this.triggerEl()?.nativeElement.focus();
  }
}
