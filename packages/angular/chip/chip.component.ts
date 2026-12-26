import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  getChipClasses,
  type BiWorkSize,
  type ChipColor,
  type ChipShape,
  type ChipVariant,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

@Component({
  selector: 'bw-chip',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="chipClass()"
      [attr.role]="isInteractive() ? 'button' : null"
      [attr.tabindex]="isInteractive() ? 0 : null"
      [attr.aria-pressed]="isInteractive() ? selected() : null"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-shape]="shape()"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-clickable]="isInteractive() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      (click)="handleClick($event)"
      (keydown)="handleKeyDown($event)"
    >
      <span class="bw-chip__start"><ng-content select="[bwStart]" /></span>
      <span class="bw-chip__label"><ng-content /></span>
      <span class="bw-chip__end"><ng-content select="[bwEnd]" /></span>
      @if (removable()) {
        <bw-close-button
          class="bw-chip__remove"
          size="xs"
          shape="circle"
          tone="inherit"
          [label]="removeLabel()"
          [disabled]="disabled()"
          (clicked)="handleRemove($event)"
        />
      }
    </span>
  `,
})
export class BwChipComponent {
  readonly variant = input<ChipVariant>('soft');
  readonly color = input<ChipColor>('neutral');
  readonly size = input<BiWorkSize>('md');
  readonly shape = input<ChipShape>('pill');
  readonly selected = input(false);
  readonly clickable = input(false);
  readonly disabled = input(false);
  readonly removable = input(false);
  readonly removeLabel = input('Remove');
  readonly className = input('');

  readonly chipClick = output<MouseEvent>();
  readonly removed = output<MouseEvent>();

  protected readonly isInteractive = computed(() => !this.disabled() && this.clickable());
  protected readonly chipClass = computed(() => getChipClasses(this.className()));

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.chipClick.emit(event);
  }

  protected handleKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || !this.isInteractive()) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.chipClick.emit(event as unknown as MouseEvent);
    }
  }

  protected handleRemove(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled()) return;
    this.removed.emit(event);
  }
}
