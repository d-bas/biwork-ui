import {
  useMemo,
  useState,
  type CSSProperties,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AGENDA_DND_MIME,
  canAcceptParticipant,
  formatAgendaPeriodLabel,
  formatDayShort,
  formatHourLabel,
  getAgendaClasses,
  getMonthGridDates,
  getWeekDates,
  layoutDayEvents,
  minutesToTime,
  moveEventTiming,
  navigateAgendaDate,
  parseAgendaDrag,
  serializeAgendaDrag,
  timeToMinutes,
  toIsoDate,
  type AgendaDragPayload,
  type AgendaEvent,
  type AgendaEventKind,
  type AgendaEventMovePayload,
  type AgendaParticipant,
  type AgendaParticipantMovePayload,
  type AgendaView,
} from '@biwork/core';
import { Avatar, AvatarGroup } from '../avatar/index.js';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { Chip } from '../chip/index.js';
import { CloseButton } from '../close-button/index.js';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '../dialog/index.js';
import { EmptyState } from '../empty-state/index.js';
import { InputField } from '../input-field/index.js';
import { SegmentedField } from '../segmented-field/index.js';

export interface AgendaProps {
  events: ReadonlyArray<AgendaEvent>;
  /** Optional pool of draggable participants (students, patients, team members). */
  participants?: ReadonlyArray<AgendaParticipant>;
  rosterTitle?: string;
  showRoster?: boolean;
  /** Initial or controlled anchor date (`YYYY-MM-DD`). */
  date?: string;
  defaultDate?: string;
  onDateChange?: (iso: string) => void;
  /** Initial or controlled view mode (`day | week | month | list`). */
  view?: AgendaView;
  defaultView?: AgendaView;
  onViewChange?: (view: AgendaView) => void;
  /** `0` = Sunday (Hebrew/US), `1` = Monday (EU). */
  weekStartsOn?: 0 | 1;
  locale?: string;
  startHour?: number;
  endHour?: number;
  hourHeight?: number;
  /** Highlighted current time line (`HH:MM`). */
  nowTime?: string;
  todayIso?: string;
  searchable?: boolean;
  showKindFilters?: boolean;
  /** Called when an event/lesson is dragged to a new date/time. */
  onEventMove?: (payload: AgendaEventMovePayload) => void;
  /** Called when an event is resized at its bottom edge. */
  onEventResize?: (eventId: string, endTime: string) => void;
  /** Called when a participant is dragged between events or from the roster. */
  onParticipantMove?: (payload: AgendaParticipantMovePayload) => void;
  /** Called when a participant is removed from an event in the detail dialog. */
  onParticipantRemove?: (eventId: string, participantId: string) => void;
  /** Called when a drop fails due to capacity limit (e.g. `maxParticipants: 1`). */
  onCapacityExceeded?: (event: AgendaEvent, participant: AgendaParticipant) => void;
  /** Called when the user clicks `+ New`. */
  onCreateEvent?: (date: string, startTime: string) => void;
  /** Called when an event is deleted from the detail dialog or list row. */
  onDeleteEvent?: (eventId: string) => void;
  className?: string;
}

const VIEW_OPTIONS: ReadonlyArray<{ value: AgendaView; label: string }> = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'list', label: 'Agenda' },
];

const KIND_FILTERS: ReadonlyArray<{ value: 'all' | AgendaEventKind; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'task', label: 'Tasks' },
  { value: 'lesson', label: 'Lessons' },
  { value: 'appointment', label: 'Appointments' },
  { value: 'meeting', label: 'Meetings' },
];

export function Agenda({
  events,
  participants = [],
  rosterTitle = 'Participants',
  showRoster = false,
  date,
  defaultDate,
  onDateChange,
  view,
  defaultView = 'week',
  onViewChange,
  weekStartsOn = 1,
  locale = 'en-US',
  startHour = 8,
  endHour = 19,
  hourHeight = 64,
  nowTime = '10:15',
  todayIso,
  searchable = true,
  showKindFilters = true,
  onEventMove,
  onEventResize,
  onParticipantMove,
  onParticipantRemove,
  onCapacityExceeded,
  onCreateEvent,
  onDeleteEvent,
  className,
}: AgendaProps) {
  const effectiveToday = todayIso ?? toIsoDate(new Date());
  const [internalDate, setInternalDate] = useState(defaultDate ?? effectiveToday);
  const [internalView, setInternalView] = useState<AgendaView>(defaultView);
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | AgendaEventKind>('all');
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Drag & drop visual states
  const [activeDrag, setActiveDrag] = useState<AgendaDragPayload | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [dragOverEventId, setDragOverEventId] = useState<string | null>(null);

  const currentDate = date ?? internalDate;
  const currentView = view ?? internalView;

  const setDate = (next: string) => {
    if (date === undefined) setInternalDate(next);
    onDateChange?.(next);
  };

  const setView = (next: AgendaView) => {
    if (view === undefined) setInternalView(next);
    onViewChange?.(next);
  };

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((cur) => (cur === msg ? null : cur)), 2800);
  };

  const filteredEvents = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (kindFilter !== 'all' && ev.kind !== kindFilter) return false;
      if (needle) {
        const hitTitle = ev.title.toLowerCase().includes(needle);
        const hitInstructor = ev.instructor?.toLowerCase().includes(needle);
        const hitParticipant = (ev.participants ?? []).some((p) =>
          p.name.toLowerCase().includes(needle),
        );
        if (!hitTitle && !hitInstructor && !hitParticipant) return false;
      }
      return true;
    });
  }, [events, search, kindFilter]);

  const hours = useMemo(
    () => Array.from({ length: Math.max(1, endHour - startHour) }, (_, i) => startHour + i),
    [startHour, endHour],
  );

  const weekDates = useMemo(() => getWeekDates(currentDate, weekStartsOn), [currentDate, weekStartsOn]);
  const gridDates = currentView === 'day' ? [currentDate] : weekDates;
  const monthCells = useMemo(
    () => getMonthGridDates(currentDate, weekStartsOn),
    [currentDate, weekStartsOn],
  );

  const activeEvent = useMemo(
    () => (activeEventId ? events.find((e) => e.id === activeEventId) ?? null : null),
    [activeEventId, events],
  );

  const findParticipant = (id: string): AgendaParticipant | undefined => {
    const fromPool = participants.find((p) => p.id === id);
    if (fromPool) return fromPool;
    for (const ev of events) {
      const hit = ev.participants?.find((p) => p.id === id);
      if (hit) return hit;
    }
    return undefined;
  };

  // Drag starters
  const startEventDrag = (e: DragEvent, eventId: string) => {
    e.stopPropagation();
    const payload: AgendaDragPayload = { type: 'event', eventId };
    e.dataTransfer.setData(AGENDA_DND_MIME, serializeAgendaDrag(payload));
    e.dataTransfer.setData('text/plain', eventId);
    e.dataTransfer.effectAllowed = 'move';
    setActiveDrag(payload);
  };

  const startParticipantDrag = (
    e: DragEvent,
    participantId: string,
    fromEventId: string | null,
  ) => {
    e.stopPropagation();
    const payload: AgendaDragPayload = { type: 'participant', participantId, fromEventId };
    e.dataTransfer.setData(AGENDA_DND_MIME, serializeAgendaDrag(payload));
    e.dataTransfer.setData('text/plain', participantId);
    e.dataTransfer.effectAllowed = 'move';
    setActiveDrag(payload);
  };

  const endDrag = () => {
    setActiveDrag(null);
    setDragOverSlot(null);
    setDragOverEventId(null);
  };

  const readDragPayload = (e: DragEvent): AgendaDragPayload | null => {
    return parseAgendaDrag(e.dataTransfer.getData(AGENDA_DND_MIME)) ?? activeDrag;
  };

  const handleDropOnSlot = (e: DragEvent, targetDate: string, targetHour: number) => {
    e.preventDefault();
    setDragOverSlot(null);
    const payload = readDragPayload(e);
    if (!payload || payload.type !== 'event') return;
    const ev = events.find((item) => item.id === payload.eventId);
    if (!ev) return;
    const moved = moveEventTiming(ev, targetDate, targetHour * 60, startHour, endHour);
    onEventMove?.({ eventId: ev.id, ...moved });
    endDrag();
  };

  const handleDropOnDate = (e: DragEvent, targetDate: string) => {
    e.preventDefault();
    setDragOverSlot(null);
    const payload = readDragPayload(e);
    if (!payload || payload.type !== 'event') return;
    const ev = events.find((item) => item.id === payload.eventId);
    if (!ev) return;
    onEventMove?.({
      eventId: ev.id,
      date: targetDate,
      startTime: ev.startTime,
      endTime: ev.endTime,
    });
    endDrag();
  };

  const handleDropParticipantOnEvent = (e: DragEvent, targetEvent: AgendaEvent) => {
    const payload = readDragPayload(e);
    if (!payload || payload.type !== 'participant') return;
    e.preventDefault();
    e.stopPropagation();
    setDragOverEventId(null);

    if (payload.fromEventId === targetEvent.id) {
      endDrag();
      return;
    }

    const person = findParticipant(payload.participantId);
    if (!person) return;

    if (!canAcceptParticipant(targetEvent, person.id)) {
      showNotice(
        (targetEvent.participants ?? []).some((p) => p.id === person.id)
          ? `${person.name} is already assigned to "${targetEvent.title}"`
          : `"${targetEvent.title}" is full (${targetEvent.maxParticipants}/${targetEvent.maxParticipants})`,
      );
      onCapacityExceeded?.(targetEvent, person);
      endDrag();
      return;
    }

    onParticipantMove?.({
      participant: person,
      fromEventId: payload.fromEventId,
      toEventId: targetEvent.id,
    });
    endDrag();
  };

  const startResize = (e: ReactPointerEvent<HTMLDivElement>, ev: AgendaEvent) => {
    if (!onEventResize) return;
    e.preventDefault();
    e.stopPropagation();
    const startY = e.clientY;
    const baseEnd = timeToMinutes(ev.endTime);
    const baseStart = timeToMinutes(ev.startTime);

    const onMove = (me: PointerEvent) => {
      const deltaMinutes = Math.round(((me.clientY - startY) / hourHeight) * 60 / 15) * 15;
      const nextEnd = Math.max(baseStart + 30, Math.min(endHour * 60, baseEnd + deltaMinutes));
      onEventResize(ev.id, minutesToTime(nextEnd));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const getParticipantDropState = (ev: AgendaEvent): 'valid' | 'full' | undefined => {
    if (dragOverEventId !== ev.id || activeDrag?.type !== 'participant') return undefined;
    if (activeDrag.fromEventId === ev.id) return undefined;
    return canAcceptParticipant(ev, activeDrag.participantId) ? 'valid' : 'full';
  };

  const nowMinutes = timeToMinutes(nowTime);
  const showNowLine = nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60;
  const nowTopPx = ((nowMinutes - startHour * 60) / 60) * hourHeight;

  const listDayEvents = useMemo(
    () =>
      filteredEvents
        .filter((ev) => ev.date === currentDate)
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    [filteredEvents, currentDate],
  );

  const availableToAdd = activeEvent
    ? participants.filter(
        (p) => !(activeEvent.participants ?? []).some((ep) => ep.id === p.id),
      )
    : [];

  return (
    <div className={getAgendaClasses(className)}>
      {/* Toolbar */}
      <div className="bw-agenda__toolbar">
        <div className="bw-agenda__toolbar-group">
          <h2 className="bw-agenda__period">
            {formatAgendaPeriodLabel(currentDate, currentView, locale)}
          </h2>
          <Button variant="secondary" size="sm" onClick={() => setDate(effectiveToday)}>
            Today
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Previous"
            onClick={() => setDate(navigateAgendaDate(currentDate, currentView, -1))}
          >
            ‹
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Next"
            onClick={() => setDate(navigateAgendaDate(currentDate, currentView, 1))}
          >
            ›
          </Button>
        </div>

        <div className="bw-agenda__toolbar-group">
          {searchable && (
            <div className="bw-agenda__search">
              <InputField
                size="sm"
                placeholder="Search events or people..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
          <SegmentedField
            size="sm"
            options={VIEW_OPTIONS}
            value={currentView}
            onValueChange={(v) => setView(v as AgendaView)}
          />
          {onCreateEvent && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onCreateEvent(currentDate, `${String(startHour + 1).padStart(2, '0')}:00`)}
            >
              + New
            </Button>
          )}
        </div>
      </div>

      {/* Category filters & notice */}
      {showKindFilters && (
        <div className="bw-agenda__filters">
          {KIND_FILTERS.map((f) => (
            <Chip
              key={f.value}
              size="sm"
              clickable
              selected={kindFilter === f.value}
              color={kindFilter === f.value ? 'primary' : 'neutral'}
              variant={kindFilter === f.value ? 'soft' : 'outline'}
              onClick={() => setKindFilter(f.value)}
            >
              {f.label}
            </Chip>
          ))}
          {notice && (
            <Badge color="warning" variant="soft" size="sm">
              {notice}
            </Badge>
          )}
        </div>
      )}

      {/* Main Layout */}
      <div className="bw-agenda__layout" data-has-roster={showRoster ? 'true' : undefined}>
        <div className="bw-agenda__surface">
          {/* ===== Day / Week Time Grid ===== */}
          {(currentView === 'day' || currentView === 'week') && (
            <div className="bw-agenda__grid-scroll">
              <div
                className="bw-agenda__time-grid"
                data-single-day={currentView === 'day' ? 'true' : undefined}
                style={{ '--bw-ag-days': gridDates.length } as CSSProperties}
              >
                <div className="bw-agenda__grid-corner" />
                {gridDates.map((iso) => {
                  const info = formatDayShort(iso, locale);
                  return (
                    <div
                      key={iso}
                      className="bw-agenda__day-head"
                      data-today={iso === effectiveToday ? 'true' : undefined}
                      onClick={() => {
                        setDate(iso);
                        setView('day');
                      }}
                    >
                      <span>{info.weekday}</span>
                      <span>{info.day}</span>
                    </div>
                  );
                })}

                {/* Hour Axis */}
                <div className="bw-agenda__time-axis">
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="bw-agenda__hour-label"
                      style={{ height: `${hourHeight}px` }}
                    >
                      {formatHourLabel(h)}
                    </div>
                  ))}
                </div>

                {/* Day Columns */}
                {gridDates.map((iso) => {
                  const dayEvents = filteredEvents.filter((ev) => ev.date === iso);
                  const positioned = layoutDayEvents(dayEvents, startHour, endHour, hourHeight);

                  return (
                    <div key={iso} className="bw-agenda__day-col">
                      {hours.map((h) => {
                        const slotKey = `${iso}|${h}`;
                        return (
                          <div
                            key={h}
                            className="bw-agenda__slot-cell"
                            data-drag-over={
                              dragOverSlot === slotKey && activeDrag?.type === 'event'
                                ? 'true'
                                : undefined
                            }
                            style={{ height: `${hourHeight}px` }}
                            onDragOver={(e) => {
                              if (activeDrag?.type === 'event') {
                                e.preventDefault();
                                setDragOverSlot(slotKey);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverSlot === slotKey) setDragOverSlot(null);
                            }}
                            onDrop={(e) => handleDropOnSlot(e, iso, h)}
                            onDoubleClick={() =>
                              onCreateEvent?.(iso, `${String(h).padStart(2, '0')}:00`)
                            }
                          />
                        );
                      })}

                      {showNowLine && iso === effectiveToday && (
                        <div className="bw-agenda__now-line" style={{ top: `${nowTopPx}px` }} />
                      )}

                      {positioned.map(({ event: ev, topPx, heightPx, column, columns }) => {
                        const widthPct = 100 / columns;
                        const startPct = column * widthPct;
                        const list = ev.participants ?? [];
                        const isFull =
                          ev.maxParticipants !== undefined && list.length >= ev.maxParticipants;

                        return (
                          <div
                            key={ev.id}
                            draggable
                            className="bw-agenda-event bw-agenda-event--grid"
                            data-tone={ev.tone ?? 'primary'}
                            data-drop-participant={getParticipantDropState(ev)}
                            style={{
                              top: `${topPx + 1}px`,
                              height: `${Math.max(30, heightPx - 2)}px`,
                              insetInlineStart: `calc(${startPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                            }}
                            onDragStart={(e) => startEventDrag(e, ev.id)}
                            onDragEnd={endDrag}
                            onDragOver={(e) => {
                              if (activeDrag?.type === 'participant') {
                                e.preventDefault();
                                e.stopPropagation();
                                setDragOverEventId(ev.id);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverEventId === ev.id) setDragOverEventId(null);
                            }}
                            onDrop={(e) => handleDropParticipantOnEvent(e, ev)}
                            onClick={() => setActiveEventId(ev.id)}
                          >
                            <div className="bw-agenda-event__strip">
                              <span>
                                {ev.startTime}–{ev.endTime}
                              </span>
                              {ev.maxParticipants !== undefined && (
                                <span style={isFull ? { color: 'var(--bw-color-danger)' } : undefined}>
                                  {list.length}/{ev.maxParticipants}
                                </span>
                              )}
                            </div>

                            <div className="bw-agenda-event__body">
                              <span className="bw-agenda-event__title">{ev.title}</span>

                              {list.length > 0 && heightPx >= 52 && (
                                <div className="bw-agenda-event__participants">
                                  {list.slice(0, 3).map((p) => (
                                    <span
                                      key={p.id}
                                      draggable
                                      className="bw-agenda-event__chip"
                                      title={`Drag ${p.name} to another lesson`}
                                      onDragStart={(e) => startParticipantDrag(e, p.id, ev.id)}
                                      onDragEnd={endDrag}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {p.name.split(' ')[0]}
                                    </span>
                                  ))}
                                  {list.length > 3 && (
                                    <span className="bw-agenda-event__chip">+{list.length - 3}</span>
                                  )}
                                </div>
                              )}
                            </div>

                            {onEventResize && (
                              <div
                                className="bw-agenda-event__resize"
                                onPointerDown={(e) => startResize(e, ev)}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== Agenda / List View (Screenshot 2) ===== */}
          {currentView === 'list' && (
            <div className="bw-agenda__list-wrap">
              <div className="bw-agenda__day-strip">
                {weekDates.map((iso) => {
                  const info = formatDayShort(iso, locale);
                  const count = filteredEvents.filter((ev) => ev.date === iso).length;
                  return (
                    <button
                      key={iso}
                      type="button"
                      className="bw-agenda__day-pill"
                      data-active={iso === currentDate ? 'true' : undefined}
                      data-drag-over={
                        dragOverSlot === iso && activeDrag?.type === 'event' ? 'true' : undefined
                      }
                      onClick={() => setDate(iso)}
                      onDragOver={(e) => {
                        if (activeDrag?.type === 'event') {
                          e.preventDefault();
                          setDragOverSlot(iso);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverSlot === iso) setDragOverSlot(null);
                      }}
                      onDrop={(e) => handleDropOnDate(e, iso)}
                    >
                      <span className="bw-agenda__day-pill-name">{info.weekday}</span>
                      <span className="bw-agenda__day-pill-num">{info.day}</span>
                      <span className="bw-agenda__day-pill-count">
                        {count > 0 ? `${count} items` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {listDayEvents.length === 0 ? (
                <EmptyState
                  size="sm"
                  title="No items scheduled"
                  description="Pick another day, drag a lesson onto a day pill, or create a new event."
                />
              ) : (
                <div className="bw-agenda__list-rows">
                  {listDayEvents.map((ev) => {
                    const list = ev.participants ?? [];
                    const isFull =
                      ev.maxParticipants !== undefined && list.length >= ev.maxParticipants;

                    return (
                      <div key={ev.id} className="bw-agenda__list-row">
                        <span className="bw-agenda__list-time">{ev.startTime}</span>

                        <div
                          draggable
                          className="bw-agenda-event bw-agenda-event--list"
                          data-tone={ev.tone ?? 'primary'}
                          data-drop-participant={getParticipantDropState(ev)}
                          onDragStart={(e) => startEventDrag(e, ev.id)}
                          onDragEnd={endDrag}
                          onDragOver={(e) => {
                            if (activeDrag?.type === 'participant') {
                              e.preventDefault();
                              setDragOverEventId(ev.id);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverEventId === ev.id) setDragOverEventId(null);
                          }}
                          onDrop={(e) => handleDropParticipantOnEvent(e, ev)}
                          onClick={() => setActiveEventId(ev.id)}
                        >
                          <div className="bw-agenda-event__list-info">
                            <span className="bw-agenda-event__title" style={{ fontSize: '0.875rem' }}>
                              {ev.title}
                            </span>
                            <div className="bw-agenda-event__list-meta">
                              <span>
                                {ev.startTime}–{ev.endTime}
                              </span>
                              {ev.instructor && <span>· {ev.instructor}</span>}
                              {ev.location && <span>· {ev.location}</span>}
                              {list.length > 0 && (
                                <div className="bw-agenda-event__participants" style={{ marginTop: 0 }}>
                                  {list.map((p) => (
                                    <span
                                      key={p.id}
                                      draggable
                                      className="bw-agenda-event__chip"
                                      onDragStart={(e) => startParticipantDrag(e, p.id, ev.id)}
                                      onDragEnd={endDrag}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {p.name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="bw-agenda-event__list-actions">
                            {list.length > 0 && (
                              <AvatarGroup size="xs">
                                {list.slice(0, 3).map((p) => (
                                  <Avatar key={p.id} name={p.name} src={p.avatarUrl} size="xs" />
                                ))}
                              </AvatarGroup>
                            )}
                            {ev.maxParticipants !== undefined && (
                              <span className="bw-agenda__capacity" data-full={isFull ? 'true' : undefined}>
                                {list.length}/{ev.maxParticipants}
                              </span>
                            )}
                            {onDeleteEvent && (
                              <CloseButton
                                size="sm"
                                tone="inherit"
                                label={`Delete ${ev.title}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteEvent(ev.id);
                                }}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===== Month View ===== */}
          {currentView === 'month' && (
            <div className="bw-agenda__month-grid">
              {weekDates.map((iso) => (
                <div key={iso} className="bw-agenda__month-head">
                  {formatDayShort(iso, locale).weekday}
                </div>
              ))}
              {monthCells.map((cell) => {
                const dayEvents = filteredEvents.filter((ev) => ev.date === cell.iso);
                const dayNum = Number(cell.iso.split('-')[2]);
                return (
                  <div
                    key={cell.iso}
                    className="bw-agenda__month-cell"
                    data-outside={!cell.inMonth ? 'true' : undefined}
                    data-drag-over={
                      dragOverSlot === cell.iso && activeDrag?.type === 'event' ? 'true' : undefined
                    }
                    onDragOver={(e) => {
                      if (activeDrag?.type === 'event') {
                        e.preventDefault();
                        setDragOverSlot(cell.iso);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverSlot === cell.iso) setDragOverSlot(null);
                    }}
                    onDrop={(e) => handleDropOnDate(e, cell.iso)}
                  >
                    <span
                      className="bw-agenda__month-num"
                      data-today={cell.iso === effectiveToday ? 'true' : undefined}
                      onClick={() => {
                        setDate(cell.iso);
                        setView('day');
                      }}
                    >
                      {dayNum}
                    </span>

                    {dayEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        draggable
                        className="bw-agenda-event bw-agenda-event--pill"
                        data-tone={ev.tone ?? 'primary'}
                        onDragStart={(e) => startEventDrag(e, ev.id)}
                        onDragEnd={endDrag}
                        onClick={() => setActiveEventId(ev.id)}
                      >
                        <span style={{ opacity: 0.7 }}>{ev.startTime}</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.title}</span>
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <span style={{ fontSize: '0.625rem', color: 'var(--bw-color-foreground-muted)' }}>
                        +{dayEvents.length - 3} more
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Optional Draggable Participants Roster */}
        {showRoster && (
          <aside className="bw-agenda__roster" aria-label={rosterTitle}>
            <h3 className="bw-agenda__roster-title">
              {rosterTitle} ({participants.length})
            </h3>
            <p className="bw-agenda__roster-hint">Drag a person onto any event card to assign.</p>
            <div className="bw-agenda__roster-list">
              {participants.map((person) => (
                <div
                  key={person.id}
                  draggable
                  className="bw-agenda__roster-card"
                  onDragStart={(e) => startParticipantDrag(e, person.id, null)}
                  onDragEnd={endDrag}
                >
                  <Avatar name={person.name} src={person.avatarUrl} size="sm" color={person.tone ?? 'primary'} />
                  <div className="bw-agenda__roster-info">
                    <span className="bw-agenda__roster-name">{person.name}</span>
                    {person.role && <span className="bw-agenda__roster-role">{person.role}</span>}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Event Detail & Participant Management Dialog */}
      <Dialog
        open={Boolean(activeEvent)}
        onOpenChange={(open) => {
          if (!open) setActiveEventId(null);
        }}
        size="sm"
      >
        {activeEvent && (
          <>
            <DialogHeader
              title={activeEvent.title}
              subtitle={`${activeEvent.date} · ${activeEvent.startTime}–${activeEvent.endTime}`}
            />
            <DialogBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {activeEvent.description && (
                  <p style={{ margin: 0, fontSize: '0.875rem' }}>{activeEvent.description}</p>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                  {activeEvent.kind && <Badge size="sm">{activeEvent.kind}</Badge>}
                  {activeEvent.location && (
                    <Badge size="sm" color="neutral">
                      {activeEvent.location}
                    </Badge>
                  )}
                  {activeEvent.maxParticipants !== undefined && (
                    <Badge
                      size="sm"
                      color={
                        (activeEvent.participants?.length ?? 0) >= activeEvent.maxParticipants
                          ? 'error'
                          : 'success'
                      }
                    >
                      {activeEvent.participants?.length ?? 0} / {activeEvent.maxParticipants} seats
                    </Badge>
                  )}
                </div>

                <div>
                  <strong style={{ fontSize: '0.8125rem' }}>Participants</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.375rem' }}>
                    {(activeEvent.participants ?? []).length === 0 ? (
                      <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>
                        No participants assigned
                      </span>
                    ) : (
                      (activeEvent.participants ?? []).map((p) => (
                        <Chip
                          key={p.id}
                          size="sm"
                          color="primary"
                          variant="soft"
                          onRemove={
                            onParticipantRemove
                              ? () => onParticipantRemove(activeEvent.id, p.id)
                              : undefined
                          }
                        >
                          {p.name}
                        </Chip>
                      ))
                    )}
                  </div>
                </div>

                {onParticipantMove &&
                  availableToAdd.length > 0 &&
                  (activeEvent.maxParticipants === undefined ||
                    (activeEvent.participants?.length ?? 0) < activeEvent.maxParticipants) && (
                    <div>
                      <strong style={{ fontSize: '0.8125rem' }}>Quick add</strong>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.375rem' }}>
                        {availableToAdd.slice(0, 6).map((p) => (
                          <Chip
                            key={p.id}
                            size="sm"
                            clickable
                            variant="outline"
                            onClick={() =>
                              onParticipantMove({
                                participant: p,
                                fromEventId: null,
                                toEventId: activeEvent.id,
                              })
                            }
                          >
                            + {p.name}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </DialogBody>
            <DialogFooter>
              {onDeleteEvent && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    onDeleteEvent(activeEvent.id);
                    setActiveEventId(null);
                  }}
                >
                  Delete
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => setActiveEventId(null)}>
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </div>
  );
}
