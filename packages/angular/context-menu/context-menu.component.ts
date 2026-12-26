import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';
import { type OverlayPlacement, type VirtualAnchorPoint } from '@biwork/core';
import { BwMenuComponent } from '@biwork/angular/menu';

@Component({
  selector: 'bw-context-menu',
  standalone: true,
  imports: [BwMenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bw-context-menu__trigger"
      (contextmenu)="onContextMenu($event)"
      (keydown)="onKeyDown($event)"
    >
      <ng-content select="[bwContextMenuTrigger]" />
    </div>

    <bw-menu
      [(open)]="open"
      [anchor]="anchor()"
      [placement]="placement()"
      [offset]="offset()"
      [minWidth]="minWidth()"
      [className]="className()"
    >
      <ng-content />
    </bw-menu>
  `,
})
export class BwContextMenuComponent {
  readonly open = model(false);
  readonly disabled = input(false);
  readonly placement = input<OverlayPlacement>('bottom-start');
  readonly offset = input(2);
  readonly minWidth = input<string | undefined>(undefined);
  readonly className = input('');

  protected readonly anchor = signal<VirtualAnchorPoint | null>(null);

  protected onContextMenu(event: MouseEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.anchor.set({ x: event.clientX, y: event.clientY });
    this.open.set(true);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      const target = event.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      this.anchor.set({
        x: Math.round(rect.left + rect.width / 2),
        y: Math.round(rect.top + rect.height / 2),
      });
      this.open.set(true);
    }
  }
}
