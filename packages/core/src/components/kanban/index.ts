export interface KanbanCardMoveEvent {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  newIndex: number;
}

export interface KanbanColumnData {
  id: string;
  title: string;
  wipLimit?: number;
  cardIds: string[];
}

export function moveKanbanCard(
  columns: KanbanColumnData[],
  event: KanbanCardMoveEvent,
): KanbanColumnData[] {
  const { cardId, fromColumnId, toColumnId, newIndex } = event;
  const next = columns.map((col) => ({ ...col, cardIds: [...col.cardIds] }));
  const from = next.find((c) => c.id === fromColumnId);
  const to = next.find((c) => c.id === toColumnId);
  if (!from || !to) return columns;

  const srcIdx = from.cardIds.indexOf(cardId);
  if (srcIdx === -1) return columns;
  from.cardIds.splice(srcIdx, 1);

  const bounded = Math.max(0, Math.min(to.cardIds.length, newIndex));
  to.cardIds.splice(bounded, 0, cardId);
  return next;
}
