import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getStatusDotClasses,
  resolveStatusDotSize,
  type StatusDotSize,
  type StatusDotTone,
} from '@biwork/core';

@Component({
  selector: 'bw-status-dot',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="dotClass()"
      [attr.data-tone]="color() ? null : tone()"
      [attr.data-size]="resolvedSize().dataSize ?? null"
      [attr.data-pulse]="pulse() ? 'true' : null"
      [attr.data-ring]="ring() ? 'true' : null"
      [style.--bw-status-dot-size]="resolvedSize().cssSize ?? null"
      [style.--bw-status-dot-color]="color() || null"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      [attr.aria-hidden]="label() ? null : 'true'"
    ></span>
  `,
})
export class BwStatusDotComponent {
  readonly tone = input<StatusDotTone>('neutral');
  readonly color = input<string | undefined>(undefined);
  readonly size = input<StatusDotSize | number>('md');
  readonly pulse = input(false);
  readonly ring = input(false);
  readonly label = input<string | undefined>(undefined);
  readonly className = input('');

  protected readonly dotClass = computed(() => getStatusDotClasses(this.className()));
  protected readonly resolvedSize = computed(() => resolveStatusDotSize(this.size()));
}
