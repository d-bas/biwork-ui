import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  clampNumber,
  formatNumberValue,
  getCellSliderClasses,
  getDecimalPrecision,
  isRtlElement,
  percentToCellSliderValue,
  stepNumberValue,
  valueToCellSliderPercent,
  type BiWorkSize,
  type CellSliderColor,
  type CellSliderThumbVisibility,
} from '@biwork/core';

let nextCellSliderId = 0;

@Component({
  selector: 'bw-cell-slider-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwCellSliderFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div class="bw-cell-slider-wrap">
      <div
        #sliderEl
        [id]="controlId"
        role="slider"
        [attr.tabindex]="isDisabled() ? -1 : 0"
        [class]="cellClass()"
        [style.--bw-cs-pct]="percent() + '%'"
        [attr.data-size]="size()"
        [attr.data-color]="color()"
        [attr.data-thumb]="thumbVisibility()"
        [attr.data-has-description]="description() ? 'true' : null"
        [attr.data-dragging]="dragging() ? 'true' : null"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-readonly]="readOnly() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.aria-valuemin]="min()"
        [attr.aria-valuemax]="max()"
        [attr.aria-valuenow]="clampedValue()"
        [attr.aria-valuetext]="formattedValue()"
        [attr.aria-labelledby]="labelId"
        [attr.aria-describedby]="description() ? descId : null"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.aria-readonly]="readOnly() ? 'true' : null"
        [attr.aria-disabled]="isDisabled() ? 'true' : null"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="onPointerUp($event)"
        (keydown)="onKeyDown($event)"
      >
        <span class="bw-cell-slider__fill" aria-hidden="true"></span>
        <span class="bw-cell-slider__thumb" aria-hidden="true"></span>

        <div class="bw-cell-slider__content">
          <div class="bw-cell-slider__start-group">
            <span class="bw-cell-slider__start" aria-hidden="true">
              <ng-content select="[bwCellIcon]" />
            </span>

            <div class="bw-cell-slider__body">
              <span [id]="labelId" class="bw-cell-slider__label">{{ label() }}</span>
              @if (description()) {
                <span [id]="descId" class="bw-cell-slider__description">{{ description() }}</span>
              }
            </div>
          </div>

          <span class="bw-cell-slider__value">{{ formattedValue() }}</span>
        </div>

        @if (name()) {
          <input
            type="hidden"
            [attr.name]="name()"
            [value]="clampedValue()"
            [disabled]="isDisabled()"
          />
        }
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
})
export class BwCellSliderFieldComponent implements ControlValueAccessor {
  readonly controlId = `bw-cell-slider-${++nextCellSliderId}`;
  readonly labelId = `${this.controlId}-label`;
  readonly descId = `${this.controlId}-desc`;

  private readonly sliderEl = viewChild<ElementRef<HTMLDivElement>>('sliderEl');

  readonly name = input<string | undefined>(undefined);
  readonly label = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly invalid = input(false);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly precision = input<number | undefined>(undefined);
  readonly prefix = input('');
  readonly suffix = input('');
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly color = input<CellSliderColor>('primary');
  readonly thumbVisibility = input<CellSliderThumbVisibility>('dimmed');
  readonly disabled = input(false);
  readonly readOnly = input(false);
  readonly className = input('');

  readonly value = model(0);

  private readonly cvaDisabled = signal(false);
  protected readonly dragging = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInteractive = computed(() => !this.isDisabled() && !this.readOnly());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly cellClass = computed(() => getCellSliderClasses(this.className()));
  protected readonly clampedValue = computed(() =>
    clampNumber(this.value(), this.min(), this.max()),
  );
  protected readonly percent = computed(() =>
    valueToCellSliderPercent(this.clampedValue(), this.min(), this.max()),
  );
  protected readonly formattedValue = computed(() => {
    const val = this.clampedValue();
    const fmt = this.formatValue();
    if (fmt) return fmt(val);
    return `${this.prefix()}${formatNumberValue(val, this.precision())}${this.suffix()}`;
  });

  private onChange: (val: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: number | null): void {
    const numeric = typeof val === 'number' && Number.isFinite(val) ? val : this.min();
    this.value.set(clampNumber(numeric, this.min(), this.max()));
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (!this.isInteractive() || event.button !== 0) return;
    event.preventDefault();
    this.sliderEl()?.nativeElement.focus();
    const target = event.currentTarget as HTMLDivElement;
    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic event errors.
    }
    this.dragging.set(true);
    this.updateFromClientX(event.clientX);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.dragging() || !this.isInteractive()) return;
    this.updateFromClientX(event.clientX);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.dragging()) return;
    const target = event.currentTarget as HTMLDivElement;
    try {
      if (target.hasPointerCapture(event.pointerId)) {
        target.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore synthetic event errors.
    }
    this.dragging.set(false);
    this.onTouched();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (!this.isInteractive()) return;
    const effectivePrecision =
      this.precision() !== undefined
        ? this.precision()
        : Math.max(getDecimalPrecision(this.min()), getDecimalPrecision(this.step()));
    const stepOpts = {
      step: this.step(),
      min: this.min(),
      max: this.max(),
      precision: effectivePrecision,
    };

    const isRtl = isRtlElement(this.sliderEl()?.nativeElement);
    if (event.key === 'ArrowUp' || (isRtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight')) {
      event.preventDefault();
      this.commitValue(
        stepNumberValue(this.clampedValue(), 1, {
          ...stepOpts,
          multiplier: event.shiftKey ? 10 : 1,
        }),
      );
      return;
    }
    if (event.key === 'ArrowDown' || (isRtl ? event.key === 'ArrowRight' : event.key === 'ArrowLeft')) {
      event.preventDefault();
      this.commitValue(
        stepNumberValue(this.clampedValue(), -1, {
          ...stepOpts,
          multiplier: event.shiftKey ? 10 : 1,
        }),
      );
      return;
    }
    switch (event.key) {
      case 'PageUp':
        event.preventDefault();
        this.commitValue(stepNumberValue(this.clampedValue(), 1, { ...stepOpts, multiplier: 10 }));
        break;
      case 'PageDown':
        event.preventDefault();
        this.commitValue(stepNumberValue(this.clampedValue(), -1, { ...stepOpts, multiplier: 10 }));
        break;
      case 'Home':
        event.preventDefault();
        this.commitValue(this.min());
        break;
      case 'End':
        event.preventDefault();
        this.commitValue(this.max());
        break;
    }
  }

  private updateFromClientX(clientX: number): void {
    const el = this.sliderEl()?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const isRtl = isRtlElement(el);
    const pct = ((isRtl ? rect.right - clientX : clientX - rect.left) / rect.width) * 100;
    const next = percentToCellSliderValue(
      pct,
      this.min(),
      this.max(),
      this.step(),
      this.precision(),
    );
    this.commitValue(next);
  }

  private commitValue(next: number): void {
    const clamped = clampNumber(next, this.min(), this.max());
    if (clamped === this.clampedValue()) return;
    this.value.set(clamped);
    this.onChange(clamped);
  }
}
