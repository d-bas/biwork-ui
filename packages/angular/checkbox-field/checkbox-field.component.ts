import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getCheckboxClasses,
  getCheckboxGroupState,
  getCheckboxState,
  getNextTriState,
  toggleAllCheckboxGroup,
  type BiWorkSize,
  type CheckboxGroupOption,
  type CheckboxState,
} from '@biwork/core';

let nextCheckboxId = 0;

@Component({
  selector: 'bw-checkbox-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-checkbox-field">
      <label
        [class]="checkboxClass()"
        [attr.data-size]="size()"
        [attr.data-state]="currentState()"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.for]="resolvedId()"
      >
        <input
          #inputEl
          [id]="resolvedId()"
          type="checkbox"
          [checked]="currentState() === 'checked'"
          [disabled]="isDisabled()"
          [attr.name]="name() || null"
          [attr.aria-checked]="currentState() === 'indeterminate' ? 'mixed' : currentState() === 'checked'"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          class="bw-checkbox__input"
          (change)="onInputChange($event)"
          (blur)="onTouched()"
        />
        <span class="bw-checkbox__box" aria-hidden="true">
          @if (currentState() === 'checked') {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <path d="m5 12 5 5L20 7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          } @else if (currentState() === 'indeterminate') {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <path d="M5 12h14" stroke-linecap="round" />
            </svg>
          }
        </span>
        @if (label() || description()) {
          <span class="bw-checkbox__content">
            @if (label()) {
              <span class="bw-checkbox__label">{{ label() }}</span>
            }
            @if (description()) {
              <span class="bw-checkbox__description">{{ description() }}</span>
            }
          </span>
        }
      </label>

      @if (error()) {
        <p class="bw-checkbox-field__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwCheckboxFieldComponent),
      multi: true,
    },
  ],
})
export class BwCheckboxFieldComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-checkbox-${++nextCheckboxId}`;
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly invalid = input(false);
  readonly size = input<BiWorkSize>('md');
  readonly checked = model(false);
  readonly indeterminate = model(false);
  readonly triState = input(false);
  readonly disabled = input(false);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly stateChange = output<CheckboxState>();

  protected readonly resolvedId = computed(() => this.id() ?? this.fallbackId);
  protected readonly checkboxClass = computed(() => getCheckboxClasses(this.extraClass()));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly currentState = computed<CheckboxState>(() =>
    getCheckboxState(this.checked(), this.indeterminate()),
  );

  private onChange: (value: boolean) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const el = this.inputEl()?.nativeElement;
      if (el) {
        el.indeterminate = this.indeterminate();
      }
    });
  }

  writeValue(value: boolean | null | undefined): void {
    this.checked.set(Boolean(value));
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onInputChange(event: Event): void {
    if (this.isDisabled()) return;
    const inputEl = event.target as HTMLInputElement;

    if (this.triState()) {
      const nextState = getNextTriState(this.currentState());
      const nextChecked = nextState === 'checked';
      const nextIndeterminate = nextState === 'indeterminate';
      this.checked.set(nextChecked);
      this.indeterminate.set(nextIndeterminate);
      inputEl.checked = nextChecked;
      inputEl.indeterminate = nextIndeterminate;
      this.onChange(nextChecked);
      this.stateChange.emit(nextState);
      return;
    }

    const nextChecked = this.indeterminate() ? true : inputEl.checked;
    this.indeterminate.set(false);
    this.checked.set(nextChecked);
    inputEl.indeterminate = false;
    this.onChange(nextChecked);
    this.stateChange.emit(nextChecked ? 'checked' : 'unchecked');
  }
}

@Component({
  selector: 'bw-checkbox-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCheckboxFieldComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwCheckboxGroupComponent),
      multi: true,
    },
  ],
  template: `
    <fieldset
      class="bw-checkbox-group"
      [attr.data-orientation]="orientation()"
      [disabled]="isDisabled()"
    >
      @if (label()) {
        <legend class="bw-checkbox-group__legend">{{ label() }}</legend>
      }

      @if (selectAllLabel()) {
        <div class="bw-checkbox-group__parent">
          <bw-checkbox-field
            [size]="size()"
            [label]="selectAllLabel()"
            [checked]="groupState() === 'checked'"
            [indeterminate]="groupState() === 'indeterminate'"
            [disabled]="isDisabled()"
            (stateChange)="toggleAll()"
          />
        </div>
      }

      <div
        class="bw-checkbox-group__items"
        [attr.data-indented]="selectAllLabel() ? 'true' : null"
      >
        @for (opt of options(); track opt.value) {
          <bw-checkbox-field
            [size]="size()"
            [label]="opt.label"
            [description]="opt.description"
            [checked]="isSelected(opt.value)"
            [disabled]="isDisabled() || !!opt.disabled"
            [invalid]="!!error()"
            (stateChange)="toggleItem(opt.value, $event === 'checked')"
          />
        }
      </div>

      @if (error()) {
        <p class="bw-checkbox-group__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="bw-checkbox-group__helper">{{ helperText() }}</p>
      }
    </fieldset>
  `,
})
export class BwCheckboxGroupComponent<T = string> implements ControlValueAccessor {
  private readonly cvaDisabled = signal(false);

  readonly label = input<string | undefined>(undefined);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly options = input<ReadonlyArray<CheckboxGroupOption<T>>>([]);
  readonly value = model<T[]>([]);
  readonly selectAllLabel = input<string | undefined>(undefined);
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly size = input<BiWorkSize>('md');
  readonly disabled = input(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly groupState = computed(() =>
    getCheckboxGroupState(this.value(), this.options()),
  );

  private onChange: (value: T[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: T[] | null | undefined): void {
    this.value.set(Array.isArray(value) ? [...value] : []);
  }

  registerOnChange(fn: (value: T[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected isSelected(val: T): boolean {
    return this.value().includes(val);
  }

  protected toggleAll(): void {
    if (this.isDisabled()) return;
    const next = toggleAllCheckboxGroup(this.value(), this.options());
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  protected toggleItem(val: T, checked: boolean): void {
    if (this.isDisabled()) return;
    const current = this.value();
    const next = checked
      ? Array.from(new Set([...current, val]))
      : current.filter((v) => v !== val);
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
