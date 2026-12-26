import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  getActionBarClasses,
  type ActionBarPlacement,
  type ActionBarVariant,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwDividerComponent } from '@biwork/angular/divider';

@Component({
  selector: 'bw-action-bar',
  standalone: true,
  imports: [BwCloseButtonComponent, BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isVisible()) {
      <div
        role="region"
        aria-label="Selection actions"
        [class]="barClass()"
        [attr.data-placement]="placement()"
        [attr.data-variant]="variant()"
      >
        @if (selectedCount() !== undefined) {
          <div class="bw-action-bar__summary">
            <span class="bw-action-bar__count">{{ selectedCount() }}</span>
            <span class="bw-action-bar__label">{{ selectionLabel() }}</span>
          </div>
          <bw-divider orientation="vertical" [decorative]="true" class="bw-action-bar__divider" />
        }

        <div class="bw-action-bar__actions">
          <ng-content />
        </div>

        @if (clearable()) {
          <bw-divider orientation="vertical" [decorative]="true" class="bw-action-bar__divider" />
          <bw-close-button
            size="md"
            tone="inherit"
            [label]="clearLabel()"
            [title]="clearLabel()"
            (clicked)="cleared.emit($event)"
          />
        }
      </div>
    }
  `,
})
export class BwActionBarComponent {
  readonly open = input<boolean | undefined>(undefined);
  readonly selectedCount = input<number | undefined>(undefined);
  readonly selectionLabel = input('selected');
  readonly placement = input<ActionBarPlacement>('inline');
  readonly variant = input<ActionBarVariant>('surface');
  readonly clearable = input(true);
  readonly clearLabel = input('Clear selection');
  readonly className = input('');

  readonly cleared = output<MouseEvent>();

  protected readonly barClass = computed(() => getActionBarClasses(this.className()));
  protected readonly isVisible = computed(() => {
    const explicit = this.open();
    if (explicit !== undefined) return explicit;
    const count = this.selectedCount();
    return count !== undefined ? count > 0 : true;
  });
}
