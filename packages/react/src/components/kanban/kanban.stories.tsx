import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { type KanbanColumnData, moveKanbanCard } from '@biwork/core';
import { KanbanBoard, KanbanCard, KanbanColumn } from './kanban.js';

const meta: Meta<typeof KanbanBoard> = {
  title: 'Data Display/Kanban',
  component: KanbanBoard,
};

export default meta;
type Story = StoryObj<typeof KanbanBoard>;

const INITIAL: KanbanColumnData[] = [
  { id: 'todo', title: 'To Do', cardIds: ['Task A', 'Task B'] },
  { id: 'doing', title: 'In Progress', wipLimit: 2, cardIds: ['Task C'] },
  { id: 'done', title: 'Done', cardIds: [] },
];

export const Default: Story = {
  render: () => {
    const [cols, setCols] = useState(INITIAL);
    return (
      <KanbanBoard>
        {cols.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            title={col.title}
            count={col.cardIds.length}
            wipLimit={col.wipLimit}
            onCardMove={(ev) => setCols((prev) => moveKanbanCard(prev, ev))}
          >
            {col.cardIds.map((cardId) => (
              <KanbanCard key={cardId} id={cardId} columnId={col.id}>
                {cardId}
              </KanbanCard>
            ))}
          </KanbanColumn>
        ))}
      </KanbanBoard>
    );
  },
};
