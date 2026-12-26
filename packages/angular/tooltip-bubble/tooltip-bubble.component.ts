import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import {
  getTooltipBubbleClasses,
  type BiWorkSize,
  type OverlayPlacement,
  type TooltipBubbleRole,
  type TooltipBubbleTone,
  type VirtualAnchorPoint,
} from '@biwork/core';
import { BwOverlayComponent } from '@biwork/angular/overlay';

@Component({
  selector: 'bw-tooltip-bubble',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent],
  template: `
    @if (anchor() !== undefined) {
      <bw-overlay
        [(open)]="open"
        [anchor]="anchor()"
        [placement]="placement()"
        [offset]="offset()"
        backdrop="none"
        layer="popover"
        [closeOnBackdropClick]="closeOnOutsideClick()"
        [restoreFocus]="false"
        (closed)="closed.emit()"
      >
        <div
          [attr.role]="role()"
          [class]="bubbleClass()"
          [attr.data-placement]="placement()"
          [attr.data-tone]="tone()"
          [attr.data-size]="size()"
          [attr.data-arrow]="arrow() ? 'true' : null"
        >
          <span class="bw-tooltip-bubble__content"><ng-content /></span>
          @if (arrow()) {
            <span class="bw-tooltip-bubble__arrow" aria-hidden="true"></span>
          }
        </div>
      </bw-overlay>
    } @else if (open()) {
      <div
        [attr.role]="role()"
        [class]="bubbleClass()"
        [attr.data-placement]="placement()"
        [attr.data-tone]="tone()"
        [attr.data-size]="size()"
        [attr.data-arrow]="arrow() ? 'true' : null"
      >
        <span class="bw-tooltip-bubble__content"><ng-content /></span>
        @if (arrow()) {
          <span class="bw-tooltip-bubble__arrow" aria-hidden="true"></span>
        }
      </div>
    }
  `,
})
export class BwTooltipBubbleComponent {
  readonly placement = input<OverlayPlacement>('top');
  readonly tone = input<TooltipBubbleTone>('inverse');
  readonly size = input<BiWorkSize>('md');
  readonly arrow = input(true);
  readonly role = input<TooltipBubbleRole>('tooltip');
  readonly anchor = input<Element | ElementRef<Element> | VirtualAnchorPoint | null | undefined>(
    undefined,
  );
  readonly open = model(true);
  readonly offset = input(8);
  readonly closeOnOutsideClick = input(false);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly closed = output<void>();

  protected readonly bubbleClass = computed(() => getTooltipBubbleClasses(this.extraClass()));
}
