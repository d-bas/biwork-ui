import { useCallback, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../card/index.js';
import { VirtualScroll } from './virtual-scroll.js';

const meta = {
  title: 'Tables & Scheduling/VirtualScroll',
  component: VirtualScroll,
  tags: ['autodocs'],
} satisfies Meta<typeof VirtualScroll<string>>;

export default meta;
type Story = StoryObj;

export const LargePreloadedList: Story = {
  render: () => {
    const items = useMemo(
      () => Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, name: `Question Field #${i + 1}` })),
      [],
    );
    return (
      <div style={{ maxWidth: 440 }}>
        <Card padding="none" variant="dropdown">
          <VirtualScroll
            items={items}
            itemHeight={38}
            height={280}
            getItemKey={(item) => item.id}
            renderItem={(item) => (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: '100%',
                  padding: '0 0.875rem',
                  fontSize: 13,
                  borderBottom: '1px solid var(--bw-color-border-subtle)',
                }}
              >
                <span>{item.name}</span>
                <span style={{ fontSize: 11, color: 'var(--bw-color-foreground-muted)' }}>
                  ID {item.id}
                </span>
              </div>
            )}
          />
        </Card>
      </div>
    );
  },
};

export const InfiniteLazyLoading: Story = {
  render: () => {
    const [items, setItems] = useState(() =>
      Array.from({ length: 25 }, (_, i) => ({ id: i + 1, label: `Loaded row #${i + 1}` })),
    );
    const [loading, setLoading] = useState(false);
    const hasMore = items.length < 150;

    const loadMore = useCallback(() => {
      if (loading || !hasMore) return;
      setLoading(true);
      window.setTimeout(() => {
        setItems((prev) => [
          ...prev,
          ...Array.from({ length: 25 }, (_, i) => ({
            id: prev.length + i + 1,
            label: `Loaded row #${prev.length + i + 1}`,
          })),
        ]);
        setLoading(false);
      }, 650);
    }, [loading, hasMore]);

    return (
      <div style={{ maxWidth: 440 }}>
        <p style={{ margin: '0 0 0.5rem', fontSize: 12, color: 'var(--bw-color-foreground-muted)' }}>
          Loaded {items.length} / 150 items — scroll down to load more.
        </p>
        <Card padding="none" variant="dropdown">
          <VirtualScroll
            items={items}
            itemHeight={38}
            height={260}
            hasMore={hasMore}
            loading={loading}
            onLoadMore={loadMore}
            getItemKey={(item) => item.id}
            renderItem={(item) => (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: '100%',
                  padding: '0 0.875rem',
                  fontSize: 13,
                  borderBottom: '1px solid var(--bw-color-border-subtle)',
                }}
              >
                {item.label}
              </div>
            )}
          />
        </Card>
      </div>
    );
  },
};
