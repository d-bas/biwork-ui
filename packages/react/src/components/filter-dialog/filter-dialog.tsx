import { useEffect, useMemo, useState } from 'react';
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
  type FilterValues,
  type SelectLabels,
} from '@biwork/core';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { CheckboxField } from '../checkbox-field/index.js';
import { DatePicker } from '../date-picker/index.js';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '../dialog/index.js';
import { ElementsGroup } from '../elements-group/index.js';
import { EmptyState } from '../empty-state/index.js';
import { InputField } from '../input-field/index.js';
import { List, ListItem } from '../list/index.js';
import { NumberField } from '../number-field/index.js';
import { SelectField } from '../select-field/index.js';

export interface FilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fields: ReadonlyArray<FilterFieldDef>;
  values: FilterValues;
  onApply: (nextValues: FilterValues) => void;
  onResetAll?: () => void;
  labels?: FilterDialogLabels;
  calendarLocale?: string;
  calendarWeekStartsOn?: CalendarWeekStart;
  calendarLabels?: CalendarLabels;
  selectLabels?: SelectLabels;
  size?: 'md' | 'lg' | 'xl';
  className?: string;
}

let attrRowCounter = 0;

function nextAttrRowId(): string {
  attrRowCounter += 1;
  return `attr-row-${Date.now()}-${attrRowCounter}`;
}

export function FilterDialog({
  open,
  onOpenChange,
  fields,
  values,
  onApply,
  onResetAll,
  labels,
  calendarLocale = 'en-US',
  calendarWeekStartsOn = 1,
  calendarLabels,
  selectLabels,
  size = 'lg',
  className,
}: FilterDialogProps) {
  const resolved = resolveFilterDialogLabels(labels);
  const [draft, setDraft] = useState<FilterValues>(() => cloneFilterValues(values));
  const [activeFieldId, setActiveFieldId] = useState<string>(() => fields[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(cloneFilterValues(values));
      setSearchQuery('');
      setActiveFieldId((prev) =>
        prev && fields.some((f) => f.id === prev) ? prev : (fields[0]?.id ?? ''),
      );
    }
  }, [fields, open, values]);

  const activeField = useMemo(
    () => fields.find((f) => f.id === activeFieldId) ?? fields[0] ?? null,
    [activeFieldId, fields],
  );

  const filteredOptions = useMemo(
    () => (activeField ? filterOptionsByQuery(activeField.options, searchQuery) : []),
    [activeField, searchQuery],
  );

  const totalActive = useMemo(
    () => countActiveFilterFields(fields, draft),
    [draft, fields],
  );

  const setFieldValue = (fieldId: string, nextVal: FilterFieldValue) => {
    setDraft((prev) => ({ ...prev, [fieldId]: nextVal }));
  };

  const handleClearField = (field: FilterFieldDef) => {
    if (field.type === 'multiselect' || field.type === 'attributes') {
      setFieldValue(field.id, []);
    } else if (field.type === 'date-range') {
      setFieldValue(field.id, { from: null, to: null });
    } else {
      setFieldValue(field.id, null);
    }
  };

  const handleSelectAllOptions = (field: FilterFieldDef) => {
    const visibleVals = filteredOptions.map((o) => o.value);
    const current = Array.isArray(draft[field.id]) ? (draft[field.id] as string[]) : [];
    const next = Array.from(new Set([...current, ...visibleVals]));
    setFieldValue(field.id, next);
  };

  const handleToggleMulti = (fieldId: string, optValue: string, checked: boolean) => {
    const current = Array.isArray(draft[fieldId]) ? (draft[fieldId] as string[]) : [];
    const next = checked
      ? Array.from(new Set([...current, optValue]))
      : current.filter((v) => v !== optValue);
    setFieldValue(fieldId, next);
  };

  const getAttrCriteria = (fieldId: string): FilterAttributeCriterion[] => {
    const raw = draft[fieldId];
    return Array.isArray(raw) ? (raw as FilterAttributeCriterion[]) : [];
  };

  const handleAddAttrCriterion = (field: FilterFieldDef) => {
    const current = getAttrCriteria(field.id);
    const attrs = field.attributes ?? [];
    const nextItem: FilterAttributeCriterion = {
      id: nextAttrRowId(),
      attributeId: attrs[0]?.id ?? '',
      value: attrs[0]?.dataType === 'multiselect' ? [] : null,
    };
    setFieldValue(field.id, [...current, nextItem]);
  };

  const handleChangeAttrId = (
    field: FilterFieldDef,
    rowId: string,
    attributeId: string | null,
  ) => {
    const nextAttr = (field.attributes ?? []).find((a) => a.id === attributeId);
    const nextValue: FilterAttributeValue = nextAttr?.dataType === 'multiselect' ? [] : null;
    const current = getAttrCriteria(field.id);
    setFieldValue(
      field.id,
      current.map((row) =>
        row.id === rowId ? { ...row, attributeId: attributeId ?? '', value: nextValue } : row,
      ),
    );
  };

  const handleChangeAttrValue = (
    fieldId: string,
    rowId: string,
    value: FilterAttributeValue,
  ) => {
    const current = getAttrCriteria(fieldId);
    setFieldValue(
      fieldId,
      current.map((row) => (row.id === rowId ? { ...row, value } : row)),
    );
  };

  const handleRemoveAttrCriterion = (fieldId: string, rowId: string) => {
    const current = getAttrCriteria(fieldId);
    setFieldValue(
      fieldId,
      current.filter((row) => row.id !== rowId),
    );
  };

  const handleResetAll = () => {
    const cleared: FilterValues = {};
    for (const f of fields) {
      cleared[f.id] =
        f.type === 'multiselect' || f.type === 'attributes'
          ? []
          : f.type === 'date-range'
            ? { from: null, to: null }
            : null;
    }
    setDraft(cleared);
    onResetAll?.();
  };

  const handleApply = () => {
    onApply(cloneFilterValues(draft));
    onOpenChange(false);
  };

  const renderAttrValueInput = (
    fieldId: string,
    row: FilterAttributeCriterion,
    attr: FilterAttributeDef | undefined,
  ) => {
    if (!attr) {
      return (
        <InputField
          size="sm"
          fullWidth
          disabled
          placeholder={resolved.valuePlaceholder}
          value=""
        />
      );
    }

    switch (attr.dataType) {
      case 'number':
        return (
          <NumberField
            size="sm"
            fullWidth
            clearable
            suffix={attr.unit || undefined}
            placeholder={resolved.valuePlaceholder}
            value={typeof row.value === 'number' ? row.value : null}
            onChange={(val) => handleChangeAttrValue(fieldId, row.id, val)}
          />
        );
      case 'boolean':
        return (
          <SelectField
            size="sm"
            fullWidth
            clearable
            labels={selectLabels}
            placeholder={resolved.any}
            options={[
              { value: 'true', label: resolved.yes },
              { value: 'false', label: resolved.no },
            ]}
            value={typeof row.value === 'boolean' ? String(row.value) : null}
            onChange={(val) =>
              handleChangeAttrValue(
                fieldId,
                row.id,
                val === 'true' ? true : val === 'false' ? false : null,
              )
            }
          />
        );
      case 'date':
        return (
          <DatePicker
            size="sm"
            fullWidth
            clearable
            locale={calendarLocale}
            weekStartsOn={calendarWeekStartsOn}
            labels={calendarLabels}
            value={typeof row.value === 'string' ? row.value : null}
            onChange={(val) => handleChangeAttrValue(fieldId, row.id, val)}
          />
        );
      case 'select':
        return (
          <SelectField
            size="sm"
            fullWidth
            clearable
            searchable={(attr.options?.length ?? 0) > 6}
            labels={selectLabels}
            placeholder={resolved.valuePlaceholder}
            options={(attr.options ?? []).map((o) => ({ value: o.value, label: o.label }))}
            value={typeof row.value === 'string' ? row.value : null}
            onChange={(val) => handleChangeAttrValue(fieldId, row.id, val)}
          />
        );
      case 'multiselect':
        return (
          <SelectField
            size="sm"
            fullWidth
            multiple
            clearable
            searchable={(attr.options?.length ?? 0) > 6}
            labels={selectLabels}
            placeholder={resolved.valuePlaceholder}
            options={(attr.options ?? []).map((o) => ({ value: o.value, label: o.label }))}
            values={Array.isArray(row.value) ? [...row.value] : []}
            onValuesChange={(vals) => handleChangeAttrValue(fieldId, row.id, vals)}
          />
        );
      case 'text':
      case 'textarea':
      default:
        return (
          <InputField
            size="sm"
            fullWidth
            suffix={attr.unit || undefined}
            placeholder={resolved.valuePlaceholder}
            value={typeof row.value === 'string' ? row.value : ''}
            onChange={(e) => handleChangeAttrValue(fieldId, row.id, e.target.value)}
          />
        );
    }
  };

  const activeFieldCount = activeField
    ? countFilterFieldSelection(activeField, draft[activeField.id])
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size={size}>
      <DialogHeader closable onClose={() => onOpenChange(false)}>
        {resolved.title}
      </DialogHeader>
      <DialogBody>
        <div className={getFilterDialogClasses(className)}>
          <div className="bw-filter-dialog__body">
            {/* Left pane: list of filter fields */}
            <div className="bw-filter-dialog__sidebar" role="tablist" aria-orientation="vertical">
              {fields.map((field) => {
                const count = countFilterFieldSelection(field, draft[field.id]);
                const isActive = activeField?.id === field.id;
                return (
                  <button
                    key={field.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-active={isActive ? 'true' : undefined}
                    className="bw-filter-dialog__field-btn"
                    onClick={() => {
                      setActiveFieldId(field.id);
                      setSearchQuery('');
                    }}
                  >
                    <span className="bw-filter-dialog__field-label">{field.label}</span>
                    {count > 0 && (
                      <Badge color={isActive ? 'primary' : 'neutral'} variant="soft" size="sm">
                        {count}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right pane: editor for selected field */}
            <div className="bw-filter-dialog__editor">
              {activeField && (
                <>
                  <div className="bw-filter-dialog__editor-header">
                    <h4 className="bw-filter-dialog__editor-title">{activeField.label}</h4>
                    <div className="bw-filter-dialog__editor-actions">
                      {activeField.type === 'multiselect' && filteredOptions.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSelectAllOptions(activeField)}
                        >
                          {resolved.selectAll}
                        </Button>
                      )}
                      {activeField.type === 'attributes' && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={(activeField.attributes?.length ?? 0) === 0}
                          startIcon={
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                            </svg>
                          }
                          onClick={() => handleAddAttrCriterion(activeField)}
                        >
                          {resolved.addCondition}
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={
                          activeField.type === 'attributes'
                            ? getAttrCriteria(activeField.id).length === 0
                            : activeFieldCount === 0
                        }
                        onClick={() => handleClearField(activeField)}
                      >
                        {resolved.clearField}
                      </Button>
                    </div>
                  </div>

                  {activeField.type === 'multiselect' && (
                    <>
                      <div className="bw-filter-dialog__search">
                        <InputField
                          fullWidth
                          size="sm"
                          placeholder={activeField.placeholder ?? resolved.searchPlaceholder}
                          prefix={
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <circle cx="10" cy="10" r="7" />
                              <path d="m21 21-6-6" strokeLinecap="round" />
                            </svg>
                          }
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      <div className="bw-filter-dialog__options">
                        {filteredOptions.length === 0 ? (
                          <EmptyState title={resolved.emptyOptions} />
                        ) : (
                          <List variant="bordered" dividers size="sm">
                            {filteredOptions.map((opt) => {
                              const selectedArr = Array.isArray(draft[activeField.id])
                                ? (draft[activeField.id] as string[])
                                : [];
                              const checked = selectedArr.includes(opt.value);
                              return (
                                <ListItem
                                  key={opt.value}
                                  clickable
                                  selected={checked}
                                  onClick={() =>
                                    handleToggleMulti(activeField.id, opt.value, !checked)
                                  }
                                  start={
                                    <CheckboxField
                                      size="sm"
                                      checked={checked}
                                      onChange={(next) =>
                                        handleToggleMulti(activeField.id, opt.value, next)
                                      }
                                    />
                                  }
                                  title={
                                    <span className="bw-filter-dialog__option-title">
                                      {opt.color && (
                                        <span
                                          className="bw-filter-dialog__color-dot"
                                          style={{ backgroundColor: opt.color }}
                                          aria-hidden="true"
                                        />
                                      )}
                                      <span>{opt.label}</span>
                                    </span>
                                  }
                                  description={opt.description}
                                  end={
                                    opt.count !== undefined ? (
                                      <Badge color="neutral" variant="soft" size="sm">
                                        {opt.count}
                                      </Badge>
                                    ) : undefined
                                  }
                                />
                              );
                            })}
                          </List>
                        )}
                      </div>
                    </>
                  )}

                  {activeField.type === 'select' && (
                    <>
                      <div className="bw-filter-dialog__search">
                        <InputField
                          fullWidth
                          size="sm"
                          placeholder={activeField.placeholder ?? resolved.searchPlaceholder}
                          prefix={
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <circle cx="10" cy="10" r="7" />
                              <path d="m21 21-6-6" strokeLinecap="round" />
                            </svg>
                          }
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      <div className="bw-filter-dialog__options">
                        {filteredOptions.length === 0 ? (
                          <EmptyState title={resolved.emptyOptions} />
                        ) : (
                          <List variant="bordered" dividers size="sm">
                            {filteredOptions.map((opt) => {
                              const currentVal =
                                typeof draft[activeField.id] === 'string'
                                  ? (draft[activeField.id] as string)
                                  : null;
                              const isSelected = currentVal === opt.value;
                              return (
                                <ListItem
                                  key={opt.value}
                                  clickable
                                  selected={isSelected}
                                  onClick={() =>
                                    setFieldValue(activeField.id, isSelected ? null : opt.value)
                                  }
                                  title={
                                    <span className="bw-filter-dialog__option-title">
                                      {opt.color && (
                                        <span
                                          className="bw-filter-dialog__color-dot"
                                          style={{ backgroundColor: opt.color }}
                                          aria-hidden="true"
                                        />
                                      )}
                                      <span>{opt.label}</span>
                                    </span>
                                  }
                                  description={opt.description}
                                  end={
                                    opt.count !== undefined ? (
                                      <Badge color="neutral" variant="soft" size="sm">
                                        {opt.count}
                                      </Badge>
                                    ) : undefined
                                  }
                                />
                              );
                            })}
                          </List>
                        )}
                      </div>
                    </>
                  )}

                  {activeField.type === 'attributes' && (
                    <div className="bw-filter-dialog__options">
                      {getAttrCriteria(activeField.id).length === 0 ? (
                        <EmptyState title={resolved.emptyConditions} />
                      ) : (
                        <div className="bw-filter-dialog__attr-list">
                          {getAttrCriteria(activeField.id).map((row) => {
                            const attrs = activeField.attributes ?? [];
                            const attrDef = attrs.find((a) => a.id === row.attributeId);
                            return (
                              <ElementsGroup
                                key={row.id}
                                fullWidth
                                className="bw-filter-dialog__attr-row"
                              >
                                <SelectField
                                  size="sm"
                                  fullWidth
                                  searchable
                                  clearable={false}
                                  labels={selectLabels}
                                  placeholder={resolved.attributePlaceholder}
                                  options={attrs.map((a) => ({
                                    value: a.id,
                                    label: a.groupLabel
                                      ? `${a.groupLabel} · ${a.label}`
                                      : a.label,
                                  }))}
                                  value={row.attributeId || null}
                                  onChange={(nextId) =>
                                    handleChangeAttrId(activeField, row.id, nextId)
                                  }
                                />
                                {renderAttrValueInput(activeField.id, row, attrDef)}
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  iconOnly
                                  title={resolved.removeCondition}
                                  aria-label={resolved.removeCondition}
                                  onClick={() =>
                                    handleRemoveAttrCriterion(activeField.id, row.id)
                                  }
                                >
                                  <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    aria-hidden="true"
                                  >
                                    <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                                  </svg>
                                </Button>
                              </ElementsGroup>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {activeField.type === 'text' && (
                    <InputField
                      fullWidth
                      placeholder={activeField.placeholder}
                      value={
                        typeof draft[activeField.id] === 'string'
                          ? (draft[activeField.id] as string)
                          : ''
                      }
                      onChange={(e) => setFieldValue(activeField.id, e.target.value)}
                    />
                  )}

                  {activeField.type === 'boolean' && (
                    <List variant="bordered" dividers size="sm">
                      {[
                        { val: null as boolean | null, label: resolved.any },
                        { val: true as boolean | null, label: resolved.yes },
                        { val: false as boolean | null, label: resolved.no },
                      ].map((choice) => {
                        const cur =
                          typeof draft[activeField.id] === 'boolean'
                            ? (draft[activeField.id] as boolean)
                            : null;
                        const isSelected = cur === choice.val;
                        return (
                          <ListItem
                            key={String(choice.val)}
                            clickable
                            selected={isSelected}
                            onClick={() => setFieldValue(activeField.id, choice.val)}
                            title={choice.label}
                          />
                        );
                      })}
                    </List>
                  )}

                  {activeField.type === 'date-range' && (
                    <div className="bw-filter-dialog__date-grid">
                      <DatePicker
                        label={resolved.dateFrom}
                        fullWidth
                        clearable
                        locale={calendarLocale}
                        weekStartsOn={calendarWeekStartsOn}
                        labels={calendarLabels}
                        value={
                          ((draft[activeField.id] as FilterDateRangeValue | null)?.from as
                            | string
                            | null) ?? null
                        }
                        onChange={(iso) => {
                          const prev = (draft[activeField.id] as FilterDateRangeValue | null) ?? {};
                          setFieldValue(activeField.id, { ...prev, from: iso });
                        }}
                      />
                      <DatePicker
                        label={resolved.dateTo}
                        fullWidth
                        clearable
                        locale={calendarLocale}
                        weekStartsOn={calendarWeekStartsOn}
                        labels={calendarLabels}
                        value={
                          ((draft[activeField.id] as FilterDateRangeValue | null)?.to as
                            | string
                            | null) ?? null
                        }
                        onChange={(iso) => {
                          const prev = (draft[activeField.id] as FilterDateRangeValue | null) ?? {};
                          setFieldValue(activeField.id, { ...prev, to: iso });
                        }}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </DialogBody>
      <DialogFooter>
        <div className="bw-filter-dialog__footer">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={totalActive === 0}
            onClick={handleResetAll}
          >
            {resolved.resetAll}
          </Button>
          <div className="bw-filter-dialog__footer-end">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {resolved.cancel}
            </Button>
            <Button type="button" variant="primary" onClick={handleApply}>
              {resolved.apply}
            </Button>
          </div>
        </div>
      </DialogFooter>
    </Dialog>
  );
}
