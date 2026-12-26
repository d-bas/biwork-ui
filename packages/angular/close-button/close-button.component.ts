import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  getCloseButtonClasses,
  getCountdownDashOffset,
  type CloseButtonShape,
  type CloseButtonSize,
  type CloseButtonTone,
  type CloseButtonVariant,
} from '@biwork/core';

@Component({
  selector: 'bw-close-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [class]="buttonClass()"
      [disabled]="disabled()"
      [attr.aria-label]="label()"
      [attr.title]="title() || null"
      [attr.data-size]="size()"
      [attr.data-variant]="variant()"
      [attr.data-shape]="shape()"
      [attr.data-tone]="tone()"
      [attr.data-countdown]="hasRing() ? 'true' : null"
      [attr.data-animated-ring]="hasAnimatedRing() ? 'true' : null"
      [attr.data-paused]="paused() ? 'true' : null"
      [style.--bw-close-duration]="hasAnimatedRing() ? duration() + 'ms' : null"
      (click)="handleClick($event)"
    >
      @if (hasRing()) {
        <svg viewBox="0 0 24 24" fill="none" class="bw-close-button__ring" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="10.5"
            stroke-width="2"
            class="bw-close-button__ring-track"
          />
          <circle
            cx="12"
            cy="12"
            r="10.5"
            stroke-width="2"
            pathLength="100"
            class="bw-close-button__ring-value"
            [style.stroke-dashoffset]="hasStaticRing() ? dashOffset() : null"
            (animationend)="onRingEnd()"
          />
        </svg>
      }
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        [attr.stroke-width]="strokeWidth()"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="bw-close-button__icon"
        aria-hidden="true"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  `,
})
export class BwCloseButtonComponent {
  readonly size = input<CloseButtonSize>('md');
  readonly variant = input<CloseButtonVariant>('ghost');
  readonly shape = input<CloseButtonShape>('rounded');
  readonly tone = input<CloseButtonTone>('neutral');
  readonly label = input('Close');
  readonly title = input<string | undefined>(undefined);
  readonly disabled = input(false);
  readonly duration = input<number | undefined>(undefined);
  readonly progress = input<number | undefined>(undefined);
  readonly paused = input(false);
  readonly className = input('');

  readonly clicked = output<MouseEvent>();
  readonly countdownComplete = output<void>();

  protected readonly buttonClass = computed(() => getCloseButtonClasses(this.className()));
  protected readonly strokeWidth = computed(() => (this.size() === 'xs' ? 2.2 : 1.9));
  protected readonly hasAnimatedRing = computed(() => {
    const d = this.duration();
    return d !== undefined && d > 0 && this.progress() === undefined;
  });
  protected readonly hasStaticRing = computed(() => this.progress() !== undefined);
  protected readonly hasRing = computed(() => this.hasAnimatedRing() || this.hasStaticRing());
  protected readonly dashOffset = computed(() => getCountdownDashOffset(this.progress() ?? 100));

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.clicked.emit(event);
  }

  protected onRingEnd(): void {
    if (this.hasAnimatedRing()) {
      this.countdownComplete.emit();
    }
  }
}
