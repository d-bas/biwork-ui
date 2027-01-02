import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  buildSelectRows,
  findNextEnabledRowIndex,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  resolveSelectLabels,
  type BiWorkSize,
  type ChipColor,
  type SelectLabels,
  type SelectOption,
  type SelectRow,
  type SelectSearchMode,
} from '@biwork/core';
import { BwCardComponent } from '@biwork/angular/card';
import { BwChipComponent } from '@biwork/angular/chip';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwListItemComponent, BwListStickyHeaderComponent } from '@biwork/angular/list';
import { BwOverlayComponent } from '@biwork/angular/overlay';
import { BwSkeletonComponent } from '@biwork/angular/skeleton';
import { BwVirtualItemDirective, BwVirtualScrollComponent } from '@biwork/angular/virtual-scroll';

let nextSelectId = 0;

@Component({
  selector: 'bw-select-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BwOverlayComponent,
    BwCardComponent,
    BwChipComponent,
    BwCloseButtonComponent,
    BwInputFieldComponent,
    BwListItemComponent,
    BwListStickyHeaderComponent,
    BwSkeletonComponent,
    BwVirtualScrollComponent,
    BwVirtualItemDirective,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwSelectFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div
      [class]="fieldClass()"
      [attr.data-size]="size()"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      @if (label()) {
        <div class="bw-input-field__label-row">
          <label class="bw-input-field__label" [attr.for]="ids().inputId">{{ label() }}</label>
          @if (required()) {
            <span class="bw-input-field__required" aria-hidden="true">*</span>
          } @else if (optional()) {
            <span class="bw-input-field__optional">{{ optionalText() }}</span>
          }
        </div>
      }

      <div
        #controlEl
        [class]="controlClass()"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.data-open]="open() ? 'true' : null"
        [attr.data-multiple]="multiple() ? 'true' : null"
        [attr.data-auto-grow]="multiple() && autoGrow() ? 'true' : null"
        (click)="toggleOpen()"
        (focusout)="onFocusLeave($event)"
      >
        <span class="bw-input-field__prefix"><ng-content select="[bwPrefix]" /></span>

        @if (multiple()) {
          <div
            #triggerEl
            [id]="ids().inputId"
            role="combobox"
            [attr.tabindex]="isDisabled() ? -1 : 0"
            [attr.aria-expanded]="open()"
            aria-haspopup="listbox"
            [attr.aria-disabled]="isDisabled() ? 'true' : null"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-describedby]="ids().describedBy || null"
            class="bw-select-field__trigger bw-select-field__trigger--multiple"
            (keydown)="onKeyDown($event)"
          >
            @if (selectedOptions().length > 0) {
              <div class="bw-select-field__chips">
                @for (opt of visibleChips(); track opt.value) {
                  <bw-chip
                    [size]="size() === 'lg' ? 'md' : 'sm'"
                    [color]="chipColor()"
                    variant="soft"
                    shape="rounded"
                    [disabled]="isDisabled()"
                    [removable]="!isDisabled()"
                    [removeLabel]="formatRemoveLabel(opt.label)"
                    (removed)="removeChip(opt.value)"
                  >
                    {{ opt.label }}
                  </bw-chip>
                }
                @if (overflowChipCount() > 0) {
                  <bw-chip
                    [size]="size() === 'lg' ? 'md' : 'sm'"
                    color="neutral"
                    variant="soft"
                    shape="rounded"
                  >
                    +{{ overflowChipCount() }}
                  </bw-chip>
                }
              </div>
            } @else {
              <span class="bw-select-field__value bw-select-field__placeholder">
                {{ resolvedPlaceholder() }}
              </span>
            }
          </div>
        } @else {
          <button
            #triggerEl
            [id]="ids().inputId"
            type="button"
            role="combobox"
            [attr.aria-expanded]="open()"
            aria-haspopup="listbox"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-describedby]="ids().describedBy || null"
            [disabled]="isDisabled()"
            class="bw-select-field__trigger"
            (keydown)="onKeyDown($event)"
          >
            <span
              class="bw-select-field__value"
              [class.bw-select-field__placeholder]="!selectedOption()"
            >
              {{ selectedOption()?.label ?? resolvedPlaceholder() }}
            </span>
          </button>
        }

        <span class="bw-select-field__actions">
          @if (clearable() && hasSelection() && !isDisabled()) {
            <bw-close-button
              size="sm"
              [label]="resolvedLabels().clearSelection"
              (clicked)="clearValue($event)"
            />
          }
          <span class="bw-select-field__chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </span>
      </div>

      @if (error()) {
        <p [id]="ids().errorId" class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p [id]="ids().helperId" class="bw-input-field__helper">{{ helperText() }}</p>
      }

      <bw-overlay
        [(open)]="open"
        [anchor]="controlEl"
        placement="bottom-start"
        [offset]="4"
        [matchAnchorWidth]="true"
        layer="dropdown"
        backdrop="none"
        [restoreFocus]="false"
        (closed)="onOverlayClosed()"
      >
        <div
          #dropdownEl
          class="bw-select-dropdown"
          (keydown)="onKeyDown($event)"
          (focusout)="onFocusLeave($event)"
          (pointerdown)="onDropdownPointerDown()"
        >
          <bw-card variant="dropdown" padding="none">
            @if (searchable()) {
              <div class="bw-select-dropdown__search">
                <bw-input-field
                  size="sm"
                  [placeholder]="resolvedSearchPlaceholder()"
                  [value]="query()"
                  (valueChange)="onQueryChange($event)"
                />
              </div>
            }

            @if (loading()) {
              <div class="bw-select-dropdown__skeleton">
                <bw-skeleton variant="text" [lines]="4" />
              </div>
            } @else {
              <bw-virtual-scroll
                [items]="rows()"
                [itemHeight]="itemHeight()"
                [height]="listHeight()"
                [hasMore]="hasMore()"
                [loading]="loadingMore()"
                [emptyText]="resolvedEmptyText()"
                [trackByFn]="trackRow"
                (loadMore)="loadMore.emit()"
              >
                <ng-template bwVirtualItem let-row let-index="index">
                  @if (row.kind === 'group') {
                    <bw-list-sticky [fill]="true">{{ row.label }}</bw-list-sticky>
                  } @else {
                    <bw-list-item
                      role="option"
                      [ariaSelected]="isRowSelected(row.option.value)"
                      [clickable]="true"
                      [fill]="true"
                      [selected]="isRowSelected(row.option.value)"
                      [highlighted]="index === highlightedIndex()"
                      [disabled]="!!row.option.disabled"
                      [title]="row.option.label"
                      (mouseenter)="highlightedIndex.set(index)"
                      (itemClick)="selectRow(row)"
                    >
                      @if (isRowSelected(row.option.value)) {
                        <span bwListEnd class="bw-select-dropdown__check" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="m5 12 5 5L20 7" stroke-linecap="round" stroke-linejoin="round" />
                          </svg>
                        </span>
                      }
                    </bw-list-item>
                  }
                </ng-template>
              </bw-virtual-scroll>
            }
          </bw-card>
        </div>
      </bw-overlay>
    </div>
  `,
})
export class BwSelectFieldComponent<T = string> implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fallbackId = `bw-select-${++nextSelectId}`;
  private readonly controlEl = viewChild<ElementRef<HTMLElement>>('controlEl');
  private readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerEl');
  private readonly dropdownEl = viewChild<ElementRef<HTMLElement>>('dropdownEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly options = input<ReadonlyArray<SelectOption<T>>>([]);
  readonly value = model<T | null>(null);
  readonly multiple = input(false);
  readonly values = model<T[]>([]);
  readonly maxVisibleChips = input<number | undefined>(undefined);
  readonly autoGrow = input(false);
  readonly chipColor = input<ChipColor>('primary');
  readonly closeOnSelect = input<boolean | undefined>(undefined);
  readonly clearable = input(true);
  readonly searchable = input(false);
  readonly searchMode = input<SelectSearchMode>('client');
  readonly searchPlaceholder = input<string | undefined>(undefined);
  readonly searchDebounce = input(250);
  readonly loading = input(false);
  readonly hasMore = input(false);
  readonly loadingMore = input(false);
  readonly itemHeight = input(34);
  readonly maxListHeight = input(240);
  readonly emptyText = input<string | undefined>(undefined);
  readonly labels = input<SelectLabels | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(true);

  readonly searchChange = output<string>();
  readonly loadMore = output<void>();
  readonly selectionChange = output<SelectOption<T> | null>();
  readonly selectionsChange = output<SelectOption<T>[]>();

  protected readonly open = signal(false);
  protected readonly resolvedLabels = computed(() => resolveSelectLabels(this.labels()));
  protected readonly resolvedPlaceholder = computed(
    () => this.placeholder() ?? this.resolvedLabels().placeholder,
  );
  protected readonly resolvedSearchPlaceholder = computed(
    () => this.searchPlaceholder() ?? this.resolvedLabels().searchPlaceholder,
  );
  protected readonly resolvedEmptyText = computed(
    () => this.emptyText() ?? this.resolvedLabels().emptyText,
  );

  protected formatRemoveLabel(label: string): string {
    return this.resolvedLabels().removeOption.replace('{label}', label);
  }
  protected readonly query = signal('');
  protected readonly highlightedIndex = signal(-1);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() =>
    getInputControlClasses('bw-select-field__control'),
  );
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );
  protected readonly selectedOption = computed(
    () => this.options().find((opt) => opt.value === this.value()) ?? null,
  );
  protected readonly selectedOptions = computed(() => {
    const byValue = new Map(this.options().map((opt) => [opt.value, opt]));
    return this.values()
      .map((val) => byValue.get(val))
      .filter((opt): opt is SelectOption<T> => opt !== undefined);
  });
  protected readonly visibleChips = computed(() => {
    const max = this.maxVisibleChips();
    const list = this.selectedOptions();
    return max !== undefined && list.length > max ? list.slice(0, max) : list;
  });
  protected readonly overflowChipCount = computed(() =>
    Math.max(0, this.selectedOptions().length - this.visibleChips().length),
  );
  protected readonly hasSelection = computed(() =>
    this.multiple() ? this.values().length > 0 : this.selectedOption() !== null,
  );
  protected readonly rows = computed(() =>
    buildSelectRows(this.options(), this.query(), this.searchMode()),
  );
  protected readonly listHeight = computed(() =>
    Math.min(this.maxListHeight(), Math.max(this.itemHeight() * 2, this.rows().length * this.itemHeight())),
  );

  protected readonly trackRow = (row: SelectRow<T>) => row.key;

  private searchTimer: ReturnType<typeof setTimeout> | null = null;
  private blurCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private pointerInDropdown = false;
  private onChange: (value: T | T[] | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      if (!this.open()) {
        this.highlightedIndex.set(-1);
        if (this.query()) this.query.set('');
        if (this.blurCloseTimer) {
          clearTimeout(this.blurCloseTimer);
          this.blurCloseTimer = null;
        }
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.searchTimer) clearTimeout(this.searchTimer);
      if (this.blurCloseTimer) clearTimeout(this.blurCloseTimer);
    });
  }

  private isInsideSelect(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) return false;
    return Boolean(
      this.controlEl()?.nativeElement.contains(target) ||
        this.dropdownEl()?.nativeElement.contains(target),
    );
  }

  protected onDropdownPointerDown(): void {
    this.pointerInDropdown = true;
    const reset = () => {
      this.pointerInDropdown = false;
      window.removeEventListener('pointerup', reset);
      window.removeEventListener('pointercancel', reset);
    };
    window.addEventListener('pointerup', reset, { once: true });
    window.addEventListener('pointercancel', reset, { once: true });
  }

  protected onFocusLeave(event: FocusEvent): void {
    if (!this.open()) return;
    if (this.blurCloseTimer) {
      clearTimeout(this.blurCloseTimer);
      this.blurCloseTimer = null;
    }

    const next = event.relatedTarget;
    if (next && this.isInsideSelect(next)) return;
    if (next instanceof Node) {
      this.open.set(false);
      this.onTouched();
      return;
    }

    if (this.pointerInDropdown) return;
    this.blurCloseTimer = setTimeout(() => {
      this.blurCloseTimer = null;
      if (this.pointerInDropdown) return;
      if (this.isInsideSelect(document.activeElement)) return;
      this.open.set(false);
      this.onTouched();
    }, 0);
  }

  protected onOverlayClosed(): void {
    this.onTouched();
    const active = document.activeElement;
    if (active instanceof HTMLElement && this.isInsideSelect(active)) {
      active.blur();
    }
  }

  writeValue(value: T | T[] | null | undefined): void {
    if (this.multiple()) {
      this.values.set(Array.isArray(value) ? value : []);
      return;
    }
    this.value.set((value as T | null | undefined) ?? null);
  }

  registerOnChange(fn: (value: T | T[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected isRowSelected(val: T): boolean {
    return this.multiple() ? this.values().includes(val) : val === this.value();
  }

  private emitValues(next: T[]): void {
    this.values.set(next);
    this.onChange(next);
    this.onTouched();
    const byValue = new Map(this.options().map((opt) => [opt.value, opt]));
    this.selectionsChange.emit(
      next.map((v) => byValue.get(v)).filter((o): o is SelectOption<T> => o !== undefined),
    );
  }

  protected removeChip(val: T): void {
    if (this.isDisabled()) return;
    this.emitValues(this.values().filter((v) => v !== val));
  }

  protected toggleOpen(): void {
    if (this.isDisabled()) return;
    this.open.set(!this.open());
  }

  protected clearValue(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    if (this.multiple()) {
      this.emitValues([]);
    } else {
      this.value.set(null);
      this.onChange(null);
      this.selectionChange.emit(null);
    }
    this.triggerEl()?.nativeElement.focus();
  }

  protected selectRow(row: SelectRow<T>): void {
    if (row.kind !== 'option' || row.option.disabled) return;
    const shouldClose = this.closeOnSelect() ?? !this.multiple();
    if (this.multiple()) {
      const current = this.values();
      const next = current.includes(row.option.value)
        ? current.filter((v) => v !== row.option.value)
        : [...current, row.option.value];
      this.emitValues(next);
      if (shouldClose) {
        this.open.set(false);
        this.triggerEl()?.nativeElement.focus();
      }
      return;
    }
    this.value.set(row.option.value);
    this.onChange(row.option.value);
    this.onTouched();
    this.selectionChange.emit(row.option);
    if (shouldClose) {
      this.open.set(false);
      this.triggerEl()?.nativeElement.focus();
    }
  }

  protected onQueryChange(next: string): void {
    this.query.set(next);
    if (this.searchTimer) clearTimeout(this.searchTimer);

    if (this.searchMode() === 'client') {
      this.searchChange.emit(next);
      return;
    }

    this.searchTimer = setTimeout(() => {
      this.searchChange.emit(next);
    }, this.searchDebounce());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    const list = this.rows();

    if (!this.open()) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        this.open.set(true);
        this.highlightedIndex.set(findNextEnabledRowIndex(list, -1, 1));
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.highlightedIndex.set(findNextEnabledRowIndex(list, this.highlightedIndex(), 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.highlightedIndex.set(findNextEnabledRowIndex(list, this.highlightedIndex(), -1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.highlightedIndex.set(findNextEnabledRowIndex(list, -1, 1));
    } else if (event.key === 'End') {
      event.preventDefault();
      this.highlightedIndex.set(findNextEnabledRowIndex(list, 0, -1));
    } else if (event.key === 'Enter') {
      const idx = this.highlightedIndex();
      if (idx >= 0 && list[idx]) {
        event.preventDefault();
        this.selectRow(list[idx]);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.open.set(false);
      this.triggerEl()?.nativeElement.focus();
    } else if (
      event.key === 'Backspace' &&
      this.multiple() &&
      this.values().length > 0 &&
      event.target === this.triggerEl()?.nativeElement
    ) {
      event.preventDefault();
      this.emitValues(this.values().slice(0, -1));
    }
  }
}
