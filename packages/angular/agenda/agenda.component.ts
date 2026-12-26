import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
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
import { BwAvatarComponent, BwAvatarGroupComponent } from '@biwork/angular/avatar';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwChipComponent } from '@biwork/angular/chip';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import {
  BwDialogBodyComponent,
  BwDialogComponent,
  BwDialogFooterComponent,
  BwDialogHeaderComponent,
} from '@biwork/angular/dialog';
import { BwEmptyStateComponent } from '@biwork/angular/empty-state';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwSegmentedFieldComponent } from '@biwork/angular/segmented-field';

@Component({
  selector: 'bw-agenda',
  standalone: true,
  imports: [
    BwAvatarComponent,
    BwAvatarGroupComponent,
    BwBadgeComponent,
    BwButtonComponent,
    BwChipComponent,
    BwCloseButtonComponent,
    BwDialogComponent,
    BwDialogHeaderComponent,
    BwDialogBodyComponent,
    BwDialogFooterComponent,
    BwEmptyStateComponent,
    BwInputFieldComponent,
    BwSegmentedFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()">
      <!-- Toolbar -->
      <div class="bw-agenda__toolbar">
        <div class="bw-agenda__toolbar-group">
          <h2 class="bw-agenda__period">{{ periodLabel() }}</h2>
          <bw-button variant="secondary" size="sm" (clicked)="date.set(effectiveToday())">
            Today
          </bw-button>
          <bw-button variant="ghost" size="sm" ariaLabel="Previous" (clicked)="navigate(-1)">
            ‹
          </bw-button>
          <bw-button variant="ghost" size="sm" ariaLabel="Next" (clicked)="navigate(1)">
            ›
          </bw-button>
        </div>

        <div class="bw-agenda__toolbar-group">
          @if (searchable()) {
            <div class="bw-agenda__search">
              <bw-input-field
                size="sm"
                placeholder="Search events or people..."
                [value]="search()"
                (valueChange)="search.set($event)"
              />
            </div>
          }
          <bw-segmented-field
            size="sm"
            [options]="viewOptions"
            [value]="view()"
            (valueChange)="onViewChange($event)"
          />
          @if (allowCreate()) {
            <bw-button variant="primary" size="sm" (clicked)="emitCreate(date(), defaultCreateTime())">
              + New
            </bw-button>
          }
        </div>
      </div>

      <!-- Category filters & inline notice -->
      @if (showKindFilters()) {
        <div class="bw-agenda__filters">
          @for (f of kindFilters; track f.value) {
            <bw-chip
              size="sm"
              [clickable]="true"
              [selected]="kindFilter() === f.value"
              [color]="kindFilter() === f.value ? 'primary' : 'neutral'"
              [variant]="kindFilter() === f.value ? 'soft' : 'outline'"
              (chipClick)="kindFilter.set(f.value)"
            >
              {{ f.label }}
            </bw-chip>
          }
          @if (notice()) {
            <bw-badge color="warning" variant="soft" size="sm">{{ notice() }}</bw-badge>
          }
        </div>
      }

      <!-- Main Layout -->
      <div class="bw-agenda__layout" [attr.data-has-roster]="showRoster() ? 'true' : null">
        <div class="bw-agenda__surface">
          <!-- Day / Week Time Grid -->
          @if (view() === 'day' || view() === 'week') {
            <div class="bw-agenda__grid-scroll">
              <div
                class="bw-agenda__time-grid"
                [attr.data-single-day]="view() === 'day' ? 'true' : null"
                [style.--bw-ag-days]="gridDates().length"
              >
                <div class="bw-agenda__grid-corner"></div>
                @for (d of gridDayHeaders(); track d.iso) {
                  <div
                    class="bw-agenda__day-head"
                    [attr.data-today]="d.iso === effectiveToday() ? 'true' : null"
                    (click)="openDay(d.iso)"
                  >
                    <span>{{ d.weekday }}</span>
                    <span>{{ d.day }}</span>
                  </div>
                }

                <div class="bw-agenda__time-axis">
                  @for (h of hours(); track h) {
                    <div class="bw-agenda__hour-label" [style.height.px]="hourHeight()">
                      {{ formatHour(h) }}
                    </div>
                  }
                </div>

                @for (col of gridColumns(); track col.iso) {
                  <div class="bw-agenda__day-col">
                    @for (h of hours(); track h) {
                      <div
                        class="bw-agenda__slot-cell"
                        [attr.data-drag-over]="isSlotDragOver(col.iso + '|' + h) ? 'true' : null"
                        [style.height.px]="hourHeight()"
                        (dragover)="onSlotDragOver($event, col.iso + '|' + h)"
                        (dragleave)="onSlotDragLeave(col.iso + '|' + h)"
                        (drop)="onDropOnSlot($event, col.iso, h)"
                        (dblclick)="emitCreate(col.iso, formatHour(h))"
                      ></div>
                    }

                    @if (showNowLine() && col.iso === effectiveToday()) {
                      <div class="bw-agenda__now-line" [style.top.px]="nowTopPx()"></div>
                    }

                    @for (item of col.events; track item.event.id) {
                      <div
                        draggable="true"
                        class="bw-agenda-event bw-agenda-event--grid"
                        [attr.data-tone]="item.event.tone ?? 'primary'"
                        [attr.data-drop-participant]="getParticipantDropState(item.event)"
                        [style.top.px]="item.topPx + 1"
                        [style.height.px]="getGridEventHeight(item.heightPx)"
                        [style.inset-inline-start]="getGridEventStart(item.column, item.columns)"
                        [style.width]="getGridEventWidth(item.columns)"
                        (dragstart)="startEventDrag($event, item.event.id)"
                        (dragend)="endDrag()"
                        (dragover)="onParticipantDragOver($event, item.event.id)"
                        (dragleave)="onParticipantDragLeave(item.event.id)"
                        (drop)="onDropParticipant($event, item.event)"
                        (click)="activeEventId.set(item.event.id)"
                      >
                        <div class="bw-agenda-event__strip">
                          <span>{{ item.event.startTime }}–{{ item.event.endTime }}</span>
                          @if (item.event.maxParticipants !== undefined) {
                            <span [style.color]="isFull(item.event) ? 'var(--bw-color-danger)' : null">
                              {{ (item.event.participants ?? []).length }}/{{ item.event.maxParticipants }}
                            </span>
                          }
                        </div>

                        <div class="bw-agenda-event__body">
                          <span class="bw-agenda-event__title">{{ item.event.title }}</span>
                          @if ((item.event.participants ?? []).length > 0 && item.heightPx >= 52) {
                            <div class="bw-agenda-event__participants">
                              @for (p of (item.event.participants ?? []).slice(0, 3); track p.id) {
                                <span
                                  draggable="true"
                                  class="bw-agenda-event__chip"
                                  (dragstart)="startParticipantDrag($event, p.id, item.event.id)"
                                  (dragend)="endDrag()"
                                  (click)="$event.stopPropagation()"
                                >
                                  {{ firstName(p.name) }}
                                </span>
                              }
                              @if ((item.event.participants ?? []).length > 3) {
                                <span class="bw-agenda-event__chip">
                                  +{{ (item.event.participants ?? []).length - 3 }}
                                </span>
                              }
                            </div>
                          }
                        </div>

                        <div
                          class="bw-agenda-event__resize"
                          (pointerdown)="startResize($event, item.event)"
                        ></div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }

          <!-- Agenda / List View -->
          @if (view() === 'list') {
            <div class="bw-agenda__list-wrap">
              <div class="bw-agenda__day-strip">
                @for (pill of weekDayPills(); track pill.iso) {
                  <button
                    type="button"
                    class="bw-agenda__day-pill"
                    [attr.data-active]="pill.iso === date() ? 'true' : null"
                    [attr.data-drag-over]="isSlotDragOver(pill.iso) ? 'true' : null"
                    (click)="date.set(pill.iso)"
                    (dragover)="onSlotDragOver($event, pill.iso)"
                    (dragleave)="onSlotDragLeave(pill.iso)"
                    (drop)="onDropOnDate($event, pill.iso)"
                  >
                    <span class="bw-agenda__day-pill-name">{{ pill.weekday }}</span>
                    <span class="bw-agenda__day-pill-num">{{ pill.day }}</span>
                    <span class="bw-agenda__day-pill-count">
                      {{ pill.count > 0 ? pill.count + ' items' : '—' }}
                    </span>
                  </button>
                }
              </div>

              @if (listDayEvents().length === 0) {
                <bw-empty-state
                  size="sm"
                  title="No items scheduled"
                  description="Pick another day, drag a lesson onto a day pill, or create a new event."
                />
              } @else {
                <div class="bw-agenda__list-rows">
                  @for (ev of listDayEvents(); track ev.id) {
                    <div class="bw-agenda__list-row">
                      <span class="bw-agenda__list-time">{{ ev.startTime }}</span>

                      <div
                        draggable="true"
                        class="bw-agenda-event bw-agenda-event--list"
                        [attr.data-tone]="ev.tone ?? 'primary'"
                        [attr.data-drop-participant]="getParticipantDropState(ev)"
                        (dragstart)="startEventDrag($event, ev.id)"
                        (dragend)="endDrag()"
                        (dragover)="onParticipantDragOver($event, ev.id)"
                        (dragleave)="onParticipantDragLeave(ev.id)"
                        (drop)="onDropParticipant($event, ev)"
                        (click)="activeEventId.set(ev.id)"
                      >
                        <div class="bw-agenda-event__list-info">
                          <span class="bw-agenda-event__title" style="font-size: 0.875rem;">
                            {{ ev.title }}
                          </span>
                          <div class="bw-agenda-event__list-meta">
                            <span>{{ ev.startTime }}–{{ ev.endTime }}</span>
                            @if (ev.instructor) {
                              <span>· {{ ev.instructor }}</span>
                            }
                            @if (ev.location) {
                              <span>· {{ ev.location }}</span>
                            }
                            @if ((ev.participants ?? []).length > 0) {
                              <div class="bw-agenda-event__participants" style="margin-top: 0;">
                                @for (p of (ev.participants ?? []); track p.id) {
                                  <span
                                    draggable="true"
                                    class="bw-agenda-event__chip"
                                    (dragstart)="startParticipantDrag($event, p.id, ev.id)"
                                    (dragend)="endDrag()"
                                    (click)="$event.stopPropagation()"
                                  >
                                    {{ p.name }}
                                  </span>
                                }
                              </div>
                            }
                          </div>
                        </div>

                        <div class="bw-agenda-event__list-actions">
                          @if ((ev.participants ?? []).length > 0) {
                            <bw-avatar-group size="xs">
                              @for (p of (ev.participants ?? []).slice(0, 3); track p.id) {
                                <bw-avatar [name]="p.name" [src]="p.avatarUrl" size="xs" />
                              }
                            </bw-avatar-group>
                          }
                          @if (ev.maxParticipants !== undefined) {
                            <span class="bw-agenda__capacity" [attr.data-full]="isFull(ev) ? 'true' : null">
                              {{ (ev.participants ?? []).length }}/{{ ev.maxParticipants }}
                            </span>
                          }
                          @if (allowDelete()) {
                            <bw-close-button
                              size="sm"
                              tone="inherit"
                              [label]="'Delete ' + ev.title"
                              (clicked)="deleteFromRow($event, ev.id)"
                            />
                          }
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- Month Grid -->
          @if (view() === 'month') {
            <div class="bw-agenda__month-grid">
              @for (d of weekDayHeaders(); track d.iso) {
                <div class="bw-agenda__month-head">{{ d.weekday }}</div>
              }
              @for (cell of monthCells(); track cell.iso) {
                <div
                  class="bw-agenda__month-cell"
                  [attr.data-outside]="!cell.inMonth ? 'true' : null"
                  [attr.data-drag-over]="isSlotDragOver(cell.iso) ? 'true' : null"
                  (dragover)="onSlotDragOver($event, cell.iso)"
                  (dragleave)="onSlotDragLeave(cell.iso)"
                  (drop)="onDropOnDate($event, cell.iso)"
                >
                  <span
                    class="bw-agenda__month-num"
                    [attr.data-today]="cell.iso === effectiveToday() ? 'true' : null"
                    (click)="openDay(cell.iso)"
                  >
                    {{ cell.dayNum }}
                  </span>

                  @for (ev of cell.events.slice(0, 3); track ev.id) {
                    <div
                      draggable="true"
                      class="bw-agenda-event bw-agenda-event--pill"
                      [attr.data-tone]="ev.tone ?? 'primary'"
                      (dragstart)="startEventDrag($event, ev.id)"
                      (dragend)="endDrag()"
                      (click)="activeEventId.set(ev.id)"
                    >
                      <span style="opacity: 0.7;">{{ ev.startTime }}</span>
                      <span style="overflow: hidden; text-overflow: ellipsis;">{{ ev.title }}</span>
                    </div>
                  }
                  @if (cell.events.length > 3) {
                    <span style="font-size: 0.625rem; color: var(--bw-color-foreground-muted);">
                      +{{ cell.events.length - 3 }} more
                    </span>
                  }
                </div>
              }
            </div>
          }
        </div>

        <!-- Optional Draggable Roster Sidebar -->
        @if (showRoster()) {
          <aside class="bw-agenda__roster" [attr.aria-label]="rosterTitle()">
            <h3 class="bw-agenda__roster-title">{{ rosterTitle() }} ({{ participants().length }})</h3>
            <p class="bw-agenda__roster-hint">Drag a person onto any event card to assign.</p>
            <div class="bw-agenda__roster-list">
              @for (person of participants(); track person.id) {
                <div
                  draggable="true"
                  class="bw-agenda__roster-card"
                  (dragstart)="startParticipantDrag($event, person.id, null)"
                  (dragend)="endDrag()"
                >
                  <bw-avatar
                    [name]="person.name"
                    [src]="person.avatarUrl"
                    size="sm"
                    [color]="person.tone ?? 'primary'"
                  />
                  <div class="bw-agenda__roster-info">
                    <span class="bw-agenda__roster-name">{{ person.name }}</span>
                    @if (person.role) {
                      <span class="bw-agenda__roster-role">{{ person.role }}</span>
                    }
                  </div>
                </div>
              }
            </div>
          </aside>
        }
      </div>

      <!-- Detail Dialog -->
      <bw-dialog [open]="!!activeEvent()" (openChange)="onDialogOpenChange($event)" size="sm">
        @if (activeEvent(); as ev) {
          <bw-dialog-header
            [title]="ev.title"
            [subtitle]="ev.date + ' · ' + ev.startTime + '–' + ev.endTime"
          />
          <bw-dialog-body>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              @if (ev.description) {
                <p style="margin: 0; font-size: 0.875rem;">{{ ev.description }}</p>
              }

              <div style="display: flex; flex-wrap: wrap; gap: 0.375rem;">
                @if (ev.kind) {
                  <bw-badge size="sm">{{ ev.kind }}</bw-badge>
                }
                @if (ev.location) {
                  <bw-badge size="sm" color="neutral">{{ ev.location }}</bw-badge>
                }
                @if (ev.maxParticipants !== undefined) {
                  <bw-badge size="sm" [color]="isFull(ev) ? 'error' : 'success'">
                    {{ (ev.participants ?? []).length }} / {{ ev.maxParticipants }} seats
                  </bw-badge>
                }
              </div>

              <div>
                <strong style="font-size: 0.8125rem;">Participants</strong>
                <div style="display: flex; flex-wrap: wrap; gap: 0.375rem; margin-top: 0.375rem;">
                  @if ((ev.participants ?? []).length === 0) {
                    <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">
                      No participants assigned
                    </span>
                  } @else {
                    @for (p of (ev.participants ?? []); track p.id) {
                      <bw-chip
                        size="sm"
                        color="primary"
                        variant="soft"
                        [removable]="true"
                        (removed)="participantRemove.emit({ eventId: ev.id, participantId: p.id })"
                      >
                        {{ p.name }}
                      </bw-chip>
                    }
                  }
                </div>
              </div>

              @if (availableToAdd().length > 0 && !isFull(ev)) {
                <div>
                  <strong style="font-size: 0.8125rem;">Quick add</strong>
                  <div style="display: flex; flex-wrap: wrap; gap: 0.375rem; margin-top: 0.375rem;">
                    @for (p of availableToAdd().slice(0, 6); track p.id) {
                      <bw-chip
                        size="sm"
                        [clickable]="true"
                        variant="outline"
                        (chipClick)="quickAddParticipant(p, ev.id)"
                      >
                        + {{ p.name }}
                      </bw-chip>
                    }
                  </div>
                </div>
              }
            </div>
          </bw-dialog-body>
          <bw-dialog-footer>
            @if (allowDelete()) {
              <bw-button variant="danger" size="sm" (clicked)="confirmDelete(ev.id)">
                Delete
              </bw-button>
            }
            <bw-button variant="secondary" size="sm" (clicked)="activeEventId.set(null)">
              Close
            </bw-button>
          </bw-dialog-footer>
        }
      </bw-dialog>
    </div>
  `,
})
export class BwAgendaComponent {
  protected readonly viewOptions = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'list', label: 'Agenda' },
  ];

  protected readonly kindFilters: ReadonlyArray<{ value: 'all' | AgendaEventKind; label: string }> = [
    { value: 'all', label: 'All' },
    { value: 'task', label: 'Tasks' },
    { value: 'lesson', label: 'Lessons' },
    { value: 'appointment', label: 'Appointments' },
    { value: 'meeting', label: 'Meetings' },
  ];

  readonly events = input.required<ReadonlyArray<AgendaEvent>>();
  readonly participants = input<ReadonlyArray<AgendaParticipant>>([]);
  readonly rosterTitle = input('Participants');
  readonly showRoster = input(false);
  readonly weekStartsOn = input<0 | 1>(1);
  readonly locale = input('en-US');
  readonly startHour = input(8);
  readonly endHour = input(19);
  readonly hourHeight = input(64);
  readonly nowTime = input('10:15');
  readonly todayIso = input<string | undefined>(undefined);
  readonly searchable = input(true);
  readonly showKindFilters = input(true);
  readonly allowCreate = input(true);
  readonly allowDelete = input(true);
  readonly className = input('');

  readonly date = model<string>(toIsoDate(new Date()));
  readonly view = model<AgendaView>('week');

  readonly eventMove = output<AgendaEventMovePayload>();
  readonly eventResize = output<{ eventId: string; endTime: string }>();
  readonly participantMove = output<AgendaParticipantMovePayload>();
  readonly participantRemove = output<{ eventId: string; participantId: string }>();
  readonly capacityExceeded = output<{ event: AgendaEvent; participant: AgendaParticipant }>();
  readonly createEvent = output<{ date: string; startTime: string }>();
  readonly deleteEvent = output<string>();

  protected readonly rootClass = computed(() => getAgendaClasses(this.className()));
  protected readonly effectiveToday = computed(() => this.todayIso() ?? toIsoDate(new Date()));
  protected readonly search = signal('');
  protected readonly kindFilter = signal<'all' | AgendaEventKind>('all');
  protected readonly activeEventId = signal<string | null>(null);
  protected readonly notice = signal<string | null>(null);

  private readonly activeDrag = signal<AgendaDragPayload | null>(null);
  private readonly dragOverSlot = signal<string | null>(null);
  private readonly dragOverEventId = signal<string | null>(null);

  protected readonly periodLabel = computed(() =>
    formatAgendaPeriodLabel(this.date(), this.view(), this.locale()),
  );

  protected readonly hours = computed(() =>
    Array.from({ length: Math.max(1, this.endHour() - this.startHour()) }, (_, i) => this.startHour() + i),
  );

  protected readonly filteredEvents = computed(() => {
    const kind = this.kindFilter();
    const needle = this.search().trim().toLowerCase();
    return this.events().filter((ev) => {
      if (kind !== 'all' && ev.kind !== kind) return false;
      if (needle) {
        const hitTitle = ev.title.toLowerCase().includes(needle);
        const hitInst = ev.instructor?.toLowerCase().includes(needle);
        const hitPart = (ev.participants ?? []).some((p) => p.name.toLowerCase().includes(needle));
        if (!hitTitle && !hitInst && !hitPart) return false;
      }
      return true;
    });
  });

  protected readonly weekDates = computed(() => getWeekDates(this.date(), this.weekStartsOn()));
  protected readonly gridDates = computed(() =>
    this.view() === 'day' ? [this.date()] : this.weekDates(),
  );

  protected readonly weekDayHeaders = computed(() =>
    this.weekDates().map((iso) => ({ iso, ...formatDayShort(iso, this.locale()) })),
  );

  protected readonly gridDayHeaders = computed(() =>
    this.gridDates().map((iso) => ({ iso, ...formatDayShort(iso, this.locale()) })),
  );

  protected readonly gridColumns = computed(() => {
    const filtered = this.filteredEvents();
    return this.gridDates().map((iso) => ({
      iso,
      events: layoutDayEvents(
        filtered.filter((e) => e.date === iso),
        this.startHour(),
        this.endHour(),
        this.hourHeight(),
      ),
    }));
  });

  protected readonly weekDayPills = computed(() => {
    const filtered = this.filteredEvents();
    return this.weekDates().map((iso) => ({
      iso,
      ...formatDayShort(iso, this.locale()),
      count: filtered.filter((ev) => ev.date === iso).length,
    }));
  });

  protected readonly listDayEvents = computed(() =>
    this.filteredEvents()
      .filter((ev) => ev.date === this.date())
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
  );

  protected readonly monthCells = computed(() => {
    const filtered = this.filteredEvents();
    return getMonthGridDates(this.date(), this.weekStartsOn()).map((cell) => ({
      ...cell,
      dayNum: Number(cell.iso.split('-')[2]),
      events: filtered.filter((ev) => ev.date === cell.iso),
    }));
  });

  protected readonly showNowLine = computed(() => {
    const nm = timeToMinutes(this.nowTime());
    return nm >= this.startHour() * 60 && nm <= this.endHour() * 60;
  });

  protected readonly nowTopPx = computed(
    () => ((timeToMinutes(this.nowTime()) - this.startHour() * 60) / 60) * this.hourHeight(),
  );

  protected readonly activeEvent = computed(() => {
    const id = this.activeEventId();
    return id ? this.events().find((e) => e.id === id) ?? null : null;
  });

  protected readonly availableToAdd = computed(() => {
    const ev = this.activeEvent();
    if (!ev) return [];
    const existing = new Set((ev.participants ?? []).map((p) => p.id));
    return this.participants().filter((p) => !existing.has(p.id));
  });

  protected formatHour(h: number): string {
    return formatHourLabel(h);
  }

  protected defaultCreateTime(): string {
    return `${String(this.startHour() + 1).padStart(2, '0')}:00`;
  }

  protected firstName(full: string): string {
    return full.split(' ')[0];
  }

  protected isFull(ev: AgendaEvent): boolean {
    return ev.maxParticipants !== undefined && (ev.participants ?? []).length >= ev.maxParticipants;
  }

  protected getGridEventHeight(h: number): number {
    return Math.max(30, h - 2);
  }

  protected getGridEventStart(col: number, cols: number): string {
    return `calc(${(col * 100) / cols}% + 2px)`;
  }

  protected getGridEventWidth(cols: number): string {
    return `calc(${100 / cols}% - 4px)`;
  }

  protected navigate(dir: -1 | 1): void {
    this.date.set(navigateAgendaDate(this.date(), this.view(), dir));
  }

  protected onViewChange(next: string | undefined): void {
    if (next === 'day' || next === 'week' || next === 'month' || next === 'list') {
      this.view.set(next);
    }
  }

  protected openDay(iso: string): void {
    this.date.set(iso);
    this.view.set('day');
  }

  protected emitCreate(iso: string, startTime: string): void {
    this.createEvent.emit({ date: iso, startTime });
  }

  protected isSlotDragOver(key: string): boolean {
    return this.dragOverSlot() === key && this.activeDrag()?.type === 'event';
  }

  protected getParticipantDropState(ev: AgendaEvent): 'valid' | 'full' | null {
    const drag = this.activeDrag();
    if (this.dragOverEventId() !== ev.id || drag?.type !== 'participant') return null;
    if (drag.fromEventId === ev.id) return null;
    return canAcceptParticipant(ev, drag.participantId) ? 'valid' : 'full';
  }

  protected startEventDrag(event: DragEvent, eventId: string): void {
    event.stopPropagation();
    const payload: AgendaDragPayload = { type: 'event', eventId };
    event.dataTransfer?.setData(AGENDA_DND_MIME, serializeAgendaDrag(payload));
    event.dataTransfer?.setData('text/plain', eventId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    this.activeDrag.set(payload);
  }

  protected startParticipantDrag(
    event: DragEvent,
    participantId: string,
    fromEventId: string | null,
  ): void {
    event.stopPropagation();
    const payload: AgendaDragPayload = { type: 'participant', participantId, fromEventId };
    event.dataTransfer?.setData(AGENDA_DND_MIME, serializeAgendaDrag(payload));
    event.dataTransfer?.setData('text/plain', participantId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    this.activeDrag.set(payload);
  }

  protected endDrag(): void {
    this.activeDrag.set(null);
    this.dragOverSlot.set(null);
    this.dragOverEventId.set(null);
  }

  protected onSlotDragOver(event: DragEvent, key: string): void {
    if (this.activeDrag()?.type === 'event') {
      event.preventDefault();
      this.dragOverSlot.set(key);
    }
  }

  protected onSlotDragLeave(key: string): void {
    if (this.dragOverSlot() === key) this.dragOverSlot.set(null);
  }

  protected onDropOnSlot(event: DragEvent, iso: string, hour: number): void {
    event.preventDefault();
    this.dragOverSlot.set(null);
    const payload = parseAgendaDrag(event.dataTransfer?.getData(AGENDA_DND_MIME)) ?? this.activeDrag();
    if (!payload || payload.type !== 'event') return;
    const ev = this.events().find((item) => item.id === payload.eventId);
    if (!ev) return;
    const moved = moveEventTiming(ev, iso, hour * 60, this.startHour(), this.endHour());
    this.eventMove.emit({ eventId: ev.id, ...moved });
    this.endDrag();
  }

  protected onDropOnDate(event: DragEvent, iso: string): void {
    event.preventDefault();
    this.dragOverSlot.set(null);
    const payload = parseAgendaDrag(event.dataTransfer?.getData(AGENDA_DND_MIME)) ?? this.activeDrag();
    if (!payload || payload.type !== 'event') return;
    const ev = this.events().find((item) => item.id === payload.eventId);
    if (!ev) return;
    this.eventMove.emit({ eventId: ev.id, date: iso, startTime: ev.startTime, endTime: ev.endTime });
    this.endDrag();
  }

  protected onParticipantDragOver(event: DragEvent, eventId: string): void {
    if (this.activeDrag()?.type === 'participant') {
      event.preventDefault();
      event.stopPropagation();
      this.dragOverEventId.set(eventId);
    }
  }

  protected onParticipantDragLeave(eventId: string): void {
    if (this.dragOverEventId() === eventId) this.dragOverEventId.set(null);
  }

  protected onDropParticipant(event: DragEvent, targetEvent: AgendaEvent): void {
    const payload = parseAgendaDrag(event.dataTransfer?.getData(AGENDA_DND_MIME)) ?? this.activeDrag();
    if (!payload || payload.type !== 'participant') return;
    event.preventDefault();
    event.stopPropagation();
    this.dragOverEventId.set(null);

    if (payload.fromEventId === targetEvent.id) {
      this.endDrag();
      return;
    }

    const person = this.findParticipant(payload.participantId);
    if (!person) return;

    if (!canAcceptParticipant(targetEvent, person.id)) {
      const msg = (targetEvent.participants ?? []).some((p) => p.id === person.id)
        ? `${person.name} is already assigned to "${targetEvent.title}"`
        : `"${targetEvent.title}" is full (${targetEvent.maxParticipants}/${targetEvent.maxParticipants})`;
      this.showNotice(msg);
      this.capacityExceeded.emit({ event: targetEvent, participant: person });
      this.endDrag();
      return;
    }

    this.participantMove.emit({
      participant: person,
      fromEventId: payload.fromEventId,
      toEventId: targetEvent.id,
    });
    this.endDrag();
  }

  protected startResize(event: PointerEvent, ev: AgendaEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const startY = event.clientY;
    const baseEnd = timeToMinutes(ev.endTime);
    const baseStart = timeToMinutes(ev.startTime);

    const onMove = (me: PointerEvent) => {
      const deltaMinutes = Math.round(((me.clientY - startY) / this.hourHeight()) * 60 / 15) * 15;
      const nextEnd = Math.max(baseStart + 30, Math.min(this.endHour() * 60, baseEnd + deltaMinutes));
      this.eventResize.emit({ eventId: ev.id, endTime: minutesToTime(nextEnd) });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  protected quickAddParticipant(person: AgendaParticipant, toEventId: string): void {
    this.participantMove.emit({ participant: person, fromEventId: null, toEventId });
  }

  protected onDialogOpenChange(open: boolean): void {
    if (!open) this.activeEventId.set(null);
  }

  protected deleteFromRow(event: MouseEvent, id: string): void {
    event.stopPropagation();
    this.deleteEvent.emit(id);
  }

  protected confirmDelete(id: string): void {
    this.deleteEvent.emit(id);
    this.activeEventId.set(null);
  }

  private findParticipant(id: string): AgendaParticipant | undefined {
    const pool = this.participants().find((p) => p.id === id);
    if (pool) return pool;
    for (const ev of this.events()) {
      const hit = ev.participants?.find((p) => p.id === id);
      if (hit) return hit;
    }
    return undefined;
  }

  private showNotice(msg: string): void {
    this.notice.set(msg);
    setTimeout(() => {
      if (this.notice() === msg) this.notice.set(null);
    }, 2800);
  }
}
