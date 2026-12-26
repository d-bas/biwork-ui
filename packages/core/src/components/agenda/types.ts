export type AgendaView = 'day' | 'week' | 'month' | 'list';
export type AgendaTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type AgendaEventKind = 'task' | 'lesson' | 'appointment' | 'meeting';

export interface AgendaParticipant {
  id: string;
  name: string;
  role?: string;
  email?: string;
  avatarUrl?: string;
  tone?: AgendaTone;
}

export interface AgendaEvent {
  id: string;
  title: string;
  /** ISO date `YYYY-MM-DD`. */
  date: string;
  /** 24h `HH:MM` format. */
  startTime: string;
  /** 24h `HH:MM` format. */
  endTime: string;
  kind?: AgendaEventKind;
  tone?: AgendaTone;
  description?: string;
  location?: string;
  instructor?: string;
  participants?: ReadonlyArray<AgendaParticipant>;
  /** `1` for 1:1 doctor appointments, `>1` for group lessons, `undefined` for unlimited. */
  maxParticipants?: number;
}

export type AgendaDragPayload =
  | { type: 'event'; eventId: string }
  | { type: 'participant'; participantId: string; fromEventId: string | null };

export interface AgendaEventMovePayload {
  eventId: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface AgendaParticipantMovePayload {
  participant: AgendaParticipant;
  fromEventId: string | null;
  toEventId: string;
}
