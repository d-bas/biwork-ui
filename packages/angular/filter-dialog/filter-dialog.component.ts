import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  cloneFilterValues,
  countActiveFilterFields,
  countFilterFieldSelection,
  filterOptionsByQuery,
  getFilterDialogClasses,
  resolveFilterDialogLabels,
  type CalendarLabels,
  type CalendarWeekStart,
  type FilterAttributeCriterion,
  type FilterAttributeDef,
  type FilterAttributeValue,
  type FilterDateRangeValue,
  type FilterDialogLabels,
  type FilterFieldDef,
  type FilterFieldValue,
  type FilterOption,
  type FilterValues,
  type SelectLabels,
  type SelectOption,
} from '@biwork/core';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCheckboxFieldComponent } from '@biwork/angular/checkbox-field';
import { BwDatePickerComponent } from '@biwork/angular/date-picker';
import {
  BwDialogBodyComponent,
  BwDialogComponent,
  BwDialogFooterComponent,
  BwDialogHeaderComponent,
} from '@biwork/angular/dialog';
import { BwElementsGroupComponent } from '@biwork/angular/elements-group';
import { BwEmptyStateComponent } from '@biwork/angular/empty-state';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwListComponent, BwListItemComponent } from '@biwork/angular/list';
import { BwNumberFieldComponent } from '@biwork/angular/number-field';
import { BwSelectFieldComponent } from '@biwork/angular/select-field';

let ngAttrRowCounter = 0;

@Component({
  selector: 'bw-filter-dialog',
  standalone: true,
  imports: [
    BwDialogComponent,
    BwDialogHeaderComponent,
    BwDialogBodyComponent,
    BwDialogFooterComponent,
    BwButtonComponent,
    BwBadgeComponent,
    BwCheckboxFieldComponent,
    BwDatePickerComponent,
    BwElementsGroupComponent,
    BwEmptyStateComponent,
    BwInputFieldComponent,
    BwListComponent,
    BwListItemComponent,
    BwNumberFieldComponent,
    BwSelectFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bw-dialog [(open)]="open" [size]="size()">
      <bw-dialog-header [closable]="true" (closed)="open.set(false)">
        {{ resolvedLabels().title }}
      </bw-dialog-header>
      <bw-dialog-body>
        <div [class]="rootClass()">
          <div class="bw-filter-dialog__body">
            <div class="bw-filter-dialog__sidebar" role="tablist" aria-orientation="vertical">
              @for (field of fields(); track field.id) {
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="activeField()?.id === field.id ? 'true' : 'false'"
                  [attr.data-active]="activeField()?.id === field.id ? 'true' : null"
                  class="bw-filter-dialog__field-btn"
                  (click)="selectField(field.id)"
                >
                  <span class="bw-filter-dialog__field-label">{{ field.label }}</span>
                  @if (fieldCount(field) > 0) {
                    <bw-badge
                      [color]="activeField()?.id === field.id ? 'primary' : 'neutral'"
                      variant="soft"
                      size="sm"
                    >
                      {{ fieldCount(field) }}
                    </bw-badge>
                  }
                </button>
              }
            </div>

            <div class="bw-filter-dialog__editor">
              @if (activeField(); as field) {
                <div class="bw-filter-dialog__editor-header">
                  <h4 class="bw-filter-dialog__editor-title">{{ field.label }}</h4>
                  <div class="bw-filter-dialog__editor-actions">
                    @if (field.type === 'multiselect' && filteredOptions().length > 0) {
                      <bw-button type="button" variant="ghost" size="sm" (click)="selectAll(field)">
                        {{ resolvedLabels().selectAll }}
                      </bw-button>
                    }
                    @if (field.type === 'attributes') {
                      <bw-button
                        type="button"
                        variant="secondary"
                        size="sm"
                        [disabled]="(field.attributes?.length ?? 0) === 0"
                        (click)="addAttrCriterion(field)"
                      >
                        <svg
                          bwStartIcon
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          aria-hidden="true"
                        >
                          <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                        </svg>
                        {{ resolvedLabels().addCondition }}
                      </bw-button>
                    }
                    <bw-button
                      type="button"
                      variant="ghost"
                      size="sm"
                      [disabled]="isClearDisabled(field)"
                      (click)="clearField(field)"
                    >
                      {{ resolvedLabels().clearField }}
                    </bw-button>
                  </div>
                </div>

                @if (field.type === 'multiselect' || field.type === 'select') {
                  <div class="bw-filter-dialog__search">
                    <bw-input-field
                      [fullWidth]="true"
                      size="sm"
                      [placeholder]="field.placeholder ?? resolvedLabels().searchPlaceholder"
                      [value]="searchQuery()"
                      (valueChange)="searchQuery.set($event)"
                    >
                      <svg
                        bwPrefix
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        aria-hidden="true"
                      >
                        <circle cx="10" cy="10" r="7" />
                        <path d="m21 21-6-6" stroke-linecap="round" />
                      </svg>
                    </bw-input-field>
                  </div>

                  <div class="bw-filter-dialog__options">
                    @if (filteredOptions().length === 0) {
                      <bw-empty-state [title]="resolvedLabels().emptyOptions" />
                    } @else {
                      <bw-list variant="bordered" [dividers]="true" size="sm">
                        @for (opt of filteredOptions(); track opt.value) {
                          <bw-list-item
                            [clickable]="true"
                            [selected]="isOptionSelected(field, opt)"
                            [description]="opt.description"
                            (itemClick)="onOptionClick(field, opt)"
                          >
                            @if (field.type === 'multiselect') {
                              <bw-checkbox-field
                                bwStart
                                size="sm"
                                [checked]="isOptionSelected(field, opt)"
                                (checkedChange)="toggleMultiOption(field.id, opt.value, $event)"
                              />
                            }
                            <span class="bw-filter-dialog__option-title">
                              @if (opt.color) {
                                <span
                                  class="bw-filter-dialog__color-dot"
                                  [style.background-color]="opt.color"
                                  aria-hidden="true"
                                ></span>
                              }
                              <span>{{ opt.label }}</span>
                            </span>
                            @if (opt.count !== undefined) {
                              <bw-badge bwEnd color="neutral" variant="soft" size="sm">
                                {{ opt.count }}
                              </bw-badge>
                            }
                          </bw-list-item>
                        }
                      </bw-list>
                    }
                  </div>
                }

                @if (field.type === 'attributes') {
                  <div class="bw-filter-dialog__options">
                    @if (attrCriteria(field.id).length === 0) {
                      <bw-empty-state [title]="resolvedLabels().emptyConditions" />
                    } @else {
                      <div class="bw-filter-dialog__attr-list">
                        @for (row of attrCriteria(field.id); track row.id) {
                          <bw-elements-group [fullWidth]="true" class="bw-filter-dialog__attr-row">
                            <bw-select-field
                              size="sm"
                              [fullWidth]="true"
                              [searchable]="true"
                              [clearable]="false"
                              [labels]="selectLabels()"
                              [placeholder]="resolvedLabels().attributePlaceholder"
                              [options]="attrSelectOptions(field)"
                              [value]="row.attributeId || null"
                              (valueChange)="changeAttrId(field, row.id, $event)"
                            />

                            @switch (findAttr(field, row.attributeId)?.dataType) {
                              @case ('number') {
                                <bw-number-field
                                  size="sm"
                                  [fullWidth]="true"
                                  [clearable]="true"
                                  [placeholder]="resolvedLabels().valuePlaceholder"
                                  [value]="attrNumberValue(row)"
                                  (valueChange)="changeAttrValue(field.id, row.id, $event)"
                                />
                              }
                              @case ('boolean') {
                                <bw-select-field
                                  size="sm"
                                  [fullWidth]="true"
                                  [clearable]="true"
                                  [labels]="selectLabels()"
                                  [placeholder]="resolvedLabels().any"
                                  [options]="booleanOptions()"
                                  [value]="attrBoolStringValue(row)"
                                  (valueChange)="changeAttrBool(field.id, row.id, $event)"
                                />
                              }
                              @case ('date') {
                                <bw-date-picker
                                  size="sm"
                                  [fullWidth]="true"
                                  [clearable]="true"
                                  [locale]="calendarLocale()"
                                  [weekStartsOn]="calendarWeekStartsOn()"
                                  [labels]="calendarLabels()"
                                  [value]="attrStringValue(row)"
                                  (valueChange)="changeAttrValue(field.id, row.id, $event)"
                                />
                              }
                              @case ('select') {
                                <bw-select-field
                                  size="sm"
                                  [fullWidth]="true"
                                  [clearable]="true"
                                  [labels]="selectLabels()"
                                  [placeholder]="resolvedLabels().valuePlaceholder"
                                  [options]="attrOptions(field, row.attributeId)"
                                  [value]="attrStringValue(row)"
                                  (valueChange)="changeAttrValue(field.id, row.id, $event)"
                                />
                              }
                              @case ('multiselect') {
                                <bw-select-field
                                  size="sm"
                                  [fullWidth]="true"
                                  [multiple]="true"
                                  [clearable]="true"
                                  [labels]="selectLabels()"
                                  [placeholder]="resolvedLabels().valuePlaceholder"
                                  [options]="attrOptions(field, row.attributeId)"
                                  [values]="attrStringArrayValue(row)"
                                  (valuesChange)="changeAttrValue(field.id, row.id, $event)"
                                />
                              }
                              @default {
                                <bw-input-field
                                  size="sm"
                                  [fullWidth]="true"
                                  [placeholder]="resolvedLabels().valuePlaceholder"
                                  [value]="attrStringValue(row) ?? ''"
                                  (valueChange)="changeAttrValue(field.id, row.id, $event)"
                                />
                              }
                            }

                            <bw-button
                              type="button"
                              variant="secondary"
                              size="sm"
                              [iconOnly]="true"
                              [ariaLabel]="resolvedLabels().removeCondition"
                              (click)="removeAttrCriterion(field.id, row.id)"
                            >
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                aria-hidden="true"
                              >
                                <path d="M18 6 6 18M6 6l12 12" stroke-linecap="round" />
                              </svg>
                            </bw-button>
                          </bw-elements-group>
                        }
                      </div>
                    }
                  </div>
                }

                @if (field.type === 'text') {
                  <bw-input-field
                    [fullWidth]="true"
                    [placeholder]="field.placeholder"
                    [value]="textValue(field.id)"
                    (valueChange)="setFieldValue(field.id, $event)"
                  />
                }

                @if (field.type === 'boolean') {
                  <bw-list variant="bordered" [dividers]="true" size="sm">
                    <bw-list-item
                      [clickable]="true"
                      [selected]="booleanValue(field.id) === null"
                      [title]="resolvedLabels().any"
                      (itemClick)="setFieldValue(field.id, null)"
                    />
                    <bw-list-item
                      [clickable]="true"
                      [selected]="booleanValue(field.id) === true"
                      [title]="resolvedLabels().yes"
                      (itemClick)="setFieldValue(field.id, true)"
                    />
                    <bw-list-item
                      [clickable]="true"
                      [selected]="booleanValue(field.id) === false"
                      [title]="resolvedLabels().no"
                      (itemClick)="setFieldValue(field.id, false)"
                    />
                  </bw-list>
                }

                @if (field.type === 'date-range') {
                  <div class="bw-filter-dialog__date-grid">
                    <bw-date-picker
                      [label]="resolvedLabels().dateFrom"
                      [fullWidth]="true"
                      [clearable]="true"
                      [locale]="calendarLocale()"
                      [weekStartsOn]="calendarWeekStartsOn()"
                      [labels]="calendarLabels()"
                      [value]="dateRangeValue(field.id).from ?? null"
                      (valueChange)="setDatePart(field.id, 'from', $event)"
                    />
                    <bw-date-picker
                      [label]="resolvedLabels().dateTo"
                      [fullWidth]="true"
                      [clearable]="true"
                      [locale]="calendarLocale()"
                      [weekStartsOn]="calendarWeekStartsOn()"
                      [labels]="calendarLabels()"
                      [value]="dateRangeValue(field.id).to ?? null"
                      (valueChange)="setDatePart(field.id, 'to', $event)"
                    />
                  </div>
                }
              }
            </div>
          </div>
        </div>
      </bw-dialog-body>
      <bw-dialog-footer>
        <div class="bw-filter-dialog__footer">
          <bw-button
            type="button"
            variant="ghost"
            size="sm"
            [disabled]="totalActive() === 0"
            (click)="onResetAll()"
          >
            {{ resolvedLabels().resetAll }}
          </bw-button>
          <div class="bw-filter-dialog__footer-end">
            <bw-button type="button" variant="secondary" (click)="open.set(false)">
              {{ resolvedLabels().cancel }}
            </bw-button>
            <bw-button type="button" variant="primary" (click)="onApply()">
              {{ resolvedLabels().apply }}
            </bw-button>
          </div>
        </div>
      </bw-dialog-footer>
    </bw-dialog>
  `,
})
export class BwFilterDialogComponent {
  readonly open = model(false);
  readonly fields = input<ReadonlyArray<FilterFieldDef>>([]);
  readonly values = input<FilterValues>({});
  readonly labels = input<FilterDialogLabels | undefined>(undefined);
  readonly calendarLocale = input('en-US');
  readonly calendarWeekStartsOn = input<CalendarWeekStart>(1);
  readonly calendarLabels = input<CalendarLabels | undefined>(undefined);
  readonly selectLabels = input<SelectLabels | undefined>(undefined);
  readonly size = input<'md' | 'lg' | 'xl'>('lg');
  readonly className = input('');

  readonly apply = output<FilterValues>();
  readonly resetAll = output<void>();

  protected readonly draft = signal<FilterValues>({});
  protected readonly activeFieldId = signal('');
  protected readonly searchQuery = signal('');

  protected readonly resolvedLabels = computed(() => resolveFilterDialogLabels(this.labels()));
  protected readonly rootClass = computed(() => getFilterDialogClasses(this.className()));
  protected readonly booleanOptions = computed<SelectOption<string>[]>(() => [
    { value: 'true', label: this.resolvedLabels().yes },
    { value: 'false', label: this.resolvedLabels().no },
  ]);
  protected readonly activeField = computed(() => {
    const list = this.fields();
    const id = this.activeFieldId();
    return list.find((f) => f.id === id) ?? list[0] ?? null;
  });
  protected readonly filteredOptions = computed(() => {
    const field = this.activeField();
    return field ? filterOptionsByQuery(field.options, this.searchQuery()) : [];
  });
  protected readonly totalActive = computed(() =>
    countActiveFilterFields(this.fields(), this.draft()),
  );

  constructor() {
    effect(() => {
      if (this.open()) {
        this.draft.set(cloneFilterValues(this.values()));
        this.searchQuery.set('');
        const list = this.fields();
        const cur = this.activeFieldId();
        if (!cur || !list.some((f) => f.id === cur)) {
          this.activeFieldId.set(list[0]?.id ?? '');
        }
      }
    });
  }

  protected selectField(id: string): void {
    this.activeFieldId.set(id);
    this.searchQuery.set('');
  }

  protected fieldCount(field: FilterFieldDef): number {
    return countFilterFieldSelection(field, this.draft()[field.id]);
  }

  protected isClearDisabled(field: FilterFieldDef): boolean {
    if (field.type === 'attributes') {
      return this.attrCriteria(field.id).length === 0;
    }
    return this.fieldCount(field) === 0;
  }

  protected setFieldValue(fieldId: string, nextVal: FilterFieldValue): void {
    this.draft.update((prev) => ({ ...prev, [fieldId]: nextVal }));
  }

  protected clearField(field: FilterFieldDef): void {
    if (field.type === 'multiselect' || field.type === 'attributes') {
      this.setFieldValue(field.id, []);
    } else if (field.type === 'date-range') {
      this.setFieldValue(field.id, { from: null, to: null });
    } else {
      this.setFieldValue(field.id, null);
    }
  }

  protected selectAll(field: FilterFieldDef): void {
    const current = Array.isArray(this.draft()[field.id])
      ? ([...(this.draft()[field.id] as string[])] as string[])
      : [];
    const merged = Array.from(
      new Set([...current, ...this.filteredOptions().map((o) => o.value)]),
    );
    this.setFieldValue(field.id, merged);
  }

  protected isOptionSelected(field: FilterFieldDef, opt: FilterOption): boolean {
    const raw = this.draft()[field.id];
    if (field.type === 'multiselect') {
      return Array.isArray(raw) && raw.includes(opt.value);
    }
    return raw === opt.value;
  }

  protected onOptionClick(field: FilterFieldDef, opt: FilterOption): void {
    if (field.type === 'multiselect') {
      this.toggleMultiOption(field.id, opt.value, !this.isOptionSelected(field, opt));
    } else {
      this.setFieldValue(field.id, this.isOptionSelected(field, opt) ? null : opt.value);
    }
  }

  protected toggleMultiOption(fieldId: string, optValue: string, checked: boolean): void {
    const current = Array.isArray(this.draft()[fieldId])
      ? (this.draft()[fieldId] as string[])
      : [];
    const next = checked
      ? Array.from(new Set([...current, optValue]))
      : current.filter((v) => v !== optValue);
    this.setFieldValue(fieldId, next);
  }

  protected attrCriteria(fieldId: string): FilterAttributeCriterion[] {
    const raw = this.draft()[fieldId];
    return Array.isArray(raw) ? (raw as FilterAttributeCriterion[]) : [];
  }

  protected addAttrCriterion(field: FilterFieldDef): void {
    const attrs = field.attributes ?? [];
    ngAttrRowCounter += 1;
    const nextRow: FilterAttributeCriterion = {
      id: `attr-row-${Date.now()}-${ngAttrRowCounter}`,
      attributeId: attrs[0]?.id ?? '',
      value: attrs[0]?.dataType === 'multiselect' ? [] : null,
    };
    this.setFieldValue(field.id, [...this.attrCriteria(field.id), nextRow]);
  }

  protected findAttr(field: FilterFieldDef, attrId: string): FilterAttributeDef | undefined {
    return (field.attributes ?? []).find((a) => a.id === attrId);
  }

  protected attrSelectOptions(field: FilterFieldDef): SelectOption<string>[] {
    return (field.attributes ?? []).map((a) => ({
      value: a.id,
      label: a.groupLabel ? `${a.groupLabel} · ${a.label}` : a.label,
    }));
  }

  protected attrOptions(field: FilterFieldDef, attrId: string): SelectOption<string>[] {
    return (this.findAttr(field, attrId)?.options ?? []).map((o) => ({
      value: o.value,
      label: o.label,
    }));
  }

  protected changeAttrId(field: FilterFieldDef, rowId: string, attrId: string | null): void {
    const nextAttr = attrId ? this.findAttr(field, attrId) : undefined;
    const nextValue: FilterAttributeValue = nextAttr?.dataType === 'multiselect' ? [] : null;
    this.setFieldValue(
      field.id,
      this.attrCriteria(field.id).map((r) =>
        r.id === rowId ? { ...r, attributeId: attrId ?? '', value: nextValue } : r,
      ),
    );
  }

  protected changeAttrValue(fieldId: string, rowId: string, value: FilterAttributeValue): void {
    this.setFieldValue(
      fieldId,
      this.attrCriteria(fieldId).map((r) => (r.id === rowId ? { ...r, value } : r)),
    );
  }

  protected changeAttrBool(fieldId: string, rowId: string, raw: string | null): void {
    this.changeAttrValue(fieldId, rowId, raw === 'true' ? true : raw === 'false' ? false : null);
  }

  protected attrStringValue(row: FilterAttributeCriterion): string | null {
    return typeof row.value === 'string' ? row.value : null;
  }

  protected attrNumberValue(row: FilterAttributeCriterion): number | null {
    return typeof row.value === 'number' ? row.value : null;
  }

  protected attrBoolStringValue(row: FilterAttributeCriterion): string | null {
    return typeof row.value === 'boolean' ? String(row.value) : null;
  }

  protected attrStringArrayValue(row: FilterAttributeCriterion): string[] {
    return Array.isArray(row.value) ? [...row.value] : [];
  }

  protected removeAttrCriterion(fieldId: string, rowId: string): void {
    this.setFieldValue(
      fieldId,
      this.attrCriteria(fieldId).filter((r) => r.id !== rowId),
    );
  }

  protected textValue(fieldId: string): string {
    const raw = this.draft()[fieldId];
    return typeof raw === 'string' ? raw : '';
  }

  protected booleanValue(fieldId: string): boolean | null {
    const raw = this.draft()[fieldId];
    return typeof raw === 'boolean' ? raw : null;
  }

  protected dateRangeValue(fieldId: string): FilterDateRangeValue {
    const raw = this.draft()[fieldId];
    return raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as FilterDateRangeValue)
      : {};
  }

  protected setDatePart(fieldId: string, part: 'from' | 'to', value: string | null): void {
    const prev = this.dateRangeValue(fieldId);
    this.setFieldValue(fieldId, { ...prev, [part]: value });
  }

  protected onResetAll(): void {
    const cleared: FilterValues = {};
    for (const f of this.fields()) {
      cleared[f.id] =
        f.type === 'multiselect' || f.type === 'attributes'
          ? []
          : f.type === 'date-range'
            ? { from: null, to: null }
            : null;
    }
    this.draft.set(cleared);
    this.resetAll.emit();
  }

  protected onApply(): void {
    this.apply.emit(cloneFilterValues(this.draft()));
    this.open.set(false);
  }
}
