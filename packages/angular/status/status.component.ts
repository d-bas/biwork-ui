import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getStatusClasses,
  type StatusSize,
  type StatusTone,
  type StatusVariant,
} from '@biwork/core';

@Component({
  selector: 'bw-status',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="statusClass()"
      [attr.data-tone]="tone()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
    >
      <span class="bw-status__icon" aria-hidden="true">
        <ng-content select="[bwStatusIcon]">
          <span class="bw-status__dot" [attr.data-pulse]="pulse() ? 'true' : null"></span>
        </ng-content>
      </span>
      <span class="bw-status__label"><ng-content /></span>
    </span>
  `,
})
export class BwStatusComponent {
  readonly tone = input<StatusTone>('neutral');
  readonly variant = input<StatusVariant>('soft');
  readonly size = input<StatusSize>('md');
  readonly pulse = input(false);
  readonly className = input('');

  protected readonly statusClass = computed(() => getStatusClasses(this.className()));
}
