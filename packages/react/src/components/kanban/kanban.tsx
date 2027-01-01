import { type DragEvent, type ReactNode, useState } from 'react';
import { type KanbanCardMoveEvent } from '@biwork/core';

export interface KanbanBoardProps {
  children: ReactNode;
  className?: string;
}

export function KanbanBoard({ children, className }: KanbanBoardProps) {
  return (
    <div className={className ? `bw-kanban ${className}` : 'bw-kanban'} role="region" aria-label="Kanban board">
      {children}
    </div>
  );
}

export interface KanbanColumnProps {
  id: string;
  title: string;
  count?: number;
  wipLimit?: number;
  emptyText?: string;
  footer?: ReactNode;
  onCardMove?: (event: KanbanCardMoveEvent) => void;
  children?: ReactNode;
  className?: string;
}

export function KanbanColumn({
  id,
  title,
  count = 0,
  wipLimit,
  emptyText = 'No items',
  footer,
  onCardMove,
  children,
  className,
}: KanbanColumnProps) {
  const [over, setOver] = useState(false);
  const exceeded = typeof wipLimit === 'number' && wipLimit > 0 && count > wipLimit;

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!over) setOver(true);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    const cardId = e.dataTransfer.getData('text/bw-kanban-card');
    const fromColumnId = e.dataTransfer.getData('text/bw-kanban-col');
    if (cardId && fromColumnId && onCardMove) {
      onCardMove({ cardId, fromColumnId, toColumnId: id, newIndex: count });
    }
  };

  const classes = ['bw-kanban__column', over ? 'bw-kanban__column--over' : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <section
      className={classes}
      data-column-id={id}
      aria-label={title}
      onDragOver={handleDragOver}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
    >
      <header className="bw-kanban__column-header">
        <h3 className="bw-kanban__column-title">{title}</h3>
        <span
          className={
            exceeded
              ? 'bw-kanban__column-count bw-kanban__column-count--wip-exceeded'
              : 'bw-kanban__column-count'
          }
        >
          {typeof wipLimit === 'number' ? `${count}/${wipLimit}` : count}
        </span>
      </header>
      <div className="bw-kanban__cards">
        {count === 0 ? <div className="bw-kanban__empty">{emptyText}</div> : children}
      </div>
      {footer && <div className="bw-kanban__column-footer">{footer}</div>}
    </section>
  );
}

export interface KanbanCardProps {
  id: string;
  columnId: string;
  draggable?: boolean;
  children: ReactNode;
  className?: string;
}

export function KanbanCard({
  id,
  columnId,
  draggable = true,
  children,
  className,
}: KanbanCardProps) {
  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('text/bw-kanban-card', id);
    e.dataTransfer.setData('text/bw-kanban-col', columnId);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={className ? `bw-kanban__card ${className}` : 'bw-kanban__card'}
      draggable={draggable}
      data-card-id={id}
      onDragStart={handleDragStart}
    >
      {children}
    </div>
  );
}
