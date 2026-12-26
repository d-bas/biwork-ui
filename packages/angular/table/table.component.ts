import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getTableClasses,
  getTableWrapClasses,
  type TableDensity,
  type TableVariant,
} from '@biwork/core';
import { BwLoadingComponent } from '@biwork/angular/loading';

@Component({
  selector: 'bw-table',
  standalone: true,
  imports: [BwLoadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="wrapClass()"
      [attr.data-variant]="variant()"
      [style.max-height]="maxHeightCss()"
    >
      <table
        [class]="tableClass()"
        [attr.data-variant]="variant()"
        [attr.data-density]="density()"
        [attr.data-striped]="striped() ? 'true' : null"
        [attr.data-hoverable]="hoverable() ? 'true' : null"
        [attr.data-sticky-header]="stickyHeader() ? 'true' : null"
      >
        <ng-content />
      </table>

      @if (loading()) {
        <div class="bw-table__loading-overlay" aria-live="polite" aria-busy="true">
          <bw-loading size="md" />
        </div>
      }
    </div>
  `,
})
export class BwTableComponent {
  readonly variant = input<TableVariant>('default');
  readonly density = input<TableDensity>('normal');
  readonly striped = input(false);
  readonly hoverable = input(true);
  readonly stickyHeader = input(false);
  readonly maxHeight = input<number | string | undefined>(undefined);
  readonly loading = input(false);
  readonly containerClassName = input('');
  readonly className = input('');

  protected readonly wrapClass = computed(() => getTableWrapClasses(this.containerClassName()));
  protected readonly tableClass = computed(() => getTableClasses(this.className()));
  protected readonly maxHeightCss = computed(() => {
    const val = this.maxHeight();
    if (val === undefined) return null;
    return typeof val === 'number' ? `${val}px` : val;
  });
}
