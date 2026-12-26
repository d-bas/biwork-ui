import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getSwitchClasses,
  type BiWorkSize,
  type SwitchColor,
  type SwitchLabelPosition,
} from '@biwork/core';

let nextSwitchId = 0;

@Component({
  selector: 'bw-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwSwitchComponent),
      multi: true,
    },
  ],
  template: `
    <div class="bw-switch-field">
      <label
        [attr.for]="resolvedId()"
        [class]="switchClass()"
        [attr.data-checked]="checked() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-label-position]="labelPosition()"
        [attr.data-size]="size()"
        [attr.data-color]="color()"
      >
        <input
          [id]="resolvedId()"
          type="checkbox"
          role="switch"
          [checked]="checked()"
          [disabled]="isDisabled()"
          [attr.name]="name() || null"
          [attr.aria-checked]="checked()"
          [attr.aria-invalid]="isInvalid() ? 'true' : null"
          class="bw-switch__input"
          (change)="onInputChange($event)"
          (blur)="onTouched()"
        />

        <span class="bw-switch__track" aria-hidden="true">
          @if (trackText()) {
            <span class="bw-switch__text">{{ trackText() }}</span>
          }
          <span class="bw-switch__thumb">
            @if (checked()) {
              <ng-content select="[bwCheckedIcon]" />
            } @else {
              <ng-content select="[bwUncheckedIcon]" />
            }
            <ng-content select="[bwThumbIcon]" />
          </span>
        </span>

        @if (label() || description()) {
          <span class="bw-switch__content">
            @if (label()) {
              <span class="bw-switch__label">{{ label() }}</span>
            }
            @if (description()) {
              <span class="bw-switch__description">{{ description() }}</span>
            }
          </span>
        }
      </label>

      @if (error()) {
        <p class="bw-switch-field__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
})
export class BwSwitchComponent implements ControlValueAccessor {
  private readonly fallbackId = `bw-switch-${++nextSwitchId}`;
  private readonly cvaDisabled = signal(false);

  readonly id = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly invalid = input(false);
  readonly labelPosition = input<SwitchLabelPosition>('right');
  readonly checked = model(false);
  readonly onText = input<string | undefined>(undefined);
  readonly offText = input<string | undefined>(undefined);
  readonly size = input<BiWorkSize>('md');
  readonly color = input<SwitchColor>('primary');
  readonly disabled = input(false);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  protected readonly resolvedId = computed(() => this.id() ?? this.fallbackId);
  protected readonly switchClass = computed(() => getSwitchClasses(this.extraClass()));
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly trackText = computed(() => (this.checked() ? this.onText() : this.offText()));

  private onChange: (value: boolean) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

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
    const next = (event.target as HTMLInputElement).checked;
    this.checked.set(next);
    this.onChange(next);
  }
}
