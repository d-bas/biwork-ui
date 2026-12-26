import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  afterNextRender,
  computed,
  contentChild,
  input,
  output,
  signal,
  viewChild,
  DestroyRef,
  inject,
} from '@angular/core';
import { cn, computeVirtualWindow, shouldLoadMore } from '@biwork/core';
import { BwLoadingComponent } from '@biwork/angular/loading';

@Directive({
  selector: '[bwVirtualItem]',
  standalone: true,
})
export class BwVirtualItemDirective {}

@Component({
  selector: 'bw-virtual-scroll',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, BwLoadingComponent],
  template: `
    <div
      #scrollEl
      [class]="containerClass()"
      [style.max-height.px]="height()"
      [style.height]="items().length === 0 ? 'auto' : height() + 'px'"
      (scroll)="onScroll($event)"
    >
      @if (items().length === 0 && !loading()) {
        <div class="bw-virtual-scroll__empty">{{ emptyText() }}</div>
      } @else {
        <div class="bw-virtual-scroll__spacer" [style.height.px]="win().totalHeight">
          <div class="bw-virtual-scroll__items" [style.transform]="offsetTransform()">
            @for (row of visibleRows(); track trackRow($index, row)) {
              <div class="bw-virtual-scroll__row" [style.height.px]="itemHeight()">
                @if (itemTpl(); as tpl) {
                  <ng-container
                    *ngTemplateOutlet="tpl; context: { $implicit: row.item, index: row.index }"
                  />
                }
              </div>
            }
          </div>
        </div>
      }

      @if (loading()) {
        <div class="bw-virtual-scroll__loader">
          <bw-loading variant="spinner" [size]="18" [inline]="true" label="Loading..." />
        </div>
      }
    </div>
  `,
})
export class BwVirtualScrollComponent<T = unknown> {
  private readonly destroyRef = inject(DestroyRef);
  private readonly scrollEl = viewChild<ElementRef<HTMLElement>>('scrollEl');
  protected readonly itemTpl = contentChild(BwVirtualItemDirective, { read: TemplateRef });

  readonly items = input<ReadonlyArray<T>>([]);
  readonly itemHeight = input.required<number>();
  readonly height = input(280);
  readonly overscan = input(4);
  readonly hasMore = input(false);
  readonly loading = input(false);
  readonly loadMoreThreshold = input(120);
  readonly emptyText = input('No items');
  readonly trackByFn = input<((item: T, index: number) => string | number) | undefined>(undefined);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly loadMore = output<void>();

  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(280);
  private resizeObserver: ResizeObserver | null = null;

  protected readonly containerClass = computed(() => cn('bw-virtual-scroll', this.extraClass()));
  protected readonly win = computed(() =>
    computeVirtualWindow({
      totalCount: this.items().length,
      itemHeight: this.itemHeight(),
      viewportHeight: this.viewportHeight() || this.height(),
      scrollTop: this.scrollTop(),
      overscan: this.overscan(),
    }),
  );
  protected readonly offsetTransform = computed(
    () => `translate3d(0, ${this.win().offsetTop}px, 0)`,
  );
  protected readonly visibleRows = computed(() => {
    const all = this.items();
    const { startIndex, endIndex } = this.win();
    const out: Array<{ item: T; index: number }> = [];
    for (let i = startIndex; i < endIndex; i++) {
      out.push({ item: all[i], index: i });
    }
    return out;
  });

  constructor() {
    afterNextRender(() => {
      const el = this.scrollEl()?.nativeElement;
      if (!el) return;
      this.viewportHeight.set(el.clientHeight || this.height());

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver((entries) => {
          const next = entries[0]?.contentRect.height;
          if (next && next > 0) this.viewportHeight.set(next);
        });
        this.resizeObserver.observe(el);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
    });
  }

  protected trackRow(_localIdx: number, row: { item: T; index: number }): string | number {
    const fn = this.trackByFn();
    return fn ? fn(row.item, row.index) : row.index;
  }

  protected onScroll(event: Event): void {
    const el = event.target as HTMLElement;
    this.scrollTop.set(el.scrollTop);

    if (
      shouldLoadMore({
        scrollTop: el.scrollTop,
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        threshold: this.loadMoreThreshold(),
        hasMore: this.hasMore(),
        loading: this.loading(),
      })
    ) {
      this.loadMore.emit();
    }
  }
}
