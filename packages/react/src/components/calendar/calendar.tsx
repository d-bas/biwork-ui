import { useMemo, useState, type ComponentPropsWithRef } from 'react';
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

export interface CalendarProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  /** Single date or date range selection mode (default `"single"`). */
  mode?: CalendarMode;
  /** Controlled ISO date `"YYYY-MM-DD"` (for `mode="single"`). */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (isoDate: string) => void;
  /** Controlled date range (for `mode="range"`). */
  rangeValue?: CalendarRange;
  defaultRangeValue?: CalendarRange;
  onRangeChange?: (range: CalendarRange) => void;
  /** Initial visible month as ISO date or `Date`. */
  initialMonth?: string | Date;
  /** `1` = Mon–Sun (default), `0` = Sun–Sat. */
  weekStartsOn?: CalendarWeekStart;
  /** BCP 47 locale for month/weekday labels (default `"en-US"`). */
  locale?: string;
  minDate?: string | Date;
  maxDate?: string | Date;
  /** Explicit list of blocked dates (`"YYYY-MM-DD"` or `Date`). */
  disabledDates?: ReadonlyArray<string | Date>;
  /** Custom predicate to disable dates. */
  isDateDisabled?: (isoDate: string) => boolean;
  /** Status highlight per ISO date. */
  dayStatuses?: Record<string, CalendarStatus>;
  /** Colored dots beneath specific ISO dates. */
  dayDots?: Record<string, ReadonlyArray<CalendarDot>>;
  /** Optional legend rendered under the calendar grid. */
  legend?: ReadonlyArray<CalendarLegendItem>;
  /** Show time-slot picker panel alongside the calendar. */
  showTime?: boolean;
  /** Controlled selected time in `"HH:mm"` format. */
  time?: string | null;
  defaultTime?: string | null;
  onTimeChange?: (time: string) => void;
  /** Step in minutes for time slots (default `30`). Ignored if `timeOptions` is provided. */
  timeStep?: number;
  /** Explicit list of selectable times in `"HH:mm"` format (overrides `timeStep`). */
  timeOptions?: ReadonlyArray<string>;
  /** Blocked time intervals (`{ start: "12:00", end: "13:30" }`). */
  disabledTimeRanges?: ReadonlyArray<CalendarTimeRange>;
  /** Optional localized accessible labels for navigation buttons and pickers. */
  labels?: CalendarLabels;
  timeLabel?: string;
}

export function Calendar({
  mode = 'single',
  value,
  defaultValue = null,
  onChange,
  rangeValue,
  defaultRangeValue = { start: null, end: null },
  onRangeChange,
  initialMonth,
  weekStartsOn = 1,
  locale = 'en-US',
  minDate,
  maxDate,
  disabledDates,
  isDateDisabled,
  dayStatuses,
  dayDots,
  legend,
  showTime = false,
  time,
  defaultTime = '09:00',
  onTimeChange,
  timeStep = 30,
  timeOptions,
  disabledTimeRanges,
  labels,
  timeLabel = 'Time',
  className,
  ...rest
}: CalendarProps) {
  const resolvedLabels = useMemo(() => resolveCalendarLabels(labels), [labels]);
  const initialDate = useMemo(() => {
    if (initialMonth) return parseISODate(toISODate(initialMonth));
    if (value) return parseISODate(value);
    if (rangeValue?.start) return parseISODate(rangeValue.start);
    if (defaultValue) return parseISODate(defaultValue);
    if (defaultRangeValue.start) return parseISODate(defaultRangeValue.start);
    return parseISODate(formatISODate(new Date()));
  }, []);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [view, setView] = useState<CalendarView>('days');
  const [hoverIso, setHoverIso] = useState<string | null>(null);

  const isSingleControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentSingle = isSingleControlled ? value : internalValue;

  const isRangeControlled = rangeValue !== undefined;
  const [internalRange, setInternalRange] = useState<CalendarRange>(defaultRangeValue);
  const currentRange = isRangeControlled ? rangeValue : internalRange;

  const isTimeControlled = time !== undefined;
  const [internalTime, setInternalTime] = useState<string | null>(defaultTime);
  const currentTime = isTimeControlled ? time : internalTime;

  const blockedSet = useMemo(() => {
    const s = new Set<string>();
    disabledDates?.forEach((d) => s.add(toISODate(d)));
    return s;
  }, [disabledDates]);

  const minIso = minDate ? toISODate(minDate) : null;
  const maxIso = maxDate ? toISODate(maxDate) : null;

  const checkDisabled = (iso: string): boolean => {
    if (blockedSet.has(iso)) return true;
    if (minIso && iso < minIso) return true;
    if (maxIso && iso > maxIso) return true;
    if (isDateDisabled?.(iso)) return true;
    return false;
  };

  const grid = useMemo(
    () => getMonthGrid(viewYear, viewMonth, weekStartsOn),
    [viewYear, viewMonth, weekStartsOn],
  );
  const weekdays = useMemo(() => getWeekdayLabels(weekStartsOn, locale), [weekStartsOn, locale]);
  const monthLabel = useMemo(() => getMonthName(viewMonth, locale, 'long'), [viewMonth, locale]);
  const monthLabels = useMemo(() => getMonthLabels(locale), [locale]);
  const yearRange = useMemo(() => getYearRange(viewYear), [viewYear]);
  const timeSlots = useMemo(
    () => (showTime ? buildTimeSlots(timeStep, disabledTimeRanges, timeOptions) : []),
    [showTime, timeStep, disabledTimeRanges, timeOptions],
  );

  // Determine effective visual range (including hover preview while picking end date)
  const effectiveRange = useMemo(() => {
    if (mode !== 'range' || !currentRange.start) return { start: null, end: null };
    if (currentRange.end) {
      return currentRange.start <= currentRange.end
        ? { start: currentRange.start, end: currentRange.end }
        : { start: currentRange.end, end: currentRange.start };
    }
    if (hoverIso) {
      return currentRange.start <= hoverIso
        ? { start: currentRange.start, end: hoverIso }
        : { start: hoverIso, end: currentRange.start };
    }
    return { start: currentRange.start, end: currentRange.start };
  }, [mode, currentRange, hoverIso]);

  const handleNav = (delta: number) => {
    if (view === 'years') {
      setViewYear((y) => y + delta * 12);
      return;
    }
    if (view === 'months') {
      setViewYear((y) => y + delta);
      return;
    }
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleDayClick = (iso: string) => {
    if (checkDisabled(iso)) return;
    if (mode === 'single') {
      if (!isSingleControlled) setInternalValue(iso);
      onChange?.(iso);
      return;
    }

    let nextRange: CalendarRange;
    if (!currentRange.start || currentRange.end) {
      nextRange = { start: iso, end: null };
    } else if (iso < currentRange.start) {
      nextRange = { start: iso, end: currentRange.start };
    } else {
      nextRange = { start: currentRange.start, end: iso };
    }
    if (!isRangeControlled) setInternalRange(nextRange);
    onRangeChange?.(nextRange);
  };

  const handleTimeClick = (slotValue: string, disabled: boolean) => {
    if (disabled) return;
    if (!isTimeControlled) setInternalTime(slotValue);
    onTimeChange?.(slotValue);
  };

  return (
    <div {...rest} className={getCalendarClasses(className)}>
      <div className="bw-calendar__main">
        <div className="bw-calendar__header">
          <button
            type="button"
            className="bw-calendar__nav-btn"
            aria-label={
              view === 'years'
                ? resolvedLabels.previousYears
                : view === 'months'
                  ? resolvedLabels.previousYear
                  : resolvedLabels.previousMonth
            }
            onClick={() => handleNav(-1)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <span className="bw-calendar__title">
            <button
              type="button"
              className="bw-calendar__title-btn"
              data-active={view === 'months' ? 'true' : undefined}
              onClick={() => setView((v) => (v === 'months' ? 'days' : 'months'))}
            >
              {monthLabel}
            </button>
            <button
              type="button"
              className="bw-calendar__title-btn"
              data-active={view === 'years' ? 'true' : undefined}
              onClick={() => setView((v) => (v === 'years' ? 'days' : 'years'))}
            >
              {view === 'years' ? `${yearRange[0]}–${yearRange[yearRange.length - 1]}` : viewYear}
            </button>
          </span>

          <button
            type="button"
            className="bw-calendar__nav-btn"
            aria-label={
              view === 'years'
                ? resolvedLabels.nextYears
                : view === 'months'
                  ? resolvedLabels.nextYear
                  : resolvedLabels.nextMonth
            }
            onClick={() => handleNav(1)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {view === 'months' ? (
          <div className="bw-calendar__picker-grid" role="grid" aria-label={resolvedLabels.selectMonth}>
            {monthLabels.map((label, idx) => (
              <button
                key={`${label}-${idx}`}
                type="button"
                className="bw-calendar__picker-item"
                data-selected={idx === viewMonth ? 'true' : undefined}
                onClick={() => {
                  setViewMonth(idx);
                  setView('days');
                }}
              >
                {label}
              </button>
            ))}
          </div>
        ) : view === 'years' ? (
          <div className="bw-calendar__picker-grid" role="grid" aria-label={resolvedLabels.selectYear}>
            {yearRange.map((y) => (
              <button
                key={y}
                type="button"
                className="bw-calendar__picker-item"
                data-selected={y === viewYear ? 'true' : undefined}
                onClick={() => {
                  setViewYear(y);
                  setView('days');
                }}
              >
                {y}
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="bw-calendar__weekdays" aria-hidden="true">
              {weekdays.map((wd, idx) => (
                <span key={`${wd}-${idx}`} className="bw-calendar__weekday">
                  {wd}
                </span>
              ))}
            </div>

            <div
              className="bw-calendar__grid"
              role="grid"
              onMouseLeave={() => setHoverIso(null)}
            >
              {grid.map((cell) => {
                const disabled = checkDisabled(cell.iso);
                const isStart = mode === 'range' && effectiveRange.start === cell.iso;
                const isEnd = mode === 'range' && effectiveRange.end === cell.iso;
                const inRange =
                  mode === 'range' &&
                  Boolean(
                    effectiveRange.start &&
                      effectiveRange.end &&
                      cell.iso > effectiveRange.start &&
                      cell.iso < effectiveRange.end,
                  );
                const isSelected =
                  mode === 'single' ? currentSingle === cell.iso : isStart || isEnd;
                const status = dayStatuses?.[cell.iso];
                const dots = dayDots?.[cell.iso];

                return (
                  <div
                    key={cell.iso}
                    className="bw-calendar__cell"
                    data-in-range={inRange ? 'true' : undefined}
                    data-range-start={isStart ? 'true' : undefined}
                    data-range-end={isEnd ? 'true' : undefined}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      aria-pressed={isSelected}
                      aria-label={cell.iso}
                      className="bw-calendar__day"
                      data-outside={!cell.inMonth ? 'true' : undefined}
                      data-today={cell.isToday ? 'true' : undefined}
                      data-selected={isSelected ? 'true' : undefined}
                      data-status={status}
                      onMouseEnter={() => {
                        if (mode === 'range' && currentRange.start && !currentRange.end) {
                          setHoverIso(cell.iso);
                        }
                      }}
                      onClick={() => handleDayClick(cell.iso)}
                    >
                      <span>{cell.day}</span>
                      {dots && dots.length > 0 && (
                        <span className="bw-calendar__dots" aria-hidden="true">
                          {dots.slice(0, 4).map((dot, idx) => (
                            <span
                              key={idx}
                              className="bw-calendar__dot"
                              title={dot.label}
                              data-color={isSemanticCalendarColor(dot.color) ? dot.color : undefined}
                              style={
                                !isSemanticCalendarColor(dot.color)
                                  ? { backgroundColor: dot.color }
                                  : undefined
                              }
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {legend && legend.length > 0 && (
          <div className="bw-calendar__legend">
            {legend.map((item, idx) => (
              <span key={`${item.label}-${idx}`} className="bw-calendar__legend-item">
                <span
                  className="bw-calendar__legend-dot"
                  data-color={isSemanticCalendarColor(item.color) ? item.color : undefined}
                  style={
                    !isSemanticCalendarColor(item.color)
                      ? { backgroundColor: item.color }
                      : undefined
                  }
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {showTime && (
        <div className="bw-calendar__time">
          <div className="bw-calendar__time-title">{timeLabel}</div>
          <div className="bw-calendar__time-list">
            {timeSlots.map((slot) => (
              <button
                key={slot.value}
                type="button"
                disabled={slot.disabled}
                className="bw-calendar__time-slot"
                data-selected={currentTime === slot.value ? 'true' : undefined}
                onClick={() => handleTimeClick(slot.value, slot.disabled)}
              >
                {slot.value}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
