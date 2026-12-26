import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwEmptyStateComponent } from '@biwork/angular/empty-state';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwStatusComponent } from '@biwork/angular/status';
import { BwTableComponent } from './table.component';

const INVOICES = [
  { id: 'INV-1042', client: 'Northwind Labs', status: 'paid', tone: 'success', amount: '$4,250' },
  { id: 'INV-1043', client: 'Acme Corp', status: 'pending', tone: 'warning', amount: '$1,890' },
  { id: 'INV-1044', client: 'Globex Studio', status: 'paid', tone: 'success', amount: '$7,400' },
  { id: 'INV-1045', client: 'Umbrella Health', status: 'overdue', tone: 'error', amount: '$960' },
];

const meta: Meta<BwTableComponent> = {
  title: 'Tables & Scheduling/Table',
  component: BwTableComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTableComponent, BwStatusComponent, BwEmptyStateComponent, BwIconComponent],
    }),
  ],
  args: {
    variant: 'default',
    density: 'normal',
    striped: false,
    hoverable: true,
    stickyHeader: false,
    loading: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'bordered', 'minimal'] },
    density: { control: 'select', options: ['compact', 'normal', 'comfortable'] },
  },
};

export default meta;
type Story = StoryObj<BwTableComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, invoices: INVOICES },
    template: `
      <bw-table
        [variant]="variant"
        [density]="density"
        [striped]="striped"
        [hoverable]="hoverable"
        [stickyHeader]="stickyHeader"
        [loading]="loading"
      >
        <caption>Q4 billing invoices summary</caption>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Client</th>
            <th>Status</th>
            <th data-align="end">Amount</th>
          </tr>
        </thead>
        <tbody>
          @for (inv of invoices; track inv.id) {
            <tr [attr.data-selected]="inv.id === 'INV-1044' ? 'true' : null">
              <td style="font-weight: 500;">{{ inv.id }}</td>
              <td>{{ inv.client }}</td>
              <td><bw-status [tone]="$any(inv.tone)">{{ inv.status }}</bw-status></td>
              <td data-align="end">{{ inv.amount }}</td>
            </tr>
          }
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3">Total</td>
            <td data-align="end">$14,500</td>
          </tr>
        </tfoot>
      </bw-table>
    `,
  }),
};

export const EmptyAndBordered: Story = {
  render: () => ({
    template: `
      <bw-table variant="bordered" density="compact">
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Client</th>
            <th data-align="end">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colspan="3">
              <bw-empty-state
                size="sm"
                title="No invoices yet"
                description="Create your first invoice to see it listed here."
              >
                <bw-icon bwEmptyIcon name="search" />
              </bw-empty-state>
            </td>
          </tr>
        </tbody>
      </bw-table>
    `,
  }),
};
