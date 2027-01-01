import type { Meta, StoryObj } from '@storybook/angular';
import { BwKanbanBoardComponent, BwKanbanCardComponent, BwKanbanColumnComponent } from './kanban.component';

const meta: Meta<BwKanbanBoardComponent> = {
  title: 'Data Display/Kanban',
  component: BwKanbanBoardComponent,
};

export default meta;
type Story = StoryObj<BwKanbanBoardComponent>;

export const Default: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [BwKanbanColumnComponent, BwKanbanCardComponent],
    },
    template: `
      <bw-kanban-board>
        <bw-kanban-column id="todo" title="To Do" [count]="2">
          <bw-kanban-card id="a" columnId="todo">Task A</bw-kanban-card>
          <bw-kanban-card id="b" columnId="todo">Task B</bw-kanban-card>
        </bw-kanban-column>
        <bw-kanban-column id="done" title="Done" [count]="0"></bw-kanban-column>
      </bw-kanban-board>
    `,
  }),
};
