import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type {
  AgendaEvent,
  AgendaEventMovePayload,
  AgendaParticipant,
  AgendaParticipantMovePayload,
} from '@biwork/core';
import { Agenda } from './agenda.js';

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

const meta = {
  title: 'Tables & Scheduling/Agenda',
  component: Agenda,
  tags: ['autodocs'],
} satisfies Meta<typeof Agenda>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LessonsAndDragDrop: Story = {
  args: { events: INITIAL_LESSONS },
  render: () => {
    const [events, setEvents] = useState<AgendaEvent[]>(INITIAL_LESSONS);

    const handleEventMove = (payload: AgendaEventMovePayload) => {
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === payload.eventId
            ? { ...ev, date: payload.date, startTime: payload.startTime, endTime: payload.endTime }
            : ev,
        ),
      );
    };

    const handleEventResize = (eventId: string, endTime: string) => {
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? { ...ev, endTime } : ev)));
    };

    const handleParticipantMove = ({
      participant,
      fromEventId,
      toEventId,
    }: AgendaParticipantMovePayload) => {
      setEvents((prev) =>
        prev.map((ev) => {
          let nextList = [...(ev.participants ?? [])];
          if (ev.id === fromEventId) {
            nextList = nextList.filter((p) => p.id !== participant.id);
          }
          if (ev.id === toEventId && !nextList.some((p) => p.id === participant.id)) {
            nextList.push(participant);
          }
          return { ...ev, participants: nextList };
        }),
      );
    };

    const handleParticipantRemove = (eventId: string, participantId: string) => {
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? { ...ev, participants: (ev.participants ?? []).filter((p) => p.id !== participantId) }
            : ev,
        ),
      );
    };

    const handleCreate = (date: string, startTime: string) => {
      const id = `new-${Date.now()}`;
      const [h] = startTime.split(':').map(Number);
      setEvents((prev) => [
        ...prev,
        {
          id,
          title: 'New Lesson',
          date,
          startTime,
          endTime: `${String(Math.min(23, h + 1)).padStart(2, '0')}:00`,
          kind: 'lesson',
          tone: 'primary',
          maxParticipants: 4,
          participants: [],
        },
      ]);
    };

    const handleDelete = (eventId: string) => {
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    };

    return (
      <Agenda
        events={events}
        participants={STUDENTS}
        rosterTitle="Students / Patients"
        showRoster
        defaultDate="2026-12-22"
        todayIso="2026-12-22"
        defaultView="week"
        onEventMove={handleEventMove}
        onEventResize={handleEventResize}
        onParticipantMove={handleParticipantMove}
        onParticipantRemove={handleParticipantRemove}
        onCreateEvent={handleCreate}
        onDeleteEvent={handleDelete}
      />
    );
  },
};

export const DoctorAppointmentsList: Story = {
  args: { events: INITIAL_LESSONS },
  render: () => {
    const [events, setEvents] = useState<AgendaEvent[]>([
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

    return (
      <Agenda
        events={events}
        participants={STUDENTS}
        rosterTitle="Patients"
        showRoster
        defaultDate="2026-12-22"
        todayIso="2026-12-22"
        defaultView="list"
        onEventMove={(p) =>
          setEvents((prev) =>
            prev.map((ev) =>
              ev.id === p.eventId
                ? { ...ev, date: p.date, startTime: p.startTime, endTime: p.endTime }
                : ev,
            ),
          )
        }
        onParticipantMove={({ participant, fromEventId, toEventId }) =>
          setEvents((prev) =>
            prev.map((ev) => {
              let nextList = [...(ev.participants ?? [])];
              if (ev.id === fromEventId) nextList = nextList.filter((p) => p.id !== participant.id);
              if (ev.id === toEventId && !nextList.some((p) => p.id === participant.id)) {
                nextList.push(participant);
              }
              return { ...ev, participants: nextList };
            }),
          )
        }
        onDeleteEvent={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))}
      />
    );
  },
};
