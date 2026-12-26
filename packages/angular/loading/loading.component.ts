import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn, type LoadingSize, type LoadingVariant } from '@biwork/core';

@Component({
  selector: 'bw-loading',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      [class]="loadingClass()"
      [attr.data-variant]="variant()"
      [attr.data-size]="sizeToken()"
      [attr.data-inline]="inline() ? 'true' : null"
      [attr.data-overlay]="overlay() ? 'true' : null"
      [attr.data-fullscreen]="fullscreen() ? 'true' : null"
      [style.--bw-loader-size]="sizePx()"
      [style.color]="color() || null"
    >
      @if (variant() === 'banter') {
        <div class="bw-banter-loader" aria-hidden="true">
          @for (box of boxes; track box) {
            <div class="bw-banter-loader__box"></div>
          }
        </div>
      } @else {
        <div class="bw-loading__spinner" aria-hidden="true"></div>
      }

      @if (label()) {
        <span class="bw-loading__label">{{ label() }}</span>
      } @else {
        <span class="bw-sr-only">{{ ariaLabel() }}</span>
      }
    </div>
  `,
})
export class BwLoadingComponent {
  readonly variant = input<LoadingVariant>('banter');
  readonly size = input<LoadingSize>('md');
  readonly label = input<string | undefined>(undefined);
  readonly inline = input(false);
  readonly color = input<string | undefined>(undefined);
  readonly overlay = input(false);
  readonly fullscreen = input(false);
  readonly ariaLabel = input('Loading...');
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  protected readonly boxes = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected readonly loadingClass = computed(() => cn('bw-loading', this.extraClass()));
  protected readonly sizeToken = computed(() => (typeof this.size() === 'string' ? this.size() : null));
  protected readonly sizePx = computed(() => {
    const s = this.size();
    return typeof s === 'number' ? `${s}px` : null;
  });
}
