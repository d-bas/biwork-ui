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
  type BiWorkSize,
  type SelectOption,
  type SelectRow,
  type SelectSearchMode,
} from '@biwork/core';
import { BwCardComponent } from '@biwork/angular/card';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwListItemComponent, BwListStickyHeaderComponent } from '@biwork/angular/list';
import { BwOverlayComponent } from '@biwork/angular/overlay';
import { BwSkeletonComponent } from '@biwork/angular/skeleton';
import { BwVirtualItemDirective, BwVirtualScrollComponent } from '@biwork/angular/virtual-scroll';

let nextAutocompleteId = 0;

@Component({
  selector: 'bw-autocomplete-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BwOverlayComponent,
    BwCardComponent,
    BwCloseButtonComponent,
    BwListItemComponent,
    BwListStickyHeaderComponent,
    BwSkeletonComponent,
    BwVirtualScrollComponent,
    BwVirtualItemDirective,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwAutocompleteFieldComponent),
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
        [attr.data-readonly]="readOnly() ? 'true' : null"
        [attr.data-open]="open() ? 'true' : null"
      >
        <span class="bw-input-field__prefix"><ng-content select="[bwPrefix]" /></span>

        <input
          #inputEl
          [id]="ids().inputId"
          [attr.name]="name() || null"
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          [attr.aria-expanded]="open()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          [attr.placeholder]="placeholder() || null"
          [value]="value()"
          [required]="required()"
          [disabled]="isDisabled()"
          [readOnly]="readOnly()"
          class="bw-input-field__input"
          (input)="onInput($event)"
          (focus)="onFocus()"
          (blur)="onTouched()"
          (keydown)="onKeyDown($event)"
        />

        @if (clearable() && value() && !isDisabled() && !readOnly()) {
          <bw-close-button
            size="sm"
            label="Clear input"
            (mousedown)="$event.preventDefault()"
            (clicked)="clearValue($event)"
          />
        }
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
      >
        <div class="bw-select-dropdown">
          <bw-card variant="dropdown" padding="none">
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
                [emptyText]="emptyText()"
                [trackByFn]="trackRow"
                (loadMore)="loadMore.emit()"
              >
                <ng-template bwVirtualItem let-row let-index="index">
                  @if (row.kind === 'group') {
                    <bw-list-sticky [fill]="true">{{ row.label }}</bw-list-sticky>
                  } @else {
                    <bw-list-item
                      role="option"
                      [ariaSelected]="row.option.label === value()"
                      [clickable]="true"
                      [fill]="true"
                      [selected]="row.option.label === value()"
                      [highlighted]="index === highlightedIndex()"
                      [disabled]="!!row.option.disabled"
                      [title]="row.option.label"
                      (mousedown)="$event.preventDefault()"
                      (mouseenter)="highlightedIndex.set(index)"
                      (itemClick)="selectRow(row)"
                    >
                      @if (row.option.label === value()) {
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
export class BwAutocompleteFieldComponent<T = string> implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fallbackId = `bw-autocomplete-${++nextAutocompleteId}`;
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly placeholder = input('Start typing...');
  readonly options = input<ReadonlyArray<SelectOption<T>>>([]);
  readonly value = model('');
  readonly minChars = input(1);
  readonly openOnFocus = input(true);
  readonly clearable = input(true);
  readonly searchMode = input<SelectSearchMode>('client');
  readonly searchDebounce = input(250);
  readonly loading = input(false);
  readonly hasMore = input(false);
  readonly loadingMore = input(false);
  readonly itemHeight = input(34);
  readonly maxListHeight = input(240);
  readonly emptyText = input('No matches found');
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly fullWidth = input(true);

  readonly searchChange = output<string>();
  readonly loadMore = output<void>();
  readonly optionSelect = output<SelectOption<T>>();

  protected readonly open = signal(false);
  protected readonly highlightedIndex = signal(-1);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() => getInputControlClasses());
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );
  protected readonly rows = computed(() =>
    buildSelectRows(this.options(), this.value(), this.searchMode()),
  );
  protected readonly listHeight = computed(() =>
    Math.min(this.maxListHeight(), Math.max(this.itemHeight() * 2, this.rows().length * this.itemHeight())),
  );

  protected readonly trackRow = (row: SelectRow<T>) => row.key;

  private searchTimer: ReturnType<typeof setTimeout> | null = null;
  private onChange: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      if (!this.open()) {
        this.highlightedIndex.set(-1);
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.searchTimer) clearTimeout(this.searchTimer);
    });
  }

  writeValue(value: string | null | undefined): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.onChange(next);

    if (!this.isDisabled() && !this.readOnly()) {
      this.open.set(next.length >= this.minChars());
      this.highlightedIndex.set(-1);
    }

    if (this.searchTimer) clearTimeout(this.searchTimer);
    if (this.searchMode() === 'client') {
      this.searchChange.emit(next);
      return;
    }

    this.searchTimer = setTimeout(() => {
      this.searchChange.emit(next);
    }, this.searchDebounce());
  }

  protected onFocus(): void {
    if (
      !this.isDisabled() &&
      !this.readOnly() &&
      this.openOnFocus() &&
      this.value().length >= this.minChars()
    ) {
      this.open.set(true);
    }
  }

  protected selectRow(row: SelectRow<T>): void {
    if (row.kind !== 'option' || row.option.disabled) return;
    this.value.set(row.option.label);
    this.onChange(row.option.label);
    this.optionSelect.emit(row.option);
    this.open.set(false);
    this.inputEl()?.nativeElement.focus();
  }

  protected clearValue(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled() || this.readOnly()) return;
    this.value.set('');
    this.onChange('');
    this.searchChange.emit('');
    this.open.set(this.minChars() === 0 && this.openOnFocus());
    this.inputEl()?.nativeElement.focus();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled() || this.readOnly()) return;
    const list = this.rows();

    if (!this.open()) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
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
    }
  }
}
