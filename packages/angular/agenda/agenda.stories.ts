import { Component, signal } from '@angular/core';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type {
  AgendaEvent,
  AgendaEventMovePayload,
  AgendaParticipant,
  AgendaParticipantMovePayload,
} from '@biwork/core';
import { BwAgendaComponent } from './agenda.component';

const STUDENTS: AgendaParticipant[] = [
  { id: 'u1', name: 'Noa Cohen', role: 'Piano · Level 2', tone: 'primary' },
  { id: 'u2', name: 'Daniel Levi', role: 'Guitar · Beginner', tone: 'success' },
  { id: 'u3', name: 'Maya Mizrahi', role: 'Vocals · Intermediate', tone: 'warning' },
  { id: 'u4', name: 'Tom Abramov', role: 'Drums · Level 1', tone: 'error' },
  { id: 'u5', name: 'Lior Shapiro', role: 'Piano · Level 3', tone: 'neutral' },
];

const INITIAL_LESSONS: AgendaEvent[] = [
  {
    id: 'l1',
    title: 'Piano Group Class',
    date: '2026-12-22',
    startTime: '09:00',
    endTime: '10:30',
    kind: 'lesson',
    tone: 'primary',
    instructor: 'Anna K.',
    location: 'Room A',
    maxParticipants: 4,
    participants: [STUDENTS[0], STUDENTS[4]],
    description: 'Chords & rhythm practice. Drag students onto this block to enroll.',
  },
  {
    id: 'l2',
    title: 'Guitar Ensemble',
    date: '2026-12-23',
    startTime: '10:00',
    endTime: '11:30',
    kind: 'lesson',
    tone: 'success',
    instructor: 'David R.',
    location: 'Studio 2',
    maxParticipants: 3,
    participants: [STUDENTS[1], STUDENTS[2]],
  },
  {
    id: 'l3',
    title: 'Dr. Green — Checkup',
    date: '2026-12-22',
    startTime: '11:30',
    endTime: '12:30',
    kind: 'appointment',
    tone: 'warning',
    instructor: 'Dr. Green',
    location: 'Cabinet 4',
    maxParticipants: 1,
    participants: [STUDENTS[3]],
    description: '1:1 appointment (capacity 1/1).',
  },
  {
    id: 'l4',
    title: 'Product Roadmap Sync',
    date: '2026-12-24',
    startTime: '09:30',
    endTime: '11:00',
    kind: 'meeting',
    tone: 'neutral',
    location: 'Zoom',
    participants: [STUDENTS[0], STUDENTS[1], STUDENTS[2]],
  },
  {
    id: 'l5',
    title: 'Release Checklist Task',
    date: '2026-12-25',
    startTime: '12:00',
    endTime: '13:30',
    kind: 'task',
    tone: 'error',
    description: 'Verify QA sign-off and rollout dashboards.',
  },
];

@Component({
  selector: 'bw-agenda-lessons-demo',
  standalone: true,
  imports: [BwAgendaComponent],
  template: `
    <bw-agenda
      [events]="events()"
      [participants]="students"
      rosterTitle="Students / Patients"
      [showRoster]="true"
      date="2026-12-22"
      todayIso="2026-12-22"
      view="week"
      (eventMove)="onMove($event)"
      (eventResize)="onResize($event)"
      (participantMove)="onParticipantMove($event)"
      (participantRemove)="onParticipantRemove($event)"
      (createEvent)="onCreate($event)"
      (deleteEvent)="onDelete($event)"
    />
  `,
})
class AgendaLessonsDemoComponent {
  readonly students = STUDENTS;
  readonly events = signal<AgendaEvent[]>(INITIAL_LESSONS);

  onMove(p: AgendaEventMovePayload): void {
    this.events.update((prev) =>
      prev.map((ev) =>
        ev.id === p.eventId ? { ...ev, date: p.date, startTime: p.startTime, endTime: p.endTime } : ev,
      ),
    );
  }

  onResize(p: { eventId: string; endTime: string }): void {
    this.events.update((prev) =>
      prev.map((ev) => (ev.id === p.eventId ? { ...ev, endTime: p.endTime } : ev)),
    );
  }

  onParticipantMove(p: AgendaParticipantMovePayload): void {
    this.events.update((prev) =>
      prev.map((ev) => {
        let nextList = [...(ev.participants ?? [])];
        if (ev.id === p.fromEventId) nextList = nextList.filter((x) => x.id !== p.participant.id);
        if (ev.id === p.toEventId && !nextList.some((x) => x.id === p.participant.id)) {
          nextList.push(p.participant);
        }
        return { ...ev, participants: nextList };
      }),
    );
  }

  onParticipantRemove(p: { eventId: string; participantId: string }): void {
    this.events.update((prev) =>
      prev.map((ev) =>
        ev.id === p.eventId
          ? { ...ev, participants: (ev.participants ?? []).filter((x) => x.id !== p.participantId) }
          : ev,
      ),
    );
  }

  onCreate(p: { date: string; startTime: string }): void {
    const [h] = p.startTime.split(':').map(Number);
    this.events.update((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        title: 'New Lesson',
        date: p.date,
        startTime: p.startTime,
        endTime: `${String(Math.min(23, h + 1)).padStart(2, '0')}:00`,
        kind: 'lesson',
        tone: 'primary',
        maxParticipants: 4,
        participants: [],
      },
    ]);
  }

  onDelete(id: string): void {
    this.events.update((prev) => prev.filter((e) => e.id !== id));
  }
}

@Component({
  selector: 'bw-agenda-doctor-demo',
  standalone: true,
  imports: [BwAgendaComponent],
  template: `
    <bw-agenda
      [events]="events()"
      [participants]="patients"
      rosterTitle="Patients"
      [showRoster]="true"
      date="2026-12-22"
      todayIso="2026-12-22"
      view="list"
      (eventMove)="onMove($event)"
      (participantMove)="onParticipantMove($event)"
      (deleteEvent)="onDelete($event)"
    />
  `,
})
class AgendaDoctorDemoComponent {
  readonly patients = STUDENTS;
  readonly events = signal<AgendaEvent[]>([
    {
      id: 'd1',
      title: 'Initial Consultation',
      date: '2026-12-22',
      startTime: '09:00',
      endTime: '09:45',
      kind: 'appointment',
      tone: 'primary',
      instructor: 'Dr. Green',
      location: 'Room 101',
      maxParticipants: 1,
      participants: [STUDENTS[0]],
    },
    {
      id: 'd2',
      title: 'Follow-up Exam',
      date: '2026-12-22',
      startTime: '11:00',
      endTime: '11:45',
      kind: 'appointment',
      tone: 'success',
      instructor: 'Dr. Green',
      location: 'Room 101',
      maxParticipants: 1,
      participants: [STUDENTS[1]],
    },
    {
      id: 'd3',
      title: 'Open Slot',
      date: '2026-12-22',
      startTime: '14:00',
      endTime: '14:45',
      kind: 'appointment',
      tone: 'neutral',
      instructor: 'Dr. Green',
      location: 'Room 101',
      maxParticipants: 1,
      participants: [],
    },
  ]);

  onMove(p: AgendaEventMovePayload): void {
    this.events.update((prev) =>
      prev.map((ev) =>
        ev.id === p.eventId ? { ...ev, date: p.date, startTime: p.startTime, endTime: p.endTime } : ev,
      ),
    );
  }

  onParticipantMove(p: AgendaParticipantMovePayload): void {
    this.events.update((prev) =>
      prev.map((ev) => {
        let nextList = [...(ev.participants ?? [])];
        if (ev.id === p.fromEventId) nextList = nextList.filter((x) => x.id !== p.participant.id);
        if (ev.id === p.toEventId && !nextList.some((x) => x.id === p.participant.id)) {
          nextList.push(p.participant);
        }
        return { ...ev, participants: nextList };
      }),
    );
  }

  onDelete(id: string): void {
    this.events.update((prev) => prev.filter((e) => e.id !== id));
  }
}

const meta: Meta = {
  title: 'Tables & Scheduling/Agenda',
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [AgendaLessonsDemoComponent, AgendaDoctorDemoComponent],
    }),
  ],
};

export default meta;
type Story = StoryObj;

export const LessonsAndDragDrop: Story = {
  render: () => ({
    template: `<bw-agenda-lessons-demo />`,
  }),
};

export const DoctorAppointmentsList: Story = {
  render: () => ({
    template: `<bw-agenda-doctor-demo />`,
  }),
};
