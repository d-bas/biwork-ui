import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getSliderBounds,
  isRtlElement,
  percentToSliderValue,
  sliderValueToPercent,
  snapSliderValue,
  stepSliderValue,
  updateSliderRange,
  type BiWorkSize,
  type SliderMark,
  type SliderRangeValue,
  type SliderValueDisplay,
} from '@biwork/core';
import { BwNumberFieldComponent } from '@biwork/angular/number-field';
import { BwTooltipBubbleComponent } from '@biwork/angular/tooltip-bubble';

let nextSliderId = 0;

@Component({
  selector: 'bw-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwNumberFieldComponent, BwTooltipBubbleComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwSliderComponent),
      multi: true,
    },
  ],
  template: `
    <div class="bw-slider-field" [attr.data-disabled]="isDisabled() ? 'true' : null">
      @if (label() || valueDisplay() === 'text') {
        <div class="bw-slider-field__header">
          @if (label()) {
            <div class="bw-input-field__label-row">
              <label class="bw-input-field__label" [attr.for]="resolvedId()">{{ label() }}</label>
              @if (optional()) {
                <span class="bw-input-field__optional">{{ optionalText() }}</span>
              }
            </div>
          } @else {
            <span></span>
          }
          @if (valueDisplay() === 'text') {
            <span class="bw-slider-field__value-text">{{ formattedDisplay() }}</span>
          }
        </div>
      }

      <div class="bw-slider-field__row">
        @if (withInput() && range()) {
          <div class="bw-slider-field__input-wrap">
            <bw-number-field
              size="sm"
              [min]="bounds().min"
              [max]="rangeValue()[1]"
              [step]="step()"
              [value]="rangeValue()[0]"
              [showStepper]="false"
              [disabled]="isDisabled()"
              (valueChange)="onRangeInputChange($event, 0)"
            />
          </div>
        }

        <span class="bw-slider-field__icon"><ng-content select="[bwStartIcon]" /></span>

        <div
          class="bw-slider"
          [attr.data-size]="size()"
          [attr.data-has-marks]="marks().length > 0 ? 'true' : null"
          [attr.data-has-bubble]="valueDisplay() === 'bubble' ? 'true' : null"
          [attr.data-disabled]="isDisabled() ? 'true' : null"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp()"
          (pointercancel)="onPointerUp()"
        >
          <div #trackEl class="bw-slider__track">
            <div
              class="bw-slider__fill"
              [style.inset-inline-start]="startPercent() + '%'"
              [style.width.%]="fillWidthPercent()"
            ></div>

            @if (range()) {
              <div
                [id]="resolvedId()"
                role="slider"
                [attr.tabindex]="isDisabled() ? -1 : 0"
                aria-label="Minimum value"
                [attr.aria-valuemin]="bounds().min"
                [attr.aria-valuemax]="rangeValue()[1]"
                [attr.aria-valuenow]="rangeValue()[0]"
                [attr.aria-disabled]="isDisabled() ? 'true' : null"
                class="bw-slider__thumb"
                [attr.data-dragging]="draggingThumb() === 0 ? 'true' : null"
                [style.inset-inline-start]="startPercent() + '%'"
                (keydown)="onThumbKeyDown($event, 0)"
              >
                @if (valueDisplay() === 'bubble') {
                  <span
                    class="bw-slider__bubble"
                    [attr.data-visible]="alwaysShowValue() ? 'true' : null"
                  >
                    <bw-tooltip-bubble size="sm" placement="top" role="status">
                      {{ format(rangeValue()[0]) }}
                    </bw-tooltip-bubble>
                  </span>
                }
              </div>

              <div
                role="slider"
                [attr.tabindex]="isDisabled() ? -1 : 0"
                aria-label="Maximum value"
                [attr.aria-valuemin]="rangeValue()[0]"
                [attr.aria-valuemax]="bounds().max"
                [attr.aria-valuenow]="rangeValue()[1]"
                [attr.aria-disabled]="isDisabled() ? 'true' : null"
                class="bw-slider__thumb"
                [attr.data-dragging]="draggingThumb() === 1 ? 'true' : null"
                [style.inset-inline-start]="endPercent() + '%'"
                (keydown)="onThumbKeyDown($event, 1)"
              >
                @if (valueDisplay() === 'bubble') {
                  <span
                    class="bw-slider__bubble"
                    [attr.data-visible]="alwaysShowValue() ? 'true' : null"
                  >
                    <bw-tooltip-bubble size="sm" placement="top" role="status">
                      {{ format(rangeValue()[1]) }}
                    </bw-tooltip-bubble>
                  </span>
                }
              </div>
            } @else {
              <div
                [id]="resolvedId()"
                role="slider"
                [attr.tabindex]="isDisabled() ? -1 : 0"
                [attr.aria-valuemin]="bounds().min"
                [attr.aria-valuemax]="bounds().max"
                [attr.aria-valuenow]="singleValue()"
                [attr.aria-disabled]="isDisabled() ? 'true' : null"
                class="bw-slider__thumb"
                [attr.data-dragging]="draggingThumb() === 0 ? 'true' : null"
                [style.inset-inline-start]="endPercent() + '%'"
                (keydown)="onThumbKeyDown($event, 0)"
              >
                @if (valueDisplay() === 'bubble') {
                  <span
                    class="bw-slider__bubble"
                    [attr.data-visible]="alwaysShowValue() ? 'true' : null"
                  >
                    <bw-tooltip-bubble size="sm" placement="top" role="status">
                      {{ format(singleValue()) }}
                    </bw-tooltip-bubble>
                  </span>
                }
              </div>
            }
          </div>

          @if (marks().length > 0) {
            <div class="bw-slider__marks">
              @for (mark of renderedMarks(); track mark.value) {
                <div
                  class="bw-slider__mark"
                  [attr.data-active]="mark.active ? 'true' : null"
                  [style.inset-inline-start]="mark.percent + '%'"
                >
                  <span class="bw-slider__mark-tick"></span>
                  @if (mark.label !== undefined) {
                    <span class="bw-slider__mark-label">{{ mark.label }}</span>
                  }
                </div>
              }
            </div>
          }
        </div>

        <span class="bw-slider-field__icon"><ng-content select="[bwEndIcon]" /></span>

        @if (withInput() && !range()) {
          <div class="bw-slider-field__input-wrap">
            <bw-number-field
              size="sm"
              [min]="bounds().min"
              [max]="bounds().max"
              [step]="step()"
              [value]="singleValue()"
              [showStepper]="false"
              [disabled]="isDisabled()"
              (valueChange)="onSingleInputChange($event)"
            />
          </div>
        }
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="bw-input-field__helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class BwSliderComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-slider-${++nextSliderId}`;
  private readonly trackEl = viewChild<ElementRef<HTMLElement>>('trackEl');
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly values = input<ReadonlyArray<number> | undefined>(undefined);
  readonly marks = input<ReadonlyArray<SliderMark>>([]);
  readonly range = input(false);
  readonly value = model<number | SliderRangeValue>(0);
  readonly valueDisplay = input<SliderValueDisplay>('bubble');
  readonly alwaysShowValue = input(false);
  readonly formatValue = input<(value: number) => string>((v) => String(v));
  readonly withInput = input(false);
  readonly size = input<BiWorkSize>('md');
  readonly disabled = input(false);

  protected readonly draggingThumb = signal<0 | 1 | null>(null);
  protected readonly resolvedId = computed(() => this.id() ?? this.fallbackId);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  protected readonly bounds = computed(() => getSliderBounds(this.min(), this.max(), this.values()));
  private readonly snapOpts = computed(() => ({
    min: this.bounds().min,
    max: this.bounds().max,
    step: this.step(),
    values: this.values(),
  }));

  protected readonly rangeValue = computed<SliderRangeValue>(() => {
    const raw = this.value();
    const opts = this.snapOpts();
    return Array.isArray(raw)
      ? [snapSliderValue(raw[0], opts), snapSliderValue(raw[1], opts)]
      : [this.bounds().min, snapSliderValue(raw, opts)];
  });

  protected readonly singleValue = computed(() => {
    const raw = this.value();
    const opts = this.snapOpts();
    return Array.isArray(raw) ? snapSliderValue(raw[0], opts) : snapSliderValue(raw, opts);
  });

  protected readonly startPercent = computed(() =>
    this.range()
      ? sliderValueToPercent(this.rangeValue()[0], this.bounds().min, this.bounds().max)
      : 0,
  );
  protected readonly endPercent = computed(() =>
    this.range()
      ? sliderValueToPercent(this.rangeValue()[1], this.bounds().min, this.bounds().max)
      : sliderValueToPercent(this.singleValue(), this.bounds().min, this.bounds().max),
  );
  protected readonly fillWidthPercent = computed(() =>
    Math.max(0, this.endPercent() - this.startPercent()),
  );
  protected readonly formattedDisplay = computed(() => {
    const fn = this.formatValue();
    return this.range()
      ? `${fn(this.rangeValue()[0])} – ${fn(this.rangeValue()[1])}`
      : fn(this.singleValue());
  });
  protected readonly renderedMarks = computed(() =>
    this.marks().map((m) => ({
      ...m,
      percent: sliderValueToPercent(m.value, this.bounds().min, this.bounds().max),
      active: this.range()
        ? m.value >= this.rangeValue()[0] && m.value <= this.rangeValue()[1]
        : m.value <= this.singleValue(),
    })),
  );

  private onChange: (value: number | SliderRangeValue) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: number | SliderRangeValue | null | undefined): void {
    if (value === null || value === undefined) {
      this.value.set(this.range() ? [this.bounds().min, this.bounds().max] : this.bounds().min);
      return;
    }
    this.value.set(value);
  }

  registerOnChange(fn: (value: number | SliderRangeValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected format(val: number): string {
    return this.formatValue()(val);
  }

  private commit(next: number | SliderRangeValue): void {
    this.value.set(next);
    this.onChange(next);
  }

  private valueFromClientX(clientX: number): number {
    const el = this.trackEl()?.nativeElement;
    if (!el) return this.bounds().min;
    const rect = el.getBoundingClientRect();
    const isRtl = isRtlElement(el);
    const pct =
      rect.width > 0
        ? ((isRtl ? rect.right - clientX : clientX - rect.left) / rect.width) * 100
        : 0;
    return percentToSliderValue(pct, this.snapOpts());
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.isDisabled()) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

    const next = this.valueFromClientX(event.clientX);
    if (this.range()) {
      const rv = this.rangeValue();
      const thumb: 0 | 1 = Math.abs(next - rv[0]) <= Math.abs(next - rv[1]) ? 0 : 1;
      this.draggingThumb.set(thumb);
      this.commit(updateSliderRange(rv, next, thumb));
    } else {
      this.draggingThumb.set(0);
      this.commit(next);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const thumb = this.draggingThumb();
    if (this.isDisabled() || thumb === null) return;
    const next = this.valueFromClientX(event.clientX);
    this.commit(this.range() ? updateSliderRange(this.rangeValue(), next, thumb) : next);
  }

  protected onPointerUp(): void {
    this.draggingThumb.set(null);
    this.onTouched();
  }

  protected onThumbKeyDown(event: KeyboardEvent, thumb: 0 | 1): void {
    if (this.isDisabled()) return;
    const current = this.range() ? this.rangeValue()[thumb] : this.singleValue();
    const opts = { ...this.snapOpts(), multiplier: event.shiftKey ? 10 : 1 };
    let next: number | null = null;

    const isRtl = isRtlElement(this.trackEl()?.nativeElement);
    if (event.key === 'ArrowUp' || (isRtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight')) {
      next = stepSliderValue(current, 1, opts);
    } else if (
      event.key === 'ArrowDown' ||
      (isRtl ? event.key === 'ArrowRight' : event.key === 'ArrowLeft')
    ) {
      next = stepSliderValue(current, -1, opts);
    } else if (event.key === 'Home') {
      next = this.bounds().min;
    } else if (event.key === 'End') {
      next = this.bounds().max;
    }

    if (next !== null) {
      event.preventDefault();
      this.commit(this.range() ? updateSliderRange(this.rangeValue(), next, thumb) : next);
    }
  }

  protected onSingleInputChange(val: number | null): void {
    if (val === null) return;
    this.commit(snapSliderValue(val, this.snapOpts()));
  }

  protected onRangeInputChange(val: number | null, thumb: 0 | 1): void {
    if (val === null) return;
    this.commit(updateSliderRange(this.rangeValue(), snapSliderValue(val, this.snapOpts()), thumb));
  }
}
