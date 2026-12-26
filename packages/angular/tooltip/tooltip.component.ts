import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import {
  getTooltipBubbleWrapperClasses,
  getTooltipTriggerClasses,
  type BiWorkSize,
  type OverlayPlacement,
  type TooltipBubbleTone,
  type TooltipTrigger,
} from '@biwork/core';
import { BwTooltipBubbleComponent } from '@biwork/angular/tooltip-bubble';

let nextTooltipId = 0;

/** Optional rich template content for `<bw-tooltip>`. */
@Directive({
  selector: '[bwTooltipContent]',
  standalone: true,
})
export class BwTooltipContentDirective {
  readonly templateRef = inject(TemplateRef<unknown>);
}

@Component({
  selector: 'bw-tooltip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, BwTooltipBubbleComponent],
  template: `
    <span
      #triggerEl
      [class]="triggerClass()"
      [attr.aria-describedby]="isOpen() && hasContent() ? tooltipId : null"
      (mouseenter)="onMouseEnter()"
      (mouseleave)="onMouseLeave()"
      (focusin)="onFocusIn()"
      (focusout)="onFocusOut()"
      (click)="onClick()"
    >
      <ng-content />
    </span>

    @if (hasContent()) {
      <bw-tooltip-bubble
        [id]="tooltipId"
        [anchor]="triggerEl"
        [open]="isOpen()"
        (openChange)="onBubbleOpenChange($event)"
        [placement]="placement()"
        [tone]="tone()"
        [size]="size()"
        [arrow]="arrow()"
        [offset]="offset()"
        [closeOnOutsideClick]="trigger() === 'click'"
        [class]="bubbleClass()"
        (mouseenter)="onBubbleMouseEnter()"
        (mouseleave)="onBubbleMouseLeave()"
      >
        @if (richContent()) {
          <ng-container [ngTemplateOutlet]="richContent()!.templateRef" />
        } @else {
          {{ content() }}
        }
      </bw-tooltip-bubble>
    }
  `,
})
export class BwTooltipComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerEl');
  protected readonly richContent = contentChild(BwTooltipContentDirective);

  protected readonly tooltipId = `bw-tooltip-${++nextTooltipId}`;

  readonly content = input<string | undefined>(undefined);
  readonly placement = input<OverlayPlacement>('top');
  readonly tone = input<TooltipBubbleTone>('inverse');
  readonly size = input<BiWorkSize>('md');
  readonly arrow = input(true);
  readonly offset = input(8);
  readonly trigger = input<TooltipTrigger>('hover');
  readonly openDelay = input(150);
  readonly closeDelay = input(80);
  readonly interactive = input(false);
  readonly disabled = input(false);
  readonly open = model(false);
  readonly className = input('');
  readonly bubbleClassName = input('');

  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly isOpen = computed(() => !this.disabled() && this.open());
  protected readonly hasContent = computed(() => Boolean(this.richContent() || this.content()));
  protected readonly triggerClass = computed(() => getTooltipTriggerClasses(this.className()));
  protected readonly bubbleClass = computed(() =>
    getTooltipBubbleWrapperClasses(
      this.interactive()
        ? `bw-tooltip__bubble--interactive ${this.bubbleClassName()}`.trim()
        : this.bubbleClassName(),
    ),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimers());
  }

  private clearTimers(): void {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  private scheduleOpen(): void {
    if (this.disabled()) return;
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.openDelay() <= 0) {
      this.open.set(true);
      return;
    }
    if (this.openTimer) return;
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      this.open.set(true);
    }, this.openDelay());
  }

  private scheduleClose(): void {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeDelay() <= 0) {
      this.open.set(false);
      return;
    }
    if (this.closeTimer) return;
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.open.set(false);
    }, this.closeDelay());
  }

  protected onMouseEnter(): void {
    if (this.trigger() === 'hover') this.scheduleOpen();
  }

  protected onMouseLeave(): void {
    if (this.trigger() === 'hover') this.scheduleClose();
  }

  protected onFocusIn(): void {
    if (this.trigger() === 'hover' || this.trigger() === 'focus') this.scheduleOpen();
  }

  protected onFocusOut(): void {
    if (this.trigger() === 'hover' || this.trigger() === 'focus') this.scheduleClose();
  }

  protected onClick(): void {
    if (this.trigger() !== 'click' || this.disabled()) return;
    this.clearTimers();
    this.open.set(!this.open());
  }

  protected onBubbleMouseEnter(): void {
    if (this.interactive() && this.trigger() === 'hover') this.scheduleOpen();
  }

  protected onBubbleMouseLeave(): void {
    if (this.interactive() && this.trigger() === 'hover') this.scheduleClose();
  }

  protected onBubbleOpenChange(next: boolean): void {
    this.clearTimers();
    this.open.set(next);
  }
}
