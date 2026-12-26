import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getSegmentedFieldClasses,
  type BiWorkSize,
  type SegmentedOption,
  type SegmentedOrientation,
  type SegmentedVariant,
} from '@biwork/core';
import { BwIconComponent } from '@biwork/angular/icon';

let nextSegmentedId = 0;

@Component({
  selector: 'bw-segmented-field',
  standalone: true,
  imports: [BwIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwSegmentedFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div
      [class]="rootClass()"
      [attr.data-size]="size()"
      [attr.data-variant]="variant()"
      [attr.data-orientation]="orientation()"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
      [attr.data-invalid]="error() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
    >
      @if (label()) {
        <div class="bw-input-field__label-row">
          <span [id]="groupId + '-label'" class="bw-input-field__label">
            {{ label() }}
            @if (required()) {
              <span class="bw-input-field__required">*</span>
            } @else if (optional()) {
              <span class="bw-input-field__optional">{{ optionalText() }}</span>
            }
          </span>
        </div>
      }

      @if (name()) {
        <input type="hidden" [attr.name]="name()" [value]="value() ?? ''" />
      }

      <div
        #trackEl
        role="radiogroup"
        [attr.aria-labelledby]="label() ? groupId + '-label' : null"
        [attr.aria-orientation]="orientation()"
        [attr.aria-invalid]="error() ? 'true' : null"
        class="bw-segmented__track"
      >
        <span
          aria-hidden="true"
          class="bw-segmented__indicator"
          [style.transform]="thumbTransform()"
          [style.width.px]="thumbWidth()"
          [style.height.px]="thumbHeight()"
          [style.opacity]="thumbOpacity()"
        ></span>

        @for (opt of options(); track opt.value; let idx = $index) {
          <button
            #itemEl
            type="button"
            role="radio"
            [attr.aria-checked]="isSelected(opt.value) ? 'true' : 'false'"
            [attr.tabindex]="getTabIndex(opt)"
            [disabled]="isDisabled() || opt.disabled"
            class="bw-segmented__item"
            [attr.data-selected]="isSelected(opt.value) ? 'true' : null"
            (click)="selectValue(opt.value)"
            (keydown)="onKeyDown(idx, $event)"
          >
            @if (opt.iconName) {
              <span class="bw-segmented__icon" aria-hidden="true">
                <bw-icon [name]="opt.iconName" />
              </span>
            }
            <span>{{ opt.label }}</span>
          </button>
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
export class BwSegmentedFieldComponent<T extends string = string> implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  private readonly trackEl = viewChild<ElementRef<HTMLElement>>('trackEl');
  private readonly itemEls = viewChildren<ElementRef<HTMLButtonElement>>('itemEl');

  readonly groupId = `bw-segmented-${++nextSegmentedId}`;

  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly options = input.required<ReadonlyArray<SegmentedOption<T>>>();
  readonly variant = input<SegmentedVariant>('solid');
  readonly orientation = input<SegmentedOrientation>('horizontal');
  readonly size = input<BiWorkSize>('md');
  readonly fullWidth = input(false);
  readonly disabled = input(false);
  readonly className = input('');

  readonly value = model<T | undefined>(undefined);

  private readonly cvaDisabled = signal(false);
  protected readonly thumbTransform = signal('translate(0px, 0px)');
  protected readonly thumbWidth = signal(0);
  protected readonly thumbHeight = signal(0);
  protected readonly thumbOpacity = signal(0);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getSegmentedFieldClasses(this.className()));
  private readonly firstEnabled = computed(
    () => this.options().find((opt) => !opt.disabled)?.value,
  );

  private onChange: (val: T | undefined) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      // Re-measure whenever selection, options, or layout inputs change
      this.value();
      this.options();
      this.size();
      this.orientation();
      this.fullWidth();
      this.variant();
      this.itemEls();
      queueMicrotask(() => this.measureThumb());
    });

    afterNextRender(() => {
      this.measureThumb();
      const track = this.trackEl()?.nativeElement;
      if (track && typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => this.measureThumb());
        ro.observe(track);
        this.destroyRef.onDestroy(() => ro.disconnect());
      }
    });
  }

  writeValue(val: T | null): void {
    this.value.set(val ?? undefined);
  }

  registerOnChange(fn: (val: T | undefined) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected isSelected(val: T): boolean {
    const current = this.value() ?? this.firstEnabled();
    return current === val;
  }

  protected getTabIndex(opt: SegmentedOption<T>): number {
    if (this.isDisabled() || opt.disabled) return -1;
    return this.isSelected(opt.value) ? 0 : -1;
  }

  protected selectValue(val: T): void {
    if (this.isDisabled()) return;
    this.value.set(val);
    this.onChange(val);
    this.onTouched();
  }

  protected onKeyDown(idx: number, event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    const nextKey = this.orientation() === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = this.orientation() === 'vertical' ? 'ArrowUp' : 'ArrowLeft';

    if (event.key === nextKey) {
      event.preventDefault();
      this.moveFocus(idx, 1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      this.moveFocus(idx, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.moveFocus(idx, 'first');
    } else if (event.key === 'End') {
      event.preventDefault();
      this.moveFocus(idx, 'last');
    }
  }

  private moveFocus(fromIdx: number, dir: 1 | -1 | 'first' | 'last'): void {
    const enabled = this.options()
      .map((opt, idx) => ({ opt, idx }))
      .filter(({ opt }) => !opt.disabled);
    if (enabled.length === 0) return;

    let target = enabled[0]!;
    if (dir === 'last') {
      target = enabled[enabled.length - 1]!;
    } else if (dir !== 'first') {
      const pos = enabled.findIndex((e) => e.idx === fromIdx);
      const nextPos = pos === -1 ? 0 : (pos + dir + enabled.length) % enabled.length;
      target = enabled[nextPos]!;
    }

    this.selectValue(target.opt.value);
    this.itemEls()[target.idx]?.nativeElement.focus();
  }

  private measureThumb(): void {
    const opts = this.options();
    const current = this.value() ?? this.firstEnabled();
    const activeIdx = opts.findIndex((o) => o.value === current);
    const activeEl = activeIdx >= 0 ? this.itemEls()[activeIdx]?.nativeElement : undefined;
    if (!activeEl) {
      this.thumbOpacity.set(0);
      return;
    }
    this.thumbTransform.set(`translate(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px)`);
    this.thumbWidth.set(activeEl.offsetWidth);
    this.thumbHeight.set(activeEl.offsetHeight);
    this.thumbOpacity.set(1);
  }
}
