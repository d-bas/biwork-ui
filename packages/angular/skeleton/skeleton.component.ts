import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn, type SkeletonVariant } from '@biwork/core';

function toCssUnit(value: number | string | undefined): string | null {
  if (value === undefined) return null;
  return typeof value === 'number' ? `${value}px` : value;
}

@Component({
  selector: 'bw-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'text' && lines() > 1) {
      <div
        [class]="linesClass()"
        [style.width]="widthCss()"
        aria-hidden="true"
      >
        @for (line of lineItems(); track line) {
          <div
            class="bw-skeleton"
            data-variant="text"
            [attr.data-animated]="animated() ? 'true' : null"
            [style.height]="heightCss()"
          ></div>
        }
      </div>
    } @else {
      <div
        [class]="skeletonClass()"
        [attr.data-variant]="variant()"
        [attr.data-animated]="animated() ? 'true' : null"
        [style.width]="widthCss()"
        [style.height]="heightCss()"
        [style.border-radius]="radiusCss()"
        aria-hidden="true"
      ></div>
    }
  `,
})
export class BwSkeletonComponent {
  readonly variant = input<SkeletonVariant>('text');
  readonly width = input<number | string | undefined>(undefined);
  readonly height = input<number | string | undefined>(undefined);
  readonly radius = input<number | string | undefined>(undefined);
  readonly lines = input(1);
  readonly animated = input(true);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  protected readonly skeletonClass = computed(() => cn('bw-skeleton', this.extraClass()));
  protected readonly linesClass = computed(() => cn('bw-skeleton-lines', this.extraClass()));
  protected readonly widthCss = computed(() => toCssUnit(this.width()));
  protected readonly heightCss = computed(() => toCssUnit(this.height()));
  protected readonly radiusCss = computed(() => toCssUnit(this.radius()));
  protected readonly lineItems = computed(() =>
    Array.from({ length: Math.max(1, this.lines()) }, (_, i) => i),
  );
}
