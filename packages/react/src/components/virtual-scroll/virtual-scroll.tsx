import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
  type UIEvent,
} from 'react';
import { cn, computeVirtualWindow, shouldLoadMore } from '@biwork/core';
import { Loading } from '../loading/index.js';

export interface VirtualScrollProps<T>
  extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'onScroll'> {
  /** Array of currently loaded items. */
  items: ReadonlyArray<T>;
  /** Fixed row height in pixels. */
  itemHeight: number;
  /** Viewport height in pixels (default `280`). */
  height?: number;
  /** Extra rows rendered above and below the visible window (default `4`). */
  overscan?: number;
  /** Renders a single row item. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Stable key extractor for rows (defaults to index). */
  getItemKey?: (item: T, index: number) => string | number;
  /** Enables lazy/infinite loading when scrolling near the bottom. */
  hasMore?: boolean;
  /** Shows loading indicator at the bottom and pauses duplicate `onLoadMore` calls. */
  loading?: boolean;
  /** Distance in pixels from the bottom at which `onLoadMore` triggers (default `120`). */
  loadMoreThreshold?: number;
  /** Called when the user scrolls near the bottom and `hasMore && !loading`. */
  onLoadMore?: () => void;
  /** Optional custom loading footer content. */
  loadingContent?: ReactNode;
  /** Optional empty state when `items.length === 0 && !loading`. */
  emptyContent?: ReactNode;
  /** Optional scroll event callback. */
  onScroll?: (event: UIEvent<HTMLDivElement>) => void;
}

export function VirtualScroll<T>({
  items,
  itemHeight,
  height = 280,
  overscan = 4,
  renderItem,
  getItemKey,
  hasMore = false,
  loading = false,
  loadMoreThreshold = 120,
  onLoadMore,
  loadingContent,
  emptyContent,
  onScroll,
  className,
  style,
  ...rest
}: VirtualScrollProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(height);

  useEffect(() => {
    setViewportHeight(height);
  }, [height]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const nextHeight = entries[0]?.contentRect.height;
      if (nextHeight && nextHeight > 0) {
        setViewportHeight(nextHeight);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const win = useMemo(
    () =>
      computeVirtualWindow({
        totalCount: items.length,
        itemHeight,
        viewportHeight,
        scrollTop,
        overscan,
      }),
    [items.length, itemHeight, viewportHeight, scrollTop, overscan],
  );

  const visibleItems = useMemo(
    () => items.slice(win.startIndex, win.endIndex),
    [items, win.startIndex, win.endIndex],
  );

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    setScrollTop(el.scrollTop);
    onScroll?.(event);

    if (
      onLoadMore &&
      shouldLoadMore({
        scrollTop: el.scrollTop,
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        threshold: loadMoreThreshold,
        hasMore,
        loading,
      })
    ) {
      onLoadMore();
    }
  };

  return (
    <div
      {...rest}
      ref={containerRef}
      className={cn('bw-virtual-scroll', className)}
      style={{ maxHeight: `${height}px`, height: items.length === 0 ? 'auto' : `${height}px`, ...style }}
      onScroll={handleScroll}
    >
      {items.length === 0 && !loading ? (
        emptyContent != null ? (
          emptyContent
        ) : (
          <div className="bw-virtual-scroll__empty">No items</div>
        )
      ) : (
        <div className="bw-virtual-scroll__spacer" style={{ height: `${win.totalHeight}px` }}>
          <div
            className="bw-virtual-scroll__items"
            style={{ transform: `translate3d(0, ${win.offsetTop}px, 0)` }}
          >
            {visibleItems.map((item, offset) => {
              const index = win.startIndex + offset;
              const key = getItemKey ? getItemKey(item, index) : index;
              return (
                <div
                  key={key}
                  className="bw-virtual-scroll__row"
                  style={{ height: `${itemHeight}px` }}
                >
                  {renderItem(item, index)}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loading && (
        <div className="bw-virtual-scroll__loader">
          {loadingContent ?? <Loading variant="spinner" size={18} inline label="Loading..." />}
        </div>
      )}
    </div>
  );
}
