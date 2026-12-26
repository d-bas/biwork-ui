import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getEmptyStateClasses,
  type EmptyStateSize,
  type EmptyStateTone,
  type EmptyStateVariant,
} from '@biwork/core';

@Component({
  selector: 'bw-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="status"
      [class]="rootClass()"
      [attr.data-size]="size()"
      [attr.data-variant]="variant()"
      [attr.data-tone]="tone()"
    >
      <span class="bw-empty-state__icon" aria-hidden="true">
        <ng-content select="[bwEmptyIcon]" />
      </span>

      @if (title() || description()) {
        <div class="bw-empty-state__body">
          @if (title()) {
            <h3 class="bw-empty-state__title">{{ title() }}</h3>
          }
          @if (description()) {
            <p class="bw-empty-state__description">{{ description() }}</p>
          }
        </div>
      }

      <ng-content />

      <div class="bw-empty-state__actions">
        <ng-content select="[bwEmptyActions]" />
      </div>
    </div>
  `,
})
export class BwEmptyStateComponent {
  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly size = input<EmptyStateSize>('md');
  readonly variant = input<EmptyStateVariant>('plain');
  readonly tone = input<EmptyStateTone>('neutral');
  readonly className = input('');

  protected readonly rootClass = computed(() => getEmptyStateClasses(this.className()));
}
