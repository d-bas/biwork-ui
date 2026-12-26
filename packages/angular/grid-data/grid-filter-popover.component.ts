import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  getDefaultFilterOperator,
  getGridFilterOperators,
  type GridColumnBase,
  type GridFilterOperator,
  type GridFilterValue,
} from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCheckboxFieldComponent } from '@biwork/angular/checkbox-field';
import { BwPopoverComponent } from '@biwork/angular/popover';

@Component({
  selector: 'bw-grid-filter-popover',
  standalone: true,
  imports: [BwPopoverComponent, BwButtonComponent, BwCheckboxFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bw-popover
      [(open)]="open"
      placement="bottom-end"
      padding="sm"
      width="17.5rem"
      [ariaLabel]="'Filter ' + column().title"
    >
      <button
        bwPopoverTrigger
        type="button"
        class="bw-grid-data__filter-btn"
        [attr.data-active]="activeFilter() ? 'true' : null"
        [attr.aria-label]="'Filter by ' + column().title"
        [attr.title]="'Filter by ' + column().title"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path
            d="M4 5h16l-6.5 7.5v6l-3-1.5v-4.5L4 5Z"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <div class="bw-grid-data__popover-form">
        <p class="bw-grid-data__popover-title">Filter: {{ column().title }}</p>

        @if (operators().length > 1) {
          <select
            class="bw-grid-data__field-select"
            [value]="operator()"
            (change)="onOperatorChange($event)"
          >
            @for (op of operators(); track op.value) {
              <option [value]="op.value">{{ op.label }}</option>
            }
          </select>
        }

        @if (!noValueNeeded() && filterType() === 'text') {
          <input
            type="text"
            class="bw-grid-data__field-input"
            placeholder="Enter value..."
            [value]="value()"
            (input)="onValueInput($event)"
            (keydown.enter)="apply()"
          />
        }

        @if (!noValueNeeded() && filterType() === 'number') {
          <input
            type="number"
            class="bw-grid-data__field-input"
            [placeholder]="operator() === 'between' ? 'Min value...' : 'Enter number...'"
            [value]="value()"
            (input)="onValueInput($event)"
            (keydown.enter)="apply()"
          />
          @if (operator() === 'between') {
            <input
              type="number"
              class="bw-grid-data__field-input"
              placeholder="Max value..."
              [value]="valueTo()"
              (input)="onValueToInput($event)"
              (keydown.enter)="apply()"
            />
          }
        }

        @if (!noValueNeeded() && (filterType() === 'date' || filterType() === 'datetime')) {
          <input
            [type]="filterType() === 'datetime' ? 'datetime-local' : 'date'"
            class="bw-grid-data__field-input"
            [value]="value()"
            (input)="onValueInput($event)"
          />
          @if (operator() === 'between') {
            <input
              [type]="filterType() === 'datetime' ? 'datetime-local' : 'date'"
              class="bw-grid-data__field-input"
              [value]="valueTo()"
              (input)="onValueToInput($event)"
            />
          }
        }

        @if (filterType() === 'boolean') {
          <select
            class="bw-grid-data__field-select"
            [value]="value()"
            (change)="onValueInput($event)"
          >
            <option value="">Any</option>
            <option value="true">Yes (true)</option>
            <option value="false">No (false)</option>
          </select>
        }

        @if (filterType() === 'select') {
          @if ((column().filterOptions?.length ?? 0) > 5) {
            <input
              type="text"
              class="bw-grid-data__field-input"
              placeholder="Search options..."
              [value]="optionQuery()"
              (input)="onOptionQueryInput($event)"
            />
          }
          <div class="bw-grid-data__popover-options">
            @for (opt of filteredOptions(); track opt.value) {
              <bw-checkbox-field
                size="sm"
                [label]="opt.label"
                [checked]="selectedValues().includes(opt.value)"
                (checkedChange)="toggleOption(opt.value)"
              />
            }
          </div>
        }

        <div class="bw-grid-data__popover-footer">
          <bw-button variant="ghost" size="sm" (clicked)="clear()">Clear</bw-button>
          <bw-button variant="primary" size="sm" (clicked)="apply()">Apply</bw-button>
        </div>
      </div>
    </bw-popover>
  `,
})
export class BwGridFilterPopoverComponent<T> {
  readonly column = input.required<GridColumnBase<T>>();
  readonly activeFilter = input<GridFilterValue | undefined>(undefined);
  readonly filterApply = output<GridFilterValue | null>();

  protected readonly open = signal(false);
  protected readonly operator = signal<GridFilterOperator>('contains');
  protected readonly value = signal('');
  protected readonly valueTo = signal('');
  protected readonly selectedValues = signal<string[]>([]);
  protected readonly optionQuery = signal('');

  protected readonly filterType = computed(() => this.column().filterType ?? 'text');
  protected readonly operators = computed(() => getGridFilterOperators(this.filterType()));
  protected readonly noValueNeeded = computed(
    () => this.operator() === 'isEmpty' || this.operator() === 'isNotEmpty',
  );
  protected readonly filteredOptions = computed(() => {
    const q = this.optionQuery().trim().toLowerCase();
    return (this.column().filterOptions ?? []).filter((o) =>
      o.label.toLowerCase().includes(q),
    );
  });

  constructor() {
    effect(() => {
      if (!this.open()) return;
      const active = this.activeFilter();
      const type = this.filterType();
      this.operator.set(active?.operator ?? getDefaultFilterOperator(type));
      this.value.set(
        active && !Array.isArray(active.value) ? String(active.value ?? '') : '',
      );
      this.valueTo.set(String(active?.valueTo ?? ''));
      this.selectedValues.set(
        active && Array.isArray(active.value) ? active.value.map(String) : [],
      );
      this.optionQuery.set('');
    });
  }

  protected onOperatorChange(event: Event): void {
    this.operator.set((event.target as HTMLSelectElement).value as GridFilterOperator);
  }

  protected onValueInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement | HTMLSelectElement).value);
  }

  protected onValueToInput(event: Event): void {
    this.valueTo.set((event.target as HTMLInputElement).value);
  }

  protected onOptionQueryInput(event: Event): void {
    this.optionQuery.set((event.target as HTMLInputElement).value);
  }

  protected toggleOption(val: string): void {
    this.selectedValues.update((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val],
    );
  }

  protected apply(): void {
    const type = this.filterType();
    const key = this.column().key;
    const op = this.operator();

    if (this.noValueNeeded()) {
      this.filterApply.emit({ key, type, operator: op });
      this.open.set(false);
      return;
    }

    if (type === 'select') {
      const sel = this.selectedValues();
      this.filterApply.emit(sel.length > 0 ? { key, type, operator: 'in', value: sel } : null);
      this.open.set(false);
      return;
    }

    if (type === 'boolean') {
      const v = this.value();
      this.filterApply.emit(
        v === 'true' || v === 'false' ? { key, type, operator: 'is', value: v === 'true' } : null,
      );
      this.open.set(false);
      return;
    }

    const v = this.value().trim();
    if (!v) {
      this.filterApply.emit(null);
      this.open.set(false);
      return;
    }

    const parsedValue = type === 'number' ? Number(v) : v;
    const vt = this.valueTo().trim();
    const parsedTo = op === 'between' && vt ? (type === 'number' ? Number(vt) : vt) : undefined;

    this.filterApply.emit({ key, type, operator: op, value: parsedValue, valueTo: parsedTo });
    this.open.set(false);
  }

  protected clear(): void {
    this.filterApply.emit(null);
    this.open.set(false);
  }
}
