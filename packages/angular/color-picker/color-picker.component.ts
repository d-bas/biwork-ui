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
  getColorPickerClasses,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  hexToRgba,
  hsvToRgb,
  isValidHex,
  normalizeHex,
  rgbToHsv,
  rgbaToHex,
  type BiWorkSize,
  type ColorPickerView,
} from '@biwork/core';
import { BwOverlayComponent } from '@biwork/angular/overlay';

const VIEW_LABELS: Record<ColorPickerView, string> = {
  swatches: 'Palette',
  spectrum: 'Spectrum',
  sliders: 'RGB',
};

@Component({
  selector: 'bw-color-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwColorPickerComponent),
      multi: true,
    },
  ],
  template: `
    <div [class]="pickerClass()" [attr.data-bordered]="bordered() ? 'true' : 'false'">
      @if (views().length > 1) {
        <div class="bw-color-picker__tabs" role="tablist">
          @for (view of views(); track view) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeView() === view"
              class="bw-color-picker__tab"
              [attr.data-active]="activeView() === view ? 'true' : null"
              (click)="activeView.set(view)"
            >
              {{ getViewLabel(view) }}
            </button>
          }
        </div>
      }

      @if (activeView() === 'swatches') {
        <div class="bw-color-picker__swatches">
          @for (hex of swatches(); track hex) {
            <button
              type="button"
              class="bw-color-picker__swatch"
              [style.background-color]="hex"
              [attr.aria-label]="hex"
              [attr.title]="hex"
              [attr.data-selected]="isSwatchSelected(hex) ? 'true' : null"
              (click)="pickSwatch(hex)"
            ></button>
          }
        </div>
      }

      @if (activeView() === 'spectrum') {
        <div
          #spectrumEl
          class="bw-color-picker__spectrum"
          [style.background-color]="'hsl(' + hsv().h + ', 100%, 50%)'"
          (pointerdown)="onSpectrumDown($event)"
          (pointermove)="onSpectrumMove($event)"
        >
          <span
            class="bw-color-picker__spectrum-thumb"
            [style.left.%]="hsv().s"
            [style.top.%]="100 - hsv().v"
            [style.background-color]="opaqueHex()"
          ></span>
        </div>

        <div
          #hueEl
          class="bw-color-picker__bar bw-color-picker__bar--hue"
          (pointerdown)="onHueDown($event)"
          (pointermove)="onHueMove($event)"
        >
          <span
            class="bw-color-picker__bar-thumb"
            [style.left.%]="(hsv().h / 360) * 100"
            [style.background-color]="'hsl(' + hsv().h + ', 100%, 50%)'"
          ></span>
        </div>

        @if (showAlpha()) {
          <div
            #alphaEl
            class="bw-color-picker__bar bw-color-picker__checker"
            (pointerdown)="onAlphaDown($event)"
            (pointermove)="onAlphaMove($event)"
          >
            <div
              style="width: 100%; height: 100%; border-radius: inherit;"
              [style.background]="'linear-gradient(to right, transparent, ' + opaqueHex() + ')'"
            ></div>
            <span
              class="bw-color-picker__bar-thumb"
              [style.left.%]="rgba().a * 100"
              [style.background-color]="currentHex()"
            ></span>
          </div>
        }
      }

      @if (activeView() === 'sliders') {
        <div class="bw-color-picker__sliders">
          <div class="bw-color-picker__slider-row">
            <span class="bw-color-picker__channel-label">R</span>
            <input
              type="range"
              min="0"
              max="255"
              [value]="rgba().r"
              class="bw-color-picker__range"
              (input)="onRgbInput('r', $event)"
            />
            <span class="bw-color-picker__channel-val">{{ rgba().r }}</span>
          </div>
          <div class="bw-color-picker__slider-row">
            <span class="bw-color-picker__channel-label">G</span>
            <input
              type="range"
              min="0"
              max="255"
              [value]="rgba().g"
              class="bw-color-picker__range"
              (input)="onRgbInput('g', $event)"
            />
            <span class="bw-color-picker__channel-val">{{ rgba().g }}</span>
          </div>
          <div class="bw-color-picker__slider-row">
            <span class="bw-color-picker__channel-label">B</span>
            <input
              type="range"
              min="0"
              max="255"
              [value]="rgba().b"
              class="bw-color-picker__range"
              (input)="onRgbInput('b', $event)"
            />
            <span class="bw-color-picker__channel-val">{{ rgba().b }}</span>
          </div>
          @if (showAlpha()) {
            <div class="bw-color-picker__slider-row">
              <span class="bw-color-picker__channel-label">A</span>
              <input
                type="range"
                min="0"
                max="100"
                [value]="alphaPercent()"
                class="bw-color-picker__range"
                (input)="onAlphaRangeInput($event)"
              />
              <span class="bw-color-picker__channel-val">{{ alphaPercent() }}%</span>
            </div>
          }
        </div>
      }

      @if (showInput()) {
        <div class="bw-color-picker__footer">
          <div class="bw-color-picker__preview bw-color-picker__checker">
            <div class="bw-color-picker__preview-fill" [style.background-color]="currentHex()"></div>
          </div>
          <input
            type="text"
            class="bw-color-picker__hex-input"
            aria-label="HEX color value"
            [value]="hexDraft()"
            (input)="onHexInput($event)"
            (blur)="hexDraft.set(currentHex())"
          />
        </div>
      }
    </div>
  `,
})
export class BwColorPickerComponent implements ControlValueAccessor {
  private readonly spectrumEl = viewChild<ElementRef<HTMLDivElement>>('spectrumEl');
  private readonly hueEl = viewChild<ElementRef<HTMLDivElement>>('hueEl');
  private readonly alphaEl = viewChild<ElementRef<HTMLDivElement>>('alphaEl');

  readonly value = model('#3241ff');
  readonly views = input<ReadonlyArray<ColorPickerView>>(['swatches', 'spectrum', 'sliders']);
  readonly defaultView = input<ColorPickerView | undefined>(undefined);
  readonly swatches = input<ReadonlyArray<string>>(BIWORK_COLOR_SWATCHES);
  readonly showAlpha = input(false);
  readonly showInput = input(true);
  readonly bordered = input(true);
  readonly className = input('');

  readonly activeView = signal<ColorPickerView>('swatches');
  protected readonly hexDraft = signal('#3241ff');

  protected readonly pickerClass = computed(() => getColorPickerClasses(this.className()));
  protected readonly currentHex = computed(() => normalizeHex(this.value()));
  protected readonly rgba = computed(() => hexToRgba(this.currentHex()));
  protected readonly hsv = computed(() => rgbToHsv(this.rgba().r, this.rgba().g, this.rgba().b));
  protected readonly alphaPercent = computed(() => Math.round(this.rgba().a * 100));
  protected readonly opaqueHex = computed(() =>
    rgbaToHex(this.rgba().r, this.rgba().g, this.rgba().b, 1, false),
  );

  private onChange: (val: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const target = this.defaultView() ?? this.views()[0] ?? 'swatches';
      if (!this.views().includes(this.activeView())) {
        this.activeView.set(target);
      }
    });
    effect(() => {
      this.hexDraft.set(this.currentHex());
    });
  }

  writeValue(val: string | null | undefined): void {
    if (val) this.value.set(normalizeHex(val));
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected getViewLabel(view: ColorPickerView): string {
    return VIEW_LABELS[view];
  }

  protected isSwatchSelected(hex: string): boolean {
    return this.currentHex().slice(0, 7) === normalizeHex(hex).slice(0, 7);
  }

  private commitHex(next: string): void {
    const norm = normalizeHex(next, this.currentHex());
    this.value.set(norm);
    this.onChange(norm);
    this.onTouched();
  }

  private commitRgb(r: number, g: number, b: number, a = this.rgba().a): void {
    this.commitHex(rgbaToHex(r, g, b, a, this.showAlpha()));
  }

  protected pickSwatch(hex: string): void {
    const rgb = hexToRgba(hex);
    this.commitRgb(rgb.r, rgb.g, rgb.b, this.rgba().a);
  }

  private updateSpectrum(clientX: number, clientY: number): void {
    const rect = this.spectrumEl()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const rgb = hsvToRgb(this.hsv().h, Math.round(x * 100), Math.round((1 - y) * 100));
    this.commitRgb(rgb.r, rgb.g, rgb.b);
  }

  private updateHue(clientX: number): void {
    const rect = this.hueEl()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rgb = hsvToRgb(Math.round(x * 360), this.hsv().s, this.hsv().v);
    this.commitRgb(rgb.r, rgb.g, rgb.b);
  }

  private updateAlpha(clientX: number): void {
    const rect = this.alphaEl()?.nativeElement.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    this.commitRgb(this.rgba().r, this.rgba().g, this.rgba().b, Math.round(x * 100) / 100);
  }

  protected onSpectrumDown(e: PointerEvent): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.updateSpectrum(e.clientX, e.clientY);
  }

  protected onSpectrumMove(e: PointerEvent): void {
    if (e.buttons === 1) this.updateSpectrum(e.clientX, e.clientY);
  }

  protected onHueDown(e: PointerEvent): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.updateHue(e.clientX);
  }

  protected onHueMove(e: PointerEvent): void {
    if (e.buttons === 1) this.updateHue(e.clientX);
  }

  protected onAlphaDown(e: PointerEvent): void {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.updateAlpha(e.clientX);
  }

  protected onAlphaMove(e: PointerEvent): void {
    if (e.buttons === 1) this.updateAlpha(e.clientX);
  }

  protected onRgbInput(channel: 'r' | 'g' | 'b', e: Event): void {
    const n = Number((e.target as HTMLInputElement).value);
    const cur = this.rgba();
    this.commitRgb(
      channel === 'r' ? n : cur.r,
      channel === 'g' ? n : cur.g,
      channel === 'b' ? n : cur.b,
    );
  }

  protected onAlphaRangeInput(e: Event): void {
    const a = Number((e.target as HTMLInputElement).value) / 100;
    const cur = this.rgba();
    this.commitRgb(cur.r, cur.g, cur.b, a);
  }

  protected onHexInput(e: Event): void {
    const next = (e.target as HTMLInputElement).value;
    this.hexDraft.set(next);
    if (isValidHex(next)) {
      this.commitHex(next);
    }
  }
}

let nextColorPickerFieldId = 0;

@Component({
  selector: 'bw-color-picker-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwColorPickerComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwColorPickerFieldComponent),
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
        (click)="toggleOpen()"
      >
        <span class="bw-color-picker-field__swatch bw-color-picker__checker">
          <div class="bw-color-picker__preview-fill" [style.background-color]="currentHex()"></div>
        </span>

        <button
          [id]="ids().inputId"
          type="button"
          [attr.aria-expanded]="open()"
          aria-haspopup="dialog"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          [attr.aria-describedby]="ids().describedBy || null"
          [disabled]="isDisabled()"
          class="bw-select-field__trigger"
        >
          <span class="bw-select-field__value bw-color-picker-field__hex">{{ currentHex() }}</span>
        </button>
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
            [value]="currentHex()"
            (valueChange)="handleValueChange($event)"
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
export class BwColorPickerFieldComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-color-picker-field-${++nextColorPickerFieldId}`;
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly value = model('#3241ff');
  readonly views = input<ReadonlyArray<ColorPickerView>>(['swatches', 'spectrum', 'sliders']);
  readonly defaultView = input<ColorPickerView | undefined>(undefined);
  readonly swatches = input<ReadonlyArray<string>>(BIWORK_COLOR_SWATCHES);
  readonly showAlpha = input(false);
  readonly showInput = input(true);
  readonly size = input<BiWorkSize>('md');
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(true);

  protected readonly open = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly currentHex = computed(() => normalizeHex(this.value()));
  protected readonly fieldClass = computed(() => getInputFieldClasses());
  protected readonly controlClass = computed(() => getInputControlClasses('bw-select-field__control'));
  protected readonly ids = computed(() =>
    getInputFieldDescribedBy(this.id() ?? this.fallbackId, {
      hasHelper: Boolean(this.helperText()),
      hasError: Boolean(this.error()),
    }),
  );

  private onChange: (val: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: string | null | undefined): void {
    if (val) this.value.set(normalizeHex(val));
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

  protected toggleOpen(): void {
    if (this.isDisabled()) return;
    this.open.set(!this.open());
  }

  protected handleValueChange(next: string): void {
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
