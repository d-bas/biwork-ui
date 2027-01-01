import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import {
  buildTimeSlots,
  formatISODate,
  getCalendarClasses,
  getMonthGrid,
  getMonthLabels,
  getMonthName,
  getWeekdayLabels,
  getYearRange,
  isSemanticCalendarColor,
  parseISODate,
  resolveCalendarLabels,
  toISODate,
  type CalendarDot,
  type CalendarLabels,
  type CalendarLegendItem,
  type CalendarMode,
  type CalendarRange,
  type CalendarStatus,
  type CalendarTimeRange,
  type CalendarView,
  type CalendarWeekStart,
} from '@biwork/core';

@Component({
  selector: 'bw-calendar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="calendarClass()">
      <div class="bw-calendar__main">
        <div class="bw-calendar__header">
          <button
            type="button"
            class="bw-calendar__nav-btn"
            [attr.aria-label]="view() === 'years' ? resolvedLabels().previousYears : view() === 'months' ? resolvedLabels().previousYear : resolvedLabels().previousMonth"
            (click)="handleNav(-1)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m15 18-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <span class="bw-calendar__title">
            <button
              type="button"
              class="bw-calendar__title-btn"
              [attr.data-active]="view() === 'months' ? 'true' : null"
              (click)="toggleView('months')"
            >
              {{ monthLabel() }}
            </button>
            <button
              type="button"
              class="bw-calendar__title-btn"
              [attr.data-active]="view() === 'years' ? 'true' : null"
              (click)="toggleView('years')"
            >
              {{ yearButtonLabel() }}
            </button>
          </span>

          <button
            type="button"
            class="bw-calendar__nav-btn"
            [attr.aria-label]="view() === 'years' ? resolvedLabels().nextYears : view() === 'months' ? resolvedLabels().nextYear : resolvedLabels().nextMonth"
            (click)="handleNav(1)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m9 18 6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        @if (view() === 'months') {
          <div class="bw-calendar__picker-grid" role="grid" [attr.aria-label]="resolvedLabels().selectMonth">
            @for (label of monthLabels(); track $index) {
              <button
                type="button"
                class="bw-calendar__picker-item"
                [attr.data-selected]="$index === viewMonth() ? 'true' : null"
                (click)="pickMonth($index)"
              >
                {{ label }}
              </button>
            }
          </div>
        } @else if (view() === 'years') {
          <div class="bw-calendar__picker-grid" role="grid" [attr.aria-label]="resolvedLabels().selectYear">
            @for (y of yearRange(); track y) {
              <button
                type="button"
                class="bw-calendar__picker-item"
                [attr.data-selected]="y === viewYear() ? 'true' : null"
                (click)="pickYear(y)"
              >
                {{ y }}
              </button>
            }
          </div>
        } @else {
          <div class="bw-calendar__weekdays" aria-hidden="true">
            @for (wd of weekdays(); track $index) {
              <span class="bw-calendar__weekday">{{ wd }}</span>
            }
          </div>

          <div class="bw-calendar__grid" role="grid" (mouseleave)="hoverIso.set(null)">
            @for (cell of grid(); track cell.iso) {
              <div
                class="bw-calendar__cell"
                [attr.data-in-range]="isInRange(cell.iso) ? 'true' : null"
                [attr.data-range-start]="isRangeStart(cell.iso) ? 'true' : null"
                [attr.data-range-end]="isRangeEnd(cell.iso) ? 'true' : null"
              >
                <button
                  type="button"
                  [disabled]="isDisabled(cell.iso)"
                  [attr.aria-pressed]="isSelected(cell.iso)"
                  [attr.aria-label]="cell.iso"
                  class="bw-calendar__day"
                  [attr.data-outside]="!cell.inMonth ? 'true' : null"
                  [attr.data-today]="cell.isToday ? 'true' : null"
                  [attr.data-selected]="isSelected(cell.iso) ? 'true' : null"
                  [attr.data-status]="getStatus(cell.iso)"
                  (mouseenter)="onCellHover(cell.iso)"
                  (click)="onDayClick(cell.iso)"
                >
                  <span>{{ cell.day }}</span>
                  @if (getDots(cell.iso).length > 0) {
                    <span class="bw-calendar__dots" aria-hidden="true">
                      @for (dot of getDots(cell.iso); track $index) {
                        <span
                          class="bw-calendar__dot"
                          [attr.title]="dot.label || null"
                          [attr.data-color]="isSemantic(dot.color) ? dot.color : null"
                          [style.background-color]="isSemantic(dot.color) ? null : dot.color"
                        ></span>
                      }
                    </span>
                  }
                </button>
              </div>
            }
          </div>
        }

        @if (legend() && legend()!.length > 0) {
          <div class="bw-calendar__legend">
            @for (item of legend()!; track $index) {
              <span class="bw-calendar__legend-item">
                <span
                  class="bw-calendar__legend-dot"
                  [attr.data-color]="isSemantic(item.color) ? item.color : null"
                  [style.background-color]="isSemantic(item.color) ? null : item.color"
                  aria-hidden="true"
                ></span>
                <span>{{ item.label }}</span>
              </span>
            }
          </div>
        }
      </div>

      @if (showTime()) {
        <div class="bw-calendar__time">
          <div class="bw-calendar__time-title">{{ timeLabel() }}</div>
          <div class="bw-calendar__time-list">
            @for (slot of timeSlots(); track slot.value) {
              <button
                type="button"
                [disabled]="slot.disabled"
                class="bw-calendar__time-slot"
                [attr.data-selected]="time() === slot.value ? 'true' : null"
                (click)="onTimeClick(slot.value, slot.disabled)"
              >
                {{ slot.value }}
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class BwCalendarComponent {
  readonly mode = input<CalendarMode>('single');
  readonly value = model<string | null>(null);
  readonly rangeValue = model<CalendarRange>({ start: null, end: null });
  readonly initialMonth = input<string | Date | undefined>(undefined);
  readonly weekStartsOn = input<CalendarWeekStart>(1);
  readonly locale = input('en-US');
  readonly minDate = input<string | Date | undefined>(undefined);
  readonly maxDate = input<string | Date | undefined>(undefined);
  readonly disabledDates = input<ReadonlyArray<string | Date> | undefined>(undefined);
  readonly isDateDisabled = input<((isoDate: string) => boolean) | undefined>(undefined);
  readonly dayStatuses = input<Record<string, CalendarStatus> | undefined>(undefined);
  readonly dayDots = input<Record<string, ReadonlyArray<CalendarDot>> | undefined>(undefined);
  readonly legend = input<ReadonlyArray<CalendarLegendItem> | undefined>(undefined);
  readonly showTime = input(false);
  readonly time = model<string | null>('09:00');
  readonly timeStep = input(30);
  readonly timeOptions = input<ReadonlyArray<string> | undefined>(undefined);
  readonly disabledTimeRanges = input<ReadonlyArray<CalendarTimeRange> | undefined>(undefined);
  readonly labels = input<CalendarLabels | undefined>(undefined);
  readonly timeLabel = input('Time');
  readonly className = input('');

  protected readonly resolvedLabels = computed(() => resolveCalendarLabels(this.labels()));

  private readonly initialParsed = computed(() => {
    const init = this.initialMonth();
    if (init) return parseISODate(toISODate(init));
    return parseISODate(formatISODate(new Date()));
  });

  private readonly yearOverride = signal<number | null>(null);
  private readonly monthOverride = signal<number | null>(null);
  protected readonly view = signal<CalendarView>('days');
  protected readonly hoverIso = signal<string | null>(null);

  protected readonly viewYear = computed(() => this.yearOverride() ?? this.initialParsed().getFullYear());
  protected readonly viewMonth = computed(() => this.monthOverride() ?? this.initialParsed().getMonth());

  protected readonly calendarClass = computed(() => getCalendarClasses(this.className()));
  protected readonly grid = computed(() =>
    getMonthGrid(this.viewYear(), this.viewMonth(), this.weekStartsOn()),
  );
  protected readonly weekdays = computed(() => getWeekdayLabels(this.weekStartsOn(), this.locale()));
  protected readonly monthLabel = computed(() => getMonthName(this.viewMonth(), this.locale(), 'long'));
  protected readonly monthLabels = computed(() => getMonthLabels(this.locale()));
  protected readonly yearRange = computed(() => getYearRange(this.viewYear()));
  protected readonly yearButtonLabel = computed(() => {
    if (this.view() === 'years') {
      const range = this.yearRange();
      return `${range[0]}–${range[range.length - 1]}`;
    }
    return String(this.viewYear());
  });
  protected readonly timeSlots = computed(() =>
    this.showTime() ? buildTimeSlots(this.timeStep(), this.disabledTimeRanges(), this.timeOptions()) : [],
  );

  private readonly blockedSet = computed(() => {
    const s = new Set<string>();
    this.disabledDates()?.forEach((d) => s.add(toISODate(d)));
    return s;
  });

  private readonly effectiveRange = computed(() => {
    if (this.mode() !== 'range') return { start: null, end: null };
    const r = this.rangeValue();
    if (!r.start) return { start: null, end: null };
    if (r.end) {
      return r.start <= r.end ? { start: r.start, end: r.end } : { start: r.end, end: r.start };
    }
    const hover = this.hoverIso();
    if (hover) {
      return r.start <= hover ? { start: r.start, end: hover } : { start: hover, end: r.start };
    }
    return { start: r.start, end: r.start };
  });

  protected isSemantic(color: string): boolean {
    return isSemanticCalendarColor(color);
  }

  protected isDisabled(iso: string): boolean {
    if (this.blockedSet().has(iso)) return true;
    const min = this.minDate();
    if (min && iso < toISODate(min)) return true;
    const max = this.maxDate();
    if (max && iso > toISODate(max)) return true;
    return Boolean(this.isDateDisabled()?.(iso));
  }

  protected isRangeStart(iso: string): boolean {
    return this.mode() === 'range' && this.effectiveRange().start === iso;
  }

  protected isRangeEnd(iso: string): boolean {
    return this.mode() === 'range' && this.effectiveRange().end === iso;
  }

  protected isInRange(iso: string): boolean {
    if (this.mode() !== 'range') return false;
    const r = this.effectiveRange();
    return Boolean(r.start && r.end && iso > r.start && iso < r.end);
  }

  protected isSelected(iso: string): boolean {
    return this.mode() === 'single'
      ? this.value() === iso
      : this.isRangeStart(iso) || this.isRangeEnd(iso);
  }

  protected getStatus(iso: string): CalendarStatus | null {
    return this.dayStatuses()?.[iso] ?? null;
  }

  protected getDots(iso: string): ReadonlyArray<CalendarDot> {
    return (this.dayDots()?.[iso] ?? []).slice(0, 4);
  }

  protected toggleView(target: 'months' | 'years'): void {
    this.view.set(this.view() === target ? 'days' : target);
  }

  protected pickMonth(monthIndex: number): void {
    this.monthOverride.set(monthIndex);
    this.view.set('days');
  }

  protected pickYear(year: number): void {
    this.yearOverride.set(year);
    this.view.set('days');
  }

  protected handleNav(delta: number): void {
    if (this.view() === 'years') {
      this.yearOverride.set(this.viewYear() + delta * 12);
      return;
    }
    if (this.view() === 'months') {
      this.yearOverride.set(this.viewYear() + delta);
      return;
    }
    const next = new Date(this.viewYear(), this.viewMonth() + delta, 1);
    this.yearOverride.set(next.getFullYear());
    this.monthOverride.set(next.getMonth());
  }

  protected onCellHover(iso: string): void {
    if (this.mode() === 'range' && this.rangeValue().start && !this.rangeValue().end) {
      this.hoverIso.set(iso);
    }
  }

  protected onDayClick(iso: string): void {
    if (this.isDisabled(iso)) return;
    if (this.mode() === 'single') {
      this.value.set(iso);
      return;
    }
    const cur = this.rangeValue();
    if (!cur.start || cur.end) {
      this.rangeValue.set({ start: iso, end: null });
    } else if (iso < cur.start) {
      this.rangeValue.set({ start: iso, end: cur.start });
    } else {
      this.rangeValue.set({ start: cur.start, end: iso });
    }
  }

  protected onTimeClick(slotValue: string, disabled: boolean): void {
    if (disabled) return;
    this.time.set(slotValue);
  }
}
