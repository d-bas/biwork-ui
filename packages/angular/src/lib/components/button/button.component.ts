import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getButtonClasses,
  type BiWorkSize,
  type ButtonColor,
  type ButtonType,
  type ButtonVariant,
} from '@biwork/core';

@Component({
  selector: 'bw-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
    '[style.width]': 'fullWidth() ? "100%" : null',
    '[style.display]': 'fullWidth() ? "flex" : "inline-flex"',
  },
  template: `
    <button
      [attr.type]="type()"
      [class]="buttonClass()"
      [disabled]="isDisabled()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-busy]="loading() ? 'true' : null"
      [attr.data-variant]="variant()"
      [attr.data-color]="color() || null"
      [attr.data-size]="size()"
      [attr.data-icon-only]="iconOnly() ? 'true' : null"
      [attr.data-loading]="loading() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      @if (loading()) {
        <span class="bw-button__spinner" aria-hidden="true"></span>
      } @else {
        <ng-content select="[bwStartIcon]" />
      }
      <span class="bw-button__content">
        <ng-content />
      </span>
      @if (!loading()) {
        <ng-content select="[bwEndIcon]" />
      }
    </button>
  `,
})
export class BwButtonComponent {
  readonly variant = input<ButtonVariant>('secondary');
  readonly color = input<ButtonColor | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly type = input<ButtonType>('button');
  readonly iconOnly = input(false);
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  protected readonly isDisabled = computed(() => this.disabled() || this.loading());
  protected readonly buttonClass = computed(() => getButtonClasses(this.extraClass()));
}
