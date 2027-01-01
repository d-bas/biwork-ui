import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  formatFilterBarRemoveLabel,
  getFilterBarClasses,
  resolveFilterBarLabels,
  type BiWorkSize,
  type ChipColor,
  type ChipShape,
  type ChipVariant,
  type FilterBarItem,
  type FilterBarLabels,
  type FilterBarSurface,
} from '@biwork/core';
import { Button } from '../button/index.js';
import { Chip } from '../chip/index.js';

export interface FilterBarProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  items: ReadonlyArray<FilterBarItem>;
  onRemove?: (id: string, item: FilterBarItem) => void;
  onClearAll?: () => void;
  showLabel?: boolean;
  showClearAll?: boolean;
  alwaysShowClearAll?: boolean;
  hideWhenEmpty?: boolean;
  surface?: FilterBarSurface;
  size?: BiWorkSize;
  chipVariant?: ChipVariant;
  chipColor?: ChipColor;
  chipShape?: ChipShape;
  labels?: FilterBarLabels;
  end?: ReactNode;
}

export function FilterBar({
  items,
  onRemove,
  onClearAll,
  showLabel = false,
  showClearAll = true,
  alwaysShowClearAll = false,
  hideWhenEmpty = true,
  surface = 'plain',
  size = 'sm',
  chipVariant = 'soft',
  chipColor = 'primary',
  chipShape = 'pill',
  labels,
  end,
  className,
  ...rest
}: FilterBarProps) {
  if (hideWhenEmpty && items.length === 0) {
    return null;
  }

  const resolvedLabels = resolveFilterBarLabels(labels);
  const canClearAll =
    showClearAll && Boolean(onClearAll) && (alwaysShowClearAll ? items.length > 0 : items.length > 1);

  return (
    <div
      {...rest}
      role={rest.role ?? 'region'}
      aria-label={rest['aria-label'] ?? resolvedLabels.title}
      className={getFilterBarClasses(className)}
      data-surface={surface}
      data-size={size}
    >
      {showLabel && <span className="bw-filter-bar__label">{resolvedLabels.title}:</span>}

      <div className="bw-filter-bar__list">
        {items.map((item) => (
          <Chip
            key={item.id}
            size={size}
            variant={item.variant ?? chipVariant}
            color={item.color ?? chipColor}
            shape={chipShape}
            disabled={item.disabled}
            removeLabel={formatFilterBarRemoveLabel(item, resolvedLabels)}
            onRemove={onRemove && !item.disabled ? () => onRemove(item.id, item) : undefined}
          >
            {item.label ? (
              <>
                <span className="bw-filter-bar__item-label">{item.label}</span>
                <span className="bw-filter-bar__item-separator" aria-hidden="true">
                  :
                </span>
              </>
            ) : null}
            <span className="bw-filter-bar__item-value">{item.value}</span>
          </Chip>
        ))}

        {canClearAll && (
          <Button type="button" variant="ghost" size="sm" onClick={onClearAll}>
            {resolvedLabels.clearAll}
          </Button>
        )}
      </div>

      {end != null && end !== false && <div className="bw-filter-bar__end">{end}</div>}
    </div>
  );
}
