import { useEffect, useState } from 'react';
import {
  getDefaultFilterOperator,
  getGridFilterOperators,
  type GridColumnBase,
  type GridFilterOperator,
  type GridFilterValue,
} from '@biwork/core';
import { Button } from '../button/index.js';
import { CheckboxField } from '../checkbox-field/index.js';
import { Popover } from '../popover/index.js';

export interface GridFilterPopoverProps<T> {
  column: GridColumnBase<T>;
  activeFilter?: GridFilterValue;
  onApply: (filter: GridFilterValue | null) => void;
}

export function GridFilterPopover<T>({
  column,
  activeFilter,
  onApply,
}: GridFilterPopoverProps<T>) {
  const filterType = column.filterType ?? 'text';
  const operators = getGridFilterOperators(filterType);

  const [open, setOpen] = useState(false);
  const [operator, setOperator] = useState<GridFilterOperator>(
    activeFilter?.operator ?? getDefaultFilterOperator(filterType),
  );
  const [value, setValue] = useState<string>(
    activeFilter && !Array.isArray(activeFilter.value) ? String(activeFilter.value ?? '') : '',
  );
  const [valueTo, setValueTo] = useState<string>(String(activeFilter?.valueTo ?? ''));
  const [selectedValues, setSelectedValues] = useState<string[]>(
    activeFilter && Array.isArray(activeFilter.value) ? activeFilter.value.map(String) : [],
  );
  const [optionQuery, setOptionQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setOperator(activeFilter?.operator ?? getDefaultFilterOperator(filterType));
    setValue(
      activeFilter && !Array.isArray(activeFilter.value) ? String(activeFilter.value ?? '') : '',
    );
    setValueTo(String(activeFilter?.valueTo ?? ''));
    setSelectedValues(
      activeFilter && Array.isArray(activeFilter.value) ? activeFilter.value.map(String) : [],
    );
    setOptionQuery('');
  }, [open, activeFilter, filterType]);

  const noValueNeeded = operator === 'isEmpty' || operator === 'isNotEmpty';

  const handleApply = () => {
    if (noValueNeeded) {
      onApply({ key: column.key, type: filterType, operator });
      setOpen(false);
      return;
    }

    if (filterType === 'select') {
      onApply(
        selectedValues.length > 0
          ? { key: column.key, type: filterType, operator: 'in', value: selectedValues }
          : null,
      );
      setOpen(false);
      return;
    }

    if (filterType === 'boolean') {
      onApply(
        value === 'true' || value === 'false'
          ? { key: column.key, type: filterType, operator: 'is', value: value === 'true' }
          : null,
      );
      setOpen(false);
      return;
    }

    if (!value.trim()) {
      onApply(null);
      setOpen(false);
      return;
    }

    const parsedValue = filterType === 'number' ? Number(value) : value;
    const parsedTo =
      operator === 'between' && valueTo.trim()
        ? filterType === 'number'
          ? Number(valueTo)
          : valueTo
        : undefined;

    onApply({
      key: column.key,
      type: filterType,
      operator,
      value: parsedValue,
      valueTo: parsedTo,
    });
    setOpen(false);
  };

  const handleClear = () => {
    onApply(null);
    setOpen(false);
  };

  const filteredOptions = (column.filterOptions ?? []).filter((opt) =>
    opt.label.toLowerCase().includes(optionQuery.trim().toLowerCase()),
  );

  const toggleOption = (val: string) => {
    setSelectedValues((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val],
    );
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      placement="bottom-end"
      padding="sm"
      width="17.5rem"
      ariaLabel={`Filter ${column.title}`}
      trigger={
        <button
          type="button"
          className="bw-grid-data__filter-btn"
          data-active={activeFilter ? 'true' : undefined}
          aria-label={`Filter by ${column.title}`}
          title={`Filter by ${column.title}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path
              d="M4 5h16l-6.5 7.5v6l-3-1.5v-4.5L4 5Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      }
    >
      <div className="bw-grid-data__popover-form">
        <p className="bw-grid-data__popover-title">Filter: {column.title}</p>

        {operators.length > 1 && (
          <select
            className="bw-grid-data__field-select"
            value={operator}
            onChange={(e) => setOperator(e.target.value as GridFilterOperator)}
          >
            {operators.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        )}

        {!noValueNeeded && filterType === 'text' && (
          <input
            type="text"
            className="bw-grid-data__field-input"
            placeholder="Enter value..."
            value={value}
            autoFocus
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApply();
            }}
          />
        )}

        {!noValueNeeded && filterType === 'number' && (
          <>
            <input
              type="number"
              className="bw-grid-data__field-input"
              placeholder={operator === 'between' ? 'Min value...' : 'Enter number...'}
              value={value}
              autoFocus
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleApply();
              }}
            />
            {operator === 'between' && (
              <input
                type="number"
                className="bw-grid-data__field-input"
                placeholder="Max value..."
                value={valueTo}
                onChange={(e) => setValueTo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleApply();
                }}
              />
            )}
          </>
        )}

        {!noValueNeeded && (filterType === 'date' || filterType === 'datetime') && (
          <>
            <input
              type={filterType === 'datetime' ? 'datetime-local' : 'date'}
              className="bw-grid-data__field-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            {operator === 'between' && (
              <input
                type={filterType === 'datetime' ? 'datetime-local' : 'date'}
                className="bw-grid-data__field-input"
                value={valueTo}
                onChange={(e) => setValueTo(e.target.value)}
              />
            )}
          </>
        )}

        {filterType === 'boolean' && (
          <select
            className="bw-grid-data__field-select"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          >
            <option value="">Any</option>
            <option value="true">Yes (true)</option>
            <option value="false">No (false)</option>
          </select>
        )}

        {filterType === 'select' && (
          <>
            {(column.filterOptions?.length ?? 0) > 5 && (
              <input
                type="text"
                className="bw-grid-data__field-input"
                placeholder="Search options..."
                value={optionQuery}
                onChange={(e) => setOptionQuery(e.target.value)}
              />
            )}
            <div className="bw-grid-data__popover-options">
              {filteredOptions.map((opt) => (
                <CheckboxField
                  key={opt.value}
                  size="sm"
                  label={opt.label}
                  checked={selectedValues.includes(opt.value)}
                  onChange={() => toggleOption(opt.value)}
                />
              ))}
            </div>
          </>
        )}

        <div className="bw-grid-data__popover-footer">
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear
          </Button>
          <Button variant="primary" size="sm" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </div>
    </Popover>
  );
}
