import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { type KanbanCardMoveEvent } from '@biwork/core';

@Component({
  selector: 'bw-kanban-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-kanban" role="region" aria-label="Kanban board">
      <ng-content />
    </div>
  `,
})
export class BwKanbanBoardComponent {}

@Component({
  selector: 'bw-kanban-column',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      [class]="'bw-kanban__column' + (over() ? ' bw-kanban__column--over' : '')"
      [attr.data-column-id]="id()"
      [attr.aria-label]="title()"
      (dragover)="onDragOver($event)"
      (dragleave)="over.set(false)"
      (drop)="onDrop($event)"
    >
      <header class="bw-kanban__column-header">
        <h3 class="bw-kanban__column-title">{{ title() }}</h3>
        <span
          [class]="
            wipLimit() && count() > wipLimit()!
              ? 'bw-kanban__column-count bw-kanban__column-count--wip-exceeded'
              : 'bw-kanban__column-count'
          "
        >
          {{ wipLimit() ? count() + '/' + wipLimit() : count() }}
        </span>
      </header>
      <div class="bw-kanban__cards">
        @if (count() === 0) {
          <div class="bw-kanban__empty">{{ emptyText() }}</div>
        } @else {
          <ng-content />
        }
      </div>
    </section>
  `,
})
export class BwKanbanColumnComponent {
  readonly id = input.required<string>();
  readonly title = input.required<string>();
  readonly count = input<number>(0);
  readonly wipLimit = input<number | undefined>(undefined);
  readonly emptyText = input<string>('No items');
  readonly cardMove = output<KanbanCardMoveEvent>();

  protected readonly over = signal(false);

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.over.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.over.set(false);
    const cardId = event.dataTransfer?.getData('text/bw-kanban-card');
    const fromColumnId = event.dataTransfer?.getData('text/bw-kanban-col');
    if (cardId && fromColumnId) {
      this.cardMove.emit({
        cardId,
        fromColumnId,
        toColumnId: this.id(),
        newIndex: this.count(),
      });
    }
  }
}

@Component({
  selector: 'bw-kanban-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bw-kanban__card"
      [attr.draggable]="draggable()"
      [attr.data-card-id]="id()"
      (dragstart)="onDragStart($event)"
    >
      <ng-content />
    </div>
  `,
})
export class BwKanbanCardComponent {
  readonly id = input.required<string>();
  readonly columnId = input.required<string>();
  readonly draggable = input<boolean>(true);

  protected onDragStart(event: DragEvent): void {
    event.dataTransfer?.setData('text/bw-kanban-card', this.id());
    event.dataTransfer?.setData('text/bw-kanban-col', this.columnId());
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }
}
