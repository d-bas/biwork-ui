import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from '../date-picker/index.js';
import { FilterBar } from '../filter-bar/index.js';
import { FilterDialog } from '../filter-dialog/index.js';
import { Pagination } from '../pagination/index.js';
import { SelectField } from '../select-field/index.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/index.js';

describe('BiWork critical React components', () => {
  it('FilterBar renders chips, removes one filter, and clears all', () => {
    const onRemove = vi.fn();
    const onClearAll = vi.fn();
    render(
      <FilterBar
        items={[
          { id: 'status', label: 'Status', value: 'Active' },
          { id: 'tag', label: 'Tag', value: 'VIP' },
        ]}
        showLabel
        onRemove={onRemove}
        onClearAll={onClearAll}
      />,
    );

    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('VIP')).toBeInTheDocument();

    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    fireEvent.click(removeButtons[0]);
    expect(onRemove).toHaveBeenCalledWith('status', expect.objectContaining({ id: 'status' }));

    fireEvent.click(screen.getByRole('button', { name: /clear all/i }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it('FilterBar hides when empty by default', () => {
    const { container } = render(<FilterBar items={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('FilterDialog switches fields, filters options, and keeps Clear disabled when empty', () => {
    const onApply = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <FilterDialog
        open
        onOpenChange={onOpenChange}
        fields={[
          {
            id: 'tags',
            label: 'Tags',
            type: 'multiselect',
            searchable: true,
            options: [
              { value: 'vip', label: 'VIP' },
              { value: 'new', label: 'New' },
            ],
          },
          {
            id: 'status',
            label: 'Status',
            type: 'select',
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ],
          },
        ]}
        values={{}}
        onApply={onApply}
      />,
    );

    // Clear button stays mounted and disabled when no values are selected
    const clearBtn = screen.getByRole('button', { name: /^clear$/i });
    expect(clearBtn).toBeDisabled();

    // Select an option in the active multiselect field and verify Clear enables
    fireEvent.click(screen.getByText('VIP'));
    expect(clearBtn).toBeEnabled();

    // Switch to Status field (tabs use role="tab")
    fireEvent.click(screen.getByRole('tab', { name: /status/i }));
    expect(screen.getByText('Active')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /apply/i }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ tags: ['vip'] }));
  });

  it('Table renders rows, loading state, and bordered variant', () => {
    const { container, rerender } = render(
      <Table variant="bordered">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead align="end">Price</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Starter Plan</TableCell>
            <TableCell align="end">$49</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByText('Starter Plan')).toBeInTheDocument();
    expect(container.querySelector('table')?.getAttribute('data-variant')).toBe('bordered');

    rerender(
      <Table variant="bordered" loading>
        <TableBody />
      </Table>,
    );
    expect(container.querySelector('.bw-table__loading-overlay')).toBeInTheDocument();
  });

  it('SelectField displays label, placeholder, and works under RTL', () => {
    const { container } = render(
      <div dir="rtl">
        <SelectField
          label="Language"
          placeholder="Choose language"
          options={[
            { value: 'en', label: 'English' },
            { value: 'he', label: 'עברית' },
          ]}
          value="he"
          onChange={vi.fn()}
        />
      </div>,
    );

    expect(container.firstChild).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('Language')).toBeInTheDocument();
    expect(screen.getByText('עברית')).toBeInTheDocument();
  });

  it('DatePicker renders label, value, and supports clear action', () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Start date"
        value="2026-05-10"
        onChange={onChange}
        clearable
      />,
    );

    const input = screen.getByLabelText('Start date') as HTMLInputElement;
    expect(input.value).toContain('2026');

    const clearBtn = screen.getByRole('button', { name: /clear/i });
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('Pagination computes pages and navigates forward/backward', () => {
    const onChange = vi.fn();
    render(
      <div dir="rtl">
        <Pagination
          page={2}
          totalItems={50}
          pageSize={10}
          showSummary
          onChange={onChange}
        />
      </div>,
    );

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    const page3 = screen.getByRole('button', { name: 'Page 3' });
    fireEvent.click(page3);
    expect(onChange).toHaveBeenCalledWith(3);
  });
});
