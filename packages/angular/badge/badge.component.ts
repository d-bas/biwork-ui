import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  formatBadgeCount,
  getBadgeAnchorClasses,
  getBadgeClasses,
  type BadgeAnchorPosition,
  type BadgeColor,
  type BadgeShape,
  type BadgeVariant,
  type BiWorkSize,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

@Component({
  selector: 'bw-badge',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="badgeClass()"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-shape]="shape()"
    >
      @if (dot()) {
        <span class="bw-badge__dot" aria-hidden="true"></span>
      }
      <ng-content select="[bwStartIcon]" />
      <span class="bw-badge__label"><ng-content /></span>
      <ng-content select="[bwEndIcon]" />
      @if (removable()) {
        <bw-close-button
          class="bw-badge__remove"
          size="xs"
          shape="circle"
          tone="inherit"
          [label]="removeLabel()"
          (clicked)="onRemove($event)"
        />
      }
    </span>
  `,
})
export class BwBadgeComponent {
  readonly variant = input<BadgeVariant>('soft');
  readonly color = input<BadgeColor>('primary');
  readonly size = input<BiWorkSize>('md');
  readonly shape = input<BadgeShape>('rounded');
  readonly dot = input(false);
  readonly removable = input(false);
  readonly removeLabel = input('Remove');
  readonly className = input('');

  readonly removed = output<MouseEvent>();

  protected readonly badgeClass = computed(() => getBadgeClasses(this.className()));

  protected onRemove(event: MouseEvent): void {
    event.stopPropagation();
    this.removed.emit(event);
  }
}

@Component({
  selector: 'bw-badge-anchor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="anchorClass()">
      <ng-content />
      @if (shouldShow()) {
        <span
          class="bw-badge-anchor__badge"
          [attr.data-color]="color()"
          [attr.data-position]="position()"
          [attr.data-dot]="dot() ? 'true' : null"
        >
          @if (!dot()) {
            {{ formattedContent() }}
          }
        </span>
      }
    </span>
  `,
})
export class BwBadgeAnchorComponent {
  readonly content = input<number | string | undefined>(undefined);
  readonly max = input(99);
  readonly dot = input(false);
  readonly hideZero = input(true);
  readonly hidden = input(false);
  readonly color = input<BadgeColor>('error');
  readonly position = input<BadgeAnchorPosition>('top-right');
  readonly className = input('');

  protected readonly anchorClass = computed(() => getBadgeAnchorClasses(this.className()));
  protected readonly shouldShow = computed(() => {
    if (this.hidden()) return false;
    const c = this.content();
    if (this.dot()) return true;
    if (this.hideZero() && c === 0) return false;
    return c !== undefined && c !== '';
  });
  protected readonly formattedContent = computed(() => formatBadgeCount(this.content(), this.max()));
}
