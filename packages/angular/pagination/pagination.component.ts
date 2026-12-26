import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import {
  clampPage,
  getPaginationClasses,
  getPaginationRange,
  getPaginationSummary,
  type BiWorkSize,
  type PaginationColor,
  type PaginationVariant,
  type SelectOption,
} from '@biwork/core';
import { BwSelectFieldComponent } from '@biwork/angular/select-field';

@Component({
  selector: 'bw-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwSelectFieldComponent],
  template: `
    <nav
      [attr.aria-label]="ariaLabel()"
      [class]="paginationClass()"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
    >
      @if (showSummary() && summary()) {
        <span class="bw-pagination__summary">
          {{ summary()!.from }}–{{ summary()!.to }} of {{ totalItems() }}
        </span>
      }

      <div class="bw-pagination__controls">
        @if (showFirstLast()) {
          <button
            type="button"
            class="bw-pagination__btn"
            aria-label="First page"
            [disabled]="disabled() || currentPage() <= 1"
            (click)="goTo(1)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }

        <button
          type="button"
          class="bw-pagination__btn"
          aria-label="Previous page"
          [disabled]="disabled() || currentPage() <= 1"
          (click)="goTo(currentPage() - 1)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <path d="m15 18-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        @if (compact()) {
          <span class="bw-pagination__compact-label">
            {{ currentPage() }} / {{ resolvedTotalPages() }}
          </span>
        } @else {
          @for (token of tokens(); track $index) {
            @if (token === 'ellipsis') {
              <span class="bw-pagination__ellipsis" aria-hidden="true">…</span>
            } @else {
              <button
                type="button"
                class="bw-pagination__btn"
                [attr.aria-current]="token === currentPage() ? 'page' : null"
                [attr.aria-label]="'Page ' + token"
                [attr.data-active]="token === currentPage() ? 'true' : null"
                [disabled]="disabled()"
                (click)="goTo(token)"
              >
                {{ token }}
              </button>
            }
          }
        }

        <button
          type="button"
          class="bw-pagination__btn"
          aria-label="Next page"
          [disabled]="disabled() || currentPage() >= resolvedTotalPages()"
          (click)="goTo(currentPage() + 1)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <path d="m9 18 6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        @if (showFirstLast()) {
          <button
            type="button"
            class="bw-pagination__btn"
            aria-label="Last page"
            [disabled]="disabled() || currentPage() >= resolvedTotalPages()"
            (click)="goTo(resolvedTotalPages())"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <path d="m6 17 5-5-5-5M13 17l5-5-5-5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }
      </div>

      @if (showPageSize()) {
        <div class="bw-pagination__page-size">
          <span>Rows:</span>
          <div class="bw-pagination__page-size-select">
            <bw-select-field
              size="sm"
              [clearable]="false"
              [options]="sizeOptions()"
              [value]="pageSize()"
              [disabled]="disabled()"
              (valueChange)="onSizePick($event)"
            />
          </div>
        </div>
      }
    </nav>
  `,
})
export class BwPaginationComponent {
  readonly page = model(1);
  readonly totalPages = input<number | undefined>(undefined);
  readonly totalItems = input<number | undefined>(undefined);
  readonly pageSize = input(10);
  readonly pageSizeOptions = input<ReadonlyArray<number>>([10, 25, 50, 100]);
  readonly showPageSize = input(false);
  readonly showSummary = input(false);
  readonly showFirstLast = input(false);
  readonly compact = input(false);
  readonly siblingCount = input(1);
  readonly boundaryCount = input(1);
  readonly variant = input<PaginationVariant>('default');
  readonly color = input<PaginationColor>('primary');
  readonly size = input<BiWorkSize>('md');
  readonly disabled = input(false);
  readonly ariaLabel = input('Pagination');
  readonly className = input('');

  readonly pageSizeChange = output<number>();

  protected readonly paginationClass = computed(() => getPaginationClasses(this.className()));
  protected readonly summary = computed(() => {
    const total = this.totalItems();
    return total !== undefined ? getPaginationSummary(this.page(), this.pageSize(), total) : null;
  });
  protected readonly resolvedTotalPages = computed(() =>
    Math.max(1, this.totalPages() ?? this.summary()?.totalPages ?? 1),
  );
  protected readonly currentPage = computed(() => clampPage(this.page(), this.resolvedTotalPages()));
  protected readonly tokens = computed(() =>
    getPaginationRange({
      page: this.currentPage(),
      totalPages: this.resolvedTotalPages(),
      siblingCount: this.siblingCount(),
      boundaryCount: this.boundaryCount(),
    }),
  );
  protected readonly sizeOptions = computed<SelectOption<number>[]>(() =>
    this.pageSizeOptions().map((n) => ({ value: n, label: String(n) })),
  );

  protected goTo(next: number): void {
    if (this.disabled()) return;
    const clamped = clampPage(next, this.resolvedTotalPages());
    if (clamped === this.currentPage()) return;
    this.page.set(clamped);
  }

  protected onSizePick(next: number | null): void {
    if (next != null) {
      this.pageSizeChange.emit(next);
    }
  }
}
