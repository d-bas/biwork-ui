import { cn } from '../../utils/index.js';

export type PaginationVariant = 'default' | 'soft' | 'ghost';
export type PaginationColor = 'primary' | 'neutral';
export type PaginationToken = number | 'ellipsis';

export interface PaginationRangeOptions {
  page: number;
  totalPages: number;
  siblingCount?: number;
  boundaryCount?: number;
}

export function getPaginationClasses(extraClass?: string): string {
  return cn('bw-pagination', extraClass);
}

export function clampPage(page: number, totalPages: number): number {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  return Math.max(1, Math.min(safeTotal, Math.floor(page || 1)));
}

export function getPaginationSummary(
  page: number,
  pageSize: number,
  totalItems: number,
): { from: number; to: number; totalPages: number } {
  const safeSize = Math.max(1, Math.floor(pageSize || 1));
  const safeTotal = Math.max(0, Math.floor(totalItems || 0));
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeSize));
  if (safeTotal === 0) {
    return { from: 0, to: 0, totalPages: 1 };
  }
  const current = clampPage(page, totalPages);
  const from = (current - 1) * safeSize + 1;
  const to = Math.min(safeTotal, current * safeSize);
  return { from, to, totalPages };
}

export function getPaginationRange({
  page,
  totalPages,
  siblingCount = 1,
  boundaryCount = 1,
}: PaginationRangeOptions): PaginationToken[] {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const current = clampPage(page, safeTotal);

  const range = (start: number, end: number): number[] => {
    const out: number[] = [];
    for (let i = start; i <= end; i += 1) out.push(i);
    return out;
  };

  const totalNumbers = boundaryCount * 2 + siblingCount * 2 + 3;
  if (safeTotal <= totalNumbers) {
    return range(1, safeTotal);
  }

  const startPages = range(1, boundaryCount);
  const endPages = range(safeTotal - boundaryCount + 1, safeTotal);

  const siblingsStart = Math.max(
    Math.min(current - siblingCount, safeTotal - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(current + siblingCount, boundaryCount + siblingCount * 2 + 2),
    safeTotal - boundaryCount - 1,
  );

  const tokens: PaginationToken[] = [...startPages];

  if (siblingsStart > boundaryCount + 2) {
    tokens.push('ellipsis');
  } else if (boundaryCount + 1 < safeTotal - boundaryCount) {
    tokens.push(boundaryCount + 1);
  }

  tokens.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < safeTotal - boundaryCount - 1) {
    tokens.push('ellipsis');
  } else if (safeTotal - boundaryCount > boundaryCount) {
    tokens.push(safeTotal - boundaryCount);
  }

  tokens.push(...endPages);
  return tokens;
}
