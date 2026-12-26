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
  getTextAreaFieldClasses,
  type BiWorkSize,
  type TextAreaResize,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

let nextTextAreaId = 0;

@Component({
  selector: 'bw-text-area-field',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwTextAreaFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div [class]="rootClass()" [attr.data-size]="size()">
      @if (label()) {
        <div class="bw-input-field__label-row">
          <label [attr.for]="fieldId" class="bw-input-field__label">
            {{ label() }}
            @if (required()) {
              <span class="bw-input-field__required">*</span>
            } @else if (optional()) {
              <span class="bw-input-field__optional">{{ optionalText() }}</span>
            }
          </label>
        </div>
      }

      <div
        class="bw-textarea-field__control"
        [attr.data-invalid]="error() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.data-clearable]="showClear() ? 'true' : null"
      >
        <textarea
          #textareaEl
          [id]="fieldId"
          [attr.name]="name() || null"
          [rows]="effectiveRows()"
          [attr.maxlength]="maxLength() ?? null"
          [attr.placeholder]="placeholder() || null"
          [required]="required()"
          [disabled]="isDisabled()"
          [readOnly]="readOnly()"
          [value]="value()"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          class="bw-textarea-field__input"
          [style.resize]="effectiveResize()"
          (input)="onInput($event)"
          (blur)="onTouched()"
        ></textarea>

        @if (showClear()) {
          <bw-close-button
            class="bw-textarea-field__clear"
            size="sm"
            label="Clear text"
            (mousedown)="$event.preventDefault()"
            (clicked)="clear()"
          />
        }
      </div>

      @if (error() || helperText() || showCount()) {
        <div class="bw-textarea-field__footer">
          <div class="bw-textarea-field__message">
            @if (error()) {
              <p [id]="errorId" class="bw-input-field__error" role="alert">{{ error() }}</p>
            } @else if (helperText()) {
              <p [id]="helperId" class="bw-input-field__helper">{{ helperText() }}</p>
            }
          </div>

          @if (showCount()) {
            <span
              class="bw-textarea-field__count"
              [attr.data-limit]="atLimit() ? 'true' : null"
            >
              @if (maxLength() !== undefined) {
                {{ value().length }} / {{ maxLength() }}
              } @else {
                {{ value().length }}
              }
            </span>
          }
        </div>
      }
    </div>
  `,
})
export class BwTextAreaFieldComponent implements ControlValueAccessor {
  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>('textareaEl');

  readonly fieldId = `bw-textarea-${++nextTextAreaId}`;
  readonly helperId = `${this.fieldId}-helper`;
  readonly errorId = `${this.fieldId}-error`;

  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly autoResize = input(false);
  readonly minRows = input<number | undefined>(undefined);
  readonly maxRows = input<number | undefined>(undefined);
  readonly rows = input(3);
  readonly resize = input<TextAreaResize | undefined>(undefined);
  readonly clearable = input(false);
  readonly showCount = input(false);
  readonly maxLength = input<number | undefined>(undefined);
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly className = input('');

  readonly value = model('');

  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getTextAreaFieldClasses(this.className()));
  protected readonly effectiveRows = computed(() => this.minRows() ?? this.rows());
  protected readonly effectiveResize = computed<TextAreaResize>(
    () => this.resize() ?? (this.autoResize() ? 'none' : 'vertical'),
  );
  protected readonly showClear = computed(
    () => this.clearable() && this.value().length > 0 && !this.isDisabled() && !this.readOnly(),
  );
  protected readonly atLimit = computed(() => {
    const max = this.maxLength();
    return max !== undefined && this.value().length >= max;
  });
  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId;
    if (this.helperText()) return this.helperId;
    return null;
  });

  private onChange: (val: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      this.value();
      this.autoResize();
      this.effectiveRows();
      this.maxRows();
      queueMicrotask(() => this.syncHeight());
    });
  }

  writeValue(val: string | null): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLTextAreaElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected clear(): void {
    this.value.set('');
    this.onChange('');
    this.onTouched();
    this.textareaEl()?.nativeElement.focus();
  }

  private syncHeight(): void {
    const el = this.textareaEl()?.nativeElement;
    if (!el || !this.autoResize()) return;
    el.style.height = 'auto';
    const computedStyle = window.getComputedStyle(el);
    const lineHeight = parseFloat(computedStyle.lineHeight) || 20;
    const padY =
      (parseFloat(computedStyle.paddingTop) || 0) +
      (parseFloat(computedStyle.paddingBottom) || 0);
    const minH = this.effectiveRows() * lineHeight + padY;
    const maxR = this.maxRows();
    const maxH = maxR !== undefined ? maxR * lineHeight + padY : Infinity;
    const nextH = Math.max(minH, Math.min(el.scrollHeight, maxH));
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > maxH ? 'auto' : 'hidden';
  }
}
