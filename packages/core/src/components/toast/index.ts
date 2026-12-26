import type { BiWorkSize } from '../../types/index.js';
import { cn } from '../../utils/index.js';

export type ToastTone = 'info' | 'success' | 'warning' | 'error' | 'neutral';
export type ToastVariant = 'surface' | 'soft' | 'solid' | 'accent' | 'outline';
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToastAction {
  id?: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  /** Closes/removes the toast after `onClick` runs (default `true`). */
  closeOnClick?: boolean;
  onClick?: () => void;
}

export interface ToastRecord {
  id: string;
  title?: string;
  description?: string;
  tone: ToastTone;
  variant: ToastVariant;
  size: BiWorkSize;
  /** Auto-hide duration in ms. `0` means persistent (no auto-hide). */
  duration: number;
  /** Shows the dismiss `CloseButton` (forced `false` when `requireAction` is `true`). */
  closable: boolean;
  /** Requires clicking an action button inside the toast; no close button, no auto-hide. */
  requireAction: boolean;
  /** Renders the circular countdown timer on `CloseButton`. */
  showTimer: boolean;
  /** Renders an optional linear countdown progress bar along the bottom edge. */
  showProgressBar: boolean;
  loading: boolean;
  actions: ToastAction[];
  /** Currently popped up inside `Toaster`. */
  visible: boolean;
  /** Whether the user has read the notification inside `ToastManager`. */
  read: boolean;
  createdAt: number;
}

export interface ToastInput {
  id?: string;
  title?: string;
  description?: string;
  tone?: ToastTone;
  variant?: ToastVariant;
  size?: BiWorkSize;
  duration?: number;
  closable?: boolean;
  requireAction?: boolean;
  showTimer?: boolean;
  showProgressBar?: boolean;
  loading?: boolean;
  actions?: ToastAction[];
}

export interface ToastStore {
  getSnapshot: () => ToastRecord[];
  subscribe: (listener: () => void) => () => void;
  show: (input: ToastInput) => string;
  update: (id: string, patch: Partial<ToastInput>) => void;
  /** Hides the toast from the floating `Toaster` stack while keeping it in `ToastManager`. */
  hide: (id: string) => void;
  /** Permanently closes and removes the toast from both `Toaster` and `ToastManager`. */
  dismiss: (id: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Removes all non-`requireAction` toasts (pending decision toasts stay open). */
  clearDismissible: () => void;
  clearAll: () => void;
  getUnreadCount: () => number;
  getVisibleToasts: () => ToastRecord[];
}

let nextToastSeq = 0;

export function getToastClasses(extraClass?: string): string {
  return cn('bw-toast', extraClass);
}

export function getToastRole(tone: ToastTone): 'alert' | 'status' {
  return tone === 'error' || tone === 'warning' ? 'alert' : 'status';
}

export function formatToastTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Creates a framework-agnostic reactive store powering `Toaster` and `ToastManager`.
 */
export function createToastStore(initial: ToastInput[] = []): ToastStore {
  let items: ToastRecord[] = initial.map((input) => buildRecord(input));
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  function buildRecord(input: ToastInput): ToastRecord {
    const requireAction = Boolean(input.requireAction);
    const duration = requireAction ? 0 : (input.duration ?? 5000);
    return {
      id: input.id ?? `bw-toast-${++nextToastSeq}`,
      title: input.title,
      description: input.description,
      tone: input.tone ?? 'info',
      variant: input.variant ?? 'surface',
      size: input.size ?? 'md',
      duration,
      closable: requireAction ? false : (input.closable ?? true),
      requireAction,
      showTimer: input.showTimer ?? (duration > 0 && !requireAction),
      showProgressBar: input.showProgressBar ?? false,
      loading: Boolean(input.loading),
      actions: input.actions ?? [],
      visible: true,
      read: false,
      createdAt: Date.now(),
    };
  }

  return {
    getSnapshot: () => items,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    show: (input) => {
      const record = buildRecord(input);
      items = [record, ...items.filter((t) => t.id !== record.id)];
      emit();
      return record.id;
    },
    update: (id, patch) => {
      let changed = false;
      items = items.map((t) => {
        if (t.id !== id) return t;
        changed = true;
        const requireAction = patch.requireAction ?? t.requireAction;
        const duration = requireAction ? 0 : (patch.duration ?? t.duration);
        return {
          ...t,
          ...patch,
          requireAction,
          duration,
          closable: requireAction ? false : (patch.closable ?? t.closable),
          showTimer: patch.showTimer ?? (duration > 0 && !requireAction),
        };
      });
      if (changed) emit();
    },
    hide: (id) => {
      let changed = false;
      items = items.map((t) => {
        if (t.id !== id || !t.visible) return t;
        changed = true;
        return { ...t, visible: false };
      });
      if (changed) emit();
    },
    dismiss: (id) => {
      const next = items.filter((t) => t.id !== id);
      if (next.length !== items.length) {
        items = next;
        emit();
      }
    },
    markRead: (id) => {
      let changed = false;
      items = items.map((t) => {
        if (t.id !== id || t.read) return t;
        changed = true;
        return { ...t, read: true };
      });
      if (changed) emit();
    },
    markAllRead: () => {
      let changed = false;
      items = items.map((t) => {
        if (t.read) return t;
        changed = true;
        return { ...t, read: true };
      });
      if (changed) emit();
    },
    clearDismissible: () => {
      const next = items.filter((t) => t.requireAction);
      if (next.length !== items.length) {
        items = next;
        emit();
      }
    },
    clearAll: () => {
      if (items.length > 0) {
        items = [];
        emit();
      }
    },
    getUnreadCount: () => items.filter((t) => !t.read).length,
    getVisibleToasts: () => items.filter((t) => t.visible),
  };
}

/** Shared default toast store for quick global usage. */
export const toastStore: ToastStore = createToastStore();

export const toast = {
  show: (input: ToastInput) => toastStore.show(input),
  info: (title: string, description?: string, opts?: Omit<ToastInput, 'title' | 'description' | 'tone'>) =>
    toastStore.show({ ...opts, title, description, tone: 'info' }),
  success: (title: string, description?: string, opts?: Omit<ToastInput, 'title' | 'description' | 'tone'>) =>
    toastStore.show({ ...opts, title, description, tone: 'success' }),
  warning: (title: string, description?: string, opts?: Omit<ToastInput, 'title' | 'description' | 'tone'>) =>
    toastStore.show({ ...opts, title, description, tone: 'warning' }),
  error: (title: string, description?: string, opts?: Omit<ToastInput, 'title' | 'description' | 'tone'>) =>
    toastStore.show({ ...opts, title, description, tone: 'error' }),
  confirm: (
    title: string,
    description: string,
    actions: ToastAction[],
    opts?: Omit<ToastInput, 'title' | 'description' | 'actions' | 'requireAction' | 'closable' | 'duration'>,
  ) =>
    toastStore.show({
      ...opts,
      title,
      description,
      actions,
      requireAction: true,
      closable: false,
      duration: 0,
    }),
  dismiss: (id: string) => toastStore.dismiss(id),
  hide: (id: string) => toastStore.hide(id),
};
