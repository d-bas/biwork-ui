import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  getToastClasses,
  getToastRole,
  toastStore as defaultToastStore,
  type BiWorkSize,
  type ToastAction,
  type ToastPosition,
  type ToastRecord,
  type ToastStore,
  type ToastTone,
  type ToastVariant,
} from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

@Component({
  selector: 'bw-toast',
  standalone: true,
  imports: [BwButtonComponent, BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="resolvedRole()"
      [attr.aria-live]="tone() === 'error' || tone() === 'warning' ? 'assertive' : 'polite'"
      [class]="toastClass()"
      [style.--bw-toast-duration]="effectiveDuration() > 0 ? effectiveDuration() + 'ms' : null"
      [attr.data-tone]="tone()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [attr.data-paused]="isPaused() ? 'true' : null"
      (mouseenter)="hovered.set(true)"
      (mouseleave)="hovered.set(false)"
      (focusin)="focused.set(true)"
      (focusout)="focused.set(false)"
    >
      @if (!hideIcon()) {
        <span class="bw-toast__icon" aria-hidden="true">
          @if (loading()) {
            <span class="bw-toast__spinner"></span>
          } @else {
            <ng-content select="[bwToastIcon]">
              @switch (tone()) {
                @case ('success') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8.5 12.2 2.4 2.4 4.8-5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                }
                @case ('warning') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path
                      d="M12 3.8 21 19.2a1 1 0 0 1-.86 1.5H3.86a1 1 0 0 1-.86-1.5L12 3.8Z"
                      stroke-linejoin="round"
                    />
                    <path d="M12 9.5v4.5M12 17.2h.01" stroke-linecap="round" />
                  </svg>
                }
                @case ('error') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4.5M12 16h.01" stroke-linecap="round" />
                  </svg>
                }
                @default {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5M12 8h.01" stroke-linecap="round" />
                  </svg>
                }
              }
            </ng-content>
          }
        </span>
      }

      <div class="bw-toast__body">
        @if (title() || timestamp()) {
          <div class="bw-toast__header">
            @if (title()) {
              <div class="bw-toast__title">{{ title() }}</div>
            }
            @if (timestamp()) {
              <span class="bw-toast__time">{{ timestamp() }}</span>
            }
          </div>
        }
        @if (description()) {
          <div class="bw-toast__description">{{ description() }}</div>
        }

        <div class="bw-toast__actions">
          @for (action of actions(); track action.id ?? action.label; let idx = $index) {
            <bw-button
              size="sm"
              [variant]="action.variant ?? (idx === 0 ? 'primary' : 'secondary')"
              (click)="onActionClick(action)"
            >
              {{ action.label }}
            </bw-button>
          }
          <ng-content select="[bwToastActions]" />
        </div>
      </div>

      @if (effectiveClosable()) {
        <bw-close-button
          class="bw-toast__close"
          size="sm"
          [tone]="variant() === 'solid' ? 'inherit' : 'neutral'"
          [label]="closeLabel()"
          [duration]="hasAnimatedRing() ? effectiveDuration() : undefined"
          [progress]="showTimer() && timerProgress() !== undefined ? timerProgress() : undefined"
          [paused]="isPaused()"
          (countdownComplete)="fireTimeout()"
          (clicked)="closed.emit()"
        />
      }

      @if (hasBottomBar()) {
        <div class="bw-toast__progress" aria-hidden="true">
          <div
            class="bw-toast__progress-bar"
            (animationend)="onBarAnimationEnd()"
          ></div>
        </div>
      }
    </div>
  `,
})
export class BwToastComponent {
  private readonly destroyRef = inject(DestroyRef);
  private timeoutFired = false;
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;

  readonly tone = input<ToastTone>('info');
  readonly variant = input<ToastVariant>('surface');
  readonly size = input<BiWorkSize>('md');
  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly timestamp = input<string | undefined>(undefined);
  readonly hideIcon = input(false);
  readonly loading = input(false);
  readonly duration = input(0);
  readonly showTimer = input(false);
  readonly showProgressBar = input(false);
  readonly closable = input(true);
  readonly requireAction = input(false);
  readonly actions = input<ToastAction[]>([]);
  readonly closeLabel = input('Dismiss notification');
  readonly paused = input(false);
  readonly timerProgress = input<number | undefined>(undefined);
  readonly className = input('');

  readonly closed = output<void>();
  readonly timedOut = output<void>();

  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);

  protected readonly toastClass = computed(() => getToastClasses(this.className()));
  protected readonly resolvedRole = computed(() => getToastRole(this.tone()));
  protected readonly effectiveDuration = computed(() =>
    this.requireAction() ? 0 : this.duration(),
  );
  protected readonly effectiveClosable = computed(() =>
    this.requireAction() ? false : this.closable(),
  );
  protected readonly isPaused = computed(
    () => this.paused() || this.hovered() || this.focused(),
  );
  protected readonly hasAnimatedRing = computed(
    () =>
      this.effectiveClosable() &&
      this.showTimer() &&
      this.effectiveDuration() > 0 &&
      this.timerProgress() === undefined,
  );
  protected readonly hasBottomBar = computed(
    () => this.showProgressBar() && this.effectiveDuration() > 0,
  );

  constructor() {
    effect(() => {
      this.clearFallback();
      const dur = this.effectiveDuration();
      if (dur <= 0 || this.hasAnimatedRing() || this.hasBottomBar() || this.isPaused()) {
        return;
      }
      this.fallbackTimer = setTimeout(() => this.fireTimeout(), dur);
    });
    this.destroyRef.onDestroy(() => this.clearFallback());
  }

  private clearFallback(): void {
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  protected onActionClick(action: ToastAction): void {
    action.onClick?.();
    if (action.closeOnClick !== false) {
      this.closed.emit();
    }
  }

  protected fireTimeout(): void {
    if (this.timeoutFired || this.effectiveDuration() <= 0) return;
    this.timeoutFired = true;
    this.clearFallback();
    this.timedOut.emit();
  }

  protected onBarAnimationEnd(): void {
    if (!this.hasAnimatedRing()) {
      this.fireTimeout();
    }
  }
}

@Component({
  selector: 'bw-toaster',
  standalone: true,
  imports: [BwToastComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visibleItems().length > 0) {
      <div
        class="bw-toaster"
        [attr.data-position]="position()"
        aria-label="Notifications"
      >
        @for (record of visibleItems(); track record.id) {
          <bw-toast
            [tone]="record.tone"
            [variant]="record.variant"
            [size]="record.size"
            [title]="record.title"
            [description]="record.description"
            [loading]="record.loading"
            [duration]="record.duration"
            [showTimer]="record.showTimer"
            [showProgressBar]="record.showProgressBar"
            [closable]="record.closable"
            [requireAction]="record.requireAction"
            [actions]="record.actions"
            (closed)="store().dismiss(record.id)"
            (timedOut)="store().hide(record.id)"
          />
        }
      </div>
    }
  `,
})
export class BwToasterComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly store = input<ToastStore>(defaultToastStore);
  readonly position = input<ToastPosition>('top-right');
  readonly maxVisible = input(5);

  private readonly items = signal<ToastRecord[]>([]);
  protected readonly visibleItems = computed(() =>
    this.items()
      .filter((t) => t.visible)
      .slice(0, this.maxVisible()),
  );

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
}
