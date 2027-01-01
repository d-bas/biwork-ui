import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  formatToastTime,
  getToastManagerClasses,
  toastStore as defaultToastStore,
  type BiWorkSize,
  type ToastRecord,
  type ToastStore,
} from '@biwork/core';
import { BwBadgeAnchorComponent, BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwDividerComponent } from '@biwork/angular/divider';
import { BwPopoverComponent } from '@biwork/angular/popover';
import { BwToastComponent } from '@biwork/angular/toast';

@Component({
  selector: 'bw-toast-manager',
  standalone: true,
  imports: [
    BwPopoverComponent,
    BwBadgeAnchorComponent,
    BwBadgeComponent,
    BwButtonComponent,
    BwDividerComponent,
    BwToastComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()">
      <bw-popover [(open)]="open" placement="bottom-end" padding="none" width="25rem">
        <bw-badge-anchor
          bwPopoverTrigger
          [content]="unreadCount()"
          color="error"
          position="top-right"
        >
          <bw-button
            variant="secondary"
            [size]="size()"
            [iconOnly]="true"
            class="bw-toast-manager__trigger"
            [ariaLabel]="title() + ' (' + unreadCount() + ' unread)'"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path
                d="M10 5a2 2 0 1 1 4 0 7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path d="M9 17v1a3 3 0 0 0 6 0v-1" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </bw-button>
        </bw-badge-anchor>

        <div class="bw-toast-manager__panel">
          <div class="bw-toast-manager__header">
            <span class="bw-toast-manager__title">
              <span>{{ title() }}</span>
              @if (unreadCount() > 0) {
                <bw-badge size="sm" color="primary" variant="soft" shape="pill">
                  {{ unreadCount() }}
                </bw-badge>
              }
            </span>

            <span class="bw-toast-manager__header-actions">
              @if (unreadCount() > 0) {
                <bw-button size="sm" variant="ghost" (click)="store().markAllRead()">
                  Mark read
                </bw-button>
              }
              @if (hasDismissible()) {
                <bw-button size="sm" variant="ghost" (click)="store().clearDismissible()">
                  Clear
                </bw-button>
              }
            </span>
          </div>

          <bw-divider />

          <div class="bw-toast-manager__list">
            @if (items().length === 0) {
              <div class="bw-toast-manager__empty">{{ emptyText() }}</div>
            } @else {
              @for (record of items(); track record.id) {
                <div class="bw-toast-manager__item" (click)="onItemClick(record)">
                  @if (!record.read) {
                    <span class="bw-toast-manager__unread-dot" aria-hidden="true"></span>
                  }
                  <bw-toast
                    [tone]="record.tone"
                    [variant]="record.variant"
                    size="sm"
                    [title]="record.title"
                    [description]="record.description"
                    [timestamp]="formatTime(record.createdAt)"
                    [loading]="record.loading"
                    [duration]="0"
                    [showTimer]="false"
                    [showProgressBar]="false"
                    [closable]="record.closable"
                    [requireAction]="record.requireAction"
                    [actions]="record.actions"
                    (closed)="store().dismiss(record.id)"
                  />
                </div>
              }
            }
          </div>
        </div>
      </bw-popover>
    </div>
  `,
})
export class BwToastManagerComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly store = input<ToastStore>(defaultToastStore);
  readonly size = input<BiWorkSize>('md');
  readonly title = input('Notifications');
  readonly emptyText = input('You are all caught up.');
  readonly className = input('');

  protected readonly rootClass = computed(() => getToastManagerClasses(this.className()));
  protected readonly open = signal(false);
  protected readonly items = signal<ToastRecord[]>([]);
  protected readonly unreadCount = computed(() => this.items().filter((t) => !t.read).length);
  protected readonly hasDismissible = computed(() => this.items().some((t) => !t.requireAction));

  constructor() {
    let unsub: (() => void) | null = null;
    effect(() => {
      unsub?.();
      const s = this.store();
      this.items.set(s.getSnapshot());
      unsub = s.subscribe(() => this.items.set(s.getSnapshot()));
    });
    this.destroyRef.onDestroy(() => unsub?.());
  }

  protected formatTime(ts: number): string {
    return formatToastTime(ts);
  }

  protected onItemClick(record: ToastRecord): void {
    if (!record.read && !record.requireAction) {
      this.store().markRead(record.id);
    }
  }
}
