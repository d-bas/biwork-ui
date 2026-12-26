import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  BIWORK_COLOR_SWATCHES,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  isValidHex,
  normalizeHex,
  type BiWorkSize,
  type ColorPickerView,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwColorPickerComponent } from '@biwork/angular/color-picker';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextColorFieldId = 0;

@Component({
  selector: 'bw-color-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwColorPickerComponent, BwCloseButtonComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwColorFieldComponent),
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
      >
        <button
          type="button"
          class="bw-color-field__swatch-btn bw-color-picker__checker"
          aria-label="Open color picker"
          [attr.aria-expanded]="open()"
          aria-haspopup="dialog"
          [disabled]="isDisabled()"
          (click)="toggleOpen()"
        >
          <div
            class="bw-color-picker__preview-fill"
            [style.background-color]="normalizedValue() || 'transparent'"
          ></div>
        </button>

        <input
          #inputEl
          [id]="ids().inputId"
          [attr.name]="name() || null"
          type="text"
          autocomplete="off"
          [attr.placeholder]="placeholder()"
          [value]="draft()"
          [required]="required()"
          [disabled]="isDisabled()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          class="bw-input-field__input bw-color-field__input"
          (input)="onInput($event)"
          (blur)="onBlur()"
        />

        @if (clearable() && normalizedValue() && !isDisabled()) {
          <bw-close-button
            size="sm"
            label="Clear color"
            (clicked)="clear($event)"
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
        layer="dropdown"
        backdrop="none"
      >
        <div class="bw-color-picker__popover">
          <bw-color-picker
            [value]="normalizedValue() || '#3241ff'"
            (valueChange)="onPicked($event)"
            [views]="views()"
            [defaultView]="defaultView()"
            [swatches]="swatches()"
            [showAlpha]="showAlpha()"
            [showInput]="showInput()"
          />
        </div>
      </bw-overlay>
    </div>
  `,
})
export class BwColorFieldComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-color-field-${++nextColorFieldId}`;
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
  readonly placeholder = input('#RRGGBB');
  readonly value = model<string | null>('#3241ff');
  readonly views = input<ReadonlyArray<ColorPickerView>>(['swatches', 'spectrum', 'sliders']);
  readonly defaultView = input<ColorPickerView | undefined>(undefined);
  readonly swatches = input<ReadonlyArray<string>>(BIWORK_COLOR_SWATCHES);
  readonly showAlpha = input(false);
  readonly showInput = input(true);
  readonly clearable = input(true);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(true);

  protected readonly open = signal(false);
  protected readonly draft = signal('#3241ff');
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly normalizedValue = computed(() => {
    const v = this.value();
    return v ? normalizeHex(v) : null;
  });
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() => getInputControlClasses());
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );

  private onChange: (val: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      this.draft.set(this.normalizedValue() ?? '');
    });
  }

  writeValue(val: string | null | undefined): void {
    this.value.set(val ? normalizeHex(val) : null);
  }

  registerOnChange(fn: (val: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected toggleOpen(): void {
    if (this.isDisabled()) return;
    this.open.set(!this.open());
  }

  private commit(next: string | null): void {
    this.value.set(next);
    this.onChange(next);
  }

  protected onPicked(hex: string): void {
    this.commit(hex);
    this.draft.set(hex);
  }

  protected onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.draft.set(raw);
    if (raw.trim() === '') {
      this.commit(null);
      return;
    }
    if (isValidHex(raw)) {
      this.commit(normalizeHex(raw));
    }
  }

  protected onBlur(): void {
    this.onTouched();
    const raw = this.draft().trim();
    if (!raw) {
      this.commit(null);
      this.draft.set('');
      return;
    }
    if (isValidHex(raw)) {
      const norm = normalizeHex(raw);
      this.commit(norm);
      this.draft.set(norm);
    } else {
      this.draft.set(this.normalizedValue() ?? '');
    }
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.commit(null);
    this.draft.set('');
    this.inputEl()?.nativeElement.focus();
  }
}
