export interface VirtualWindowInput {
  totalCount: number;
  itemHeight: number;
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
}

export interface VirtualWindow {
  startIndex: number;
  endIndex: number;
  offsetTop: number;
  totalHeight: number;
}

/**
 * Pure windowing calculation for fixed-height virtualized lists, tables,
 * and dropdown option panels.
 */
export function computeVirtualWindow(input: VirtualWindowInput): VirtualWindow {
  const { totalCount, itemHeight, viewportHeight, scrollTop, overscan = 4 } = input;
  if (totalCount <= 0 || itemHeight <= 0) {
    return { startIndex: 0, endIndex: 0, offsetTop: 0, totalHeight: 0 };
  }

  const totalHeight = totalCount * itemHeight;
  const clampedScrollTop = Math.max(0, Math.min(scrollTop, Math.max(0, totalHeight - viewportHeight)));
  const visibleStart = Math.floor(clampedScrollTop / itemHeight);
  const visibleCount = Math.ceil(Math.max(0, viewportHeight) / itemHeight);

  const startIndex = Math.max(0, visibleStart - overscan);
  const endIndex = Math.min(totalCount, visibleStart + visibleCount + overscan);

  return {
    startIndex,
    endIndex,
    offsetTop: startIndex * itemHeight,
    totalHeight,
  };
}

export interface LoadMoreCheckInput {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
  threshold?: number;
  hasMore?: boolean;
  loading?: boolean;
}

/**
 * Determines whether the scroll container is close enough to the bottom
 * to trigger lazy/infinite loading of the next page.
 */
export function shouldLoadMore(input: LoadMoreCheckInput): boolean {
  const {
    scrollTop,
    clientHeight,
    scrollHeight,
    threshold = 120,
    hasMore = false,
    loading = false,
  } = input;

  if (!hasMore || loading || scrollHeight <= 0) return false;
  return scrollTop + clientHeight >= scrollHeight - threshold;
}
