import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  formatFilterBarRemoveLabel,
  getFilterBarClasses,
  resolveFilterBarLabels,
  type BiWorkSize,
  type ChipColor,
  type ChipShape,
  type ChipVariant,
  type FilterBarItem,
  type FilterBarLabels,
  type FilterBarSurface,
} from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwChipComponent } from '@biwork/angular/chip';

@Component({
  selector: 'bw-filter-bar',
  standalone: true,
  imports: [BwChipComponent, BwButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!hideWhenEmpty() || items().length > 0) {
      <div
        role="region"
        [attr.aria-label]="ariaLabel() || resolvedLabels().title"
        [class]="barClass()"
        [attr.data-surface]="surface()"
        [attr.data-size]="size()"
      >
        @if (showLabel()) {
          <span class="bw-filter-bar__label">{{ resolvedLabels().title }}:</span>
        }

        <div class="bw-filter-bar__list">
          @for (item of items(); track item.id) {
            <bw-chip
              [size]="size()"
              [variant]="item.variant ?? chipVariant()"
              [color]="item.color ?? chipColor()"
              [shape]="chipShape()"
              [disabled]="!!item.disabled"
              [removable]="removable() && !item.disabled"
              [removeLabel]="getRemoveLabel(item)"
              (removed)="onRemove(item)"
            >
              @if (item.label) {
                <span class="bw-filter-bar__item-label">{{ item.label }}</span>
                <span class="bw-filter-bar__item-separator" aria-hidden="true">:</span>
              }
              <span class="bw-filter-bar__item-value">{{ item.value }}</span>
            </bw-chip>
          }

          @if (canClearAll()) {
            <bw-button type="button" variant="ghost" size="sm" (click)="clearAll.emit()">
              {{ resolvedLabels().clearAll }}
            </bw-button>
          }
        </div>

        <div class="bw-filter-bar__end">
          <ng-content select="[bwEnd]" />
        </div>
      </div>
    }
  `,
})
export class BwFilterBarComponent {
  readonly items = input<ReadonlyArray<FilterBarItem>>([]);
  readonly removable = input(true);
  readonly showLabel = input(false);
  readonly showClearAll = input(true);
  readonly alwaysShowClearAll = input(false);
  readonly hideWhenEmpty = input(true);
  readonly surface = input<FilterBarSurface>('plain');
  readonly size = input<BiWorkSize>('sm');
  readonly chipVariant = input<ChipVariant>('soft');
  readonly chipColor = input<ChipColor>('primary');
  readonly chipShape = input<ChipShape>('pill');
  readonly labels = input<FilterBarLabels | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly className = input('');

  readonly removed = output<FilterBarItem>();
  readonly clearAll = output<void>();

  protected readonly resolvedLabels = computed(() => resolveFilterBarLabels(this.labels()));
  protected readonly barClass = computed(() => getFilterBarClasses(this.className()));
  protected readonly canClearAll = computed(
    () =>
      this.showClearAll() &&
      (this.alwaysShowClearAll() ? this.items().length > 0 : this.items().length > 1),
  );

  protected getRemoveLabel(item: FilterBarItem): string {
    return formatFilterBarRemoveLabel(item, this.resolvedLabels());
  }

  protected onRemove(item: FilterBarItem): void {
    if (item.disabled) return;
    this.removed.emit(item);
  }
}
