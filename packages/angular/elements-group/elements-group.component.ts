import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { getElementsGroupClasses, type ElementsGroupOrientation } from '@biwork/core';

@Component({
  selector: 'bw-elements-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="group"
      [class]="groupClass()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.data-orientation]="orientation()"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwElementsGroupComponent {
  readonly orientation = input<ElementsGroupOrientation>('horizontal');
  readonly fullWidth = input(false);
  readonly ariaLabel = input<string | undefined>(undefined);

  protected readonly groupClass = computed(() => getElementsGroupClasses());
}
