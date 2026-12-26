import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwCardComponent } from '@biwork/angular/card';
import { BwVirtualItemDirective, BwVirtualScrollComponent } from './virtual-scroll.component';

const meta: Meta<BwVirtualScrollComponent> = {
  title: 'Tables & Scheduling/VirtualScroll',
  component: BwVirtualScrollComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwVirtualScrollComponent, BwVirtualItemDirective, BwCardComponent],
    }),
  ],
};

export default meta;
type Story = StoryObj<BwVirtualScrollComponent>;

export const LargePreloadedList: Story = {
  render: () => ({
    props: {
      items: Array.from({ length: 10000 }, (_, i) => ({
        id: i + 1,
        name: `Question Field #${i + 1}`,
      })),
    },
    template: `
      <div style="max-width: 440px;">
        <bw-card padding="none" variant="dropdown">
          <bw-virtual-scroll [items]="items" [itemHeight]="38" [height]="280">
            <ng-template bwVirtualItem let-item>
              <div style="display: flex; align-items: center; justify-content: space-between; height: 100%; padding: 0 0.875rem; font-size: 13px; border-bottom: 1px solid var(--bw-color-border-subtle);">
                <span>{{ item.name }}</span>
                <span style="font-size: 11px; color: var(--bw-color-foreground-muted);">ID {{ item.id }}</span>
              </div>
            </ng-template>
          </bw-virtual-scroll>
        </bw-card>
      </div>
    `,
  }),
};

export const InfiniteLazyLoading: Story = {
  render: () => ({
    props: {
      items: Array.from({ length: 25 }, (_, i) => ({ id: i + 1, label: `Loaded row #${i + 1}` })),
      loading: false,
      get hasMore() {
        return this['items'].length < 150;
      },
      loadMore() {
        if (this['loading'] || !this['hasMore']) return;
        this['loading'] = true;
        setTimeout(() => {
          const base = this['items'].length;
          this['items'] = [
            ...this['items'],
            ...Array.from({ length: 25 }, (_, i) => ({
              id: base + i + 1,
              label: `Loaded row #${base + i + 1}`,
            })),
          ];
          this['loading'] = false;
        }, 650);
      },
    },
    template: `
      <div style="max-width: 440px;">
        <p style="margin: 0 0 0.5rem; font-size: 12px; color: var(--bw-color-foreground-muted);">
          Loaded {{ items.length }} / 150 items — scroll down to load more.
        </p>
        <bw-card padding="none" variant="dropdown">
          <bw-virtual-scroll
            [items]="items"
            [itemHeight]="38"
            [height]="260"
            [hasMore]="hasMore"
            [loading]="loading"
            (loadMore)="loadMore()"
          >
            <ng-template bwVirtualItem let-item>
              <div style="display: flex; align-items: center; height: 100%; padding: 0 0.875rem; font-size: 13px; border-bottom: 1px solid var(--bw-color-border-subtle);">
                {{ item.label }}
              </div>
            </ng-template>
          </bw-virtual-scroll>
        </bw-card>
      </div>
    `,
  }),
};
