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
  getCellSwitchClasses,
  type BiWorkSize,
  type SwitchColor,
} from '@biwork/core';
import { BwSwitchComponent } from '@biwork/angular/switch';

let nextCellSwitchId = 0;

@Component({
  selector: 'bw-cell-switch-field',
  standalone: true,
  imports: [BwSwitchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwCellSwitchFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div class="bw-cell-switch-wrap">
      <div
        [class]="cellClass()"
        [attr.data-size]="size()"
        [attr.data-compact]="!description() ? 'true' : null"
        [attr.data-checked]="checked() ? 'true' : null"
        [attr.data-highlight]="highlightWhenChecked() ? 'true' : null"
        [attr.data-invalid]="isInvalid() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
        (click)="onCellClick($event)"
      >
        <span class="bw-cell-switch__start" aria-hidden="true">
          <ng-content select="[bwCellIcon]" />
        </span>

        <div class="bw-cell-switch__body">
          <span class="bw-cell-switch__label">{{ label() }}</span>
          @if (description()) {
            <span class="bw-cell-switch__description">{{ description() }}</span>
          }
        </div>

        <span class="bw-cell-switch__control">
          <bw-switch
            [id]="controlId"
            [name]="name()"
            [checked]="checked()"
            (checkedChange)="onSwitchChange($event)"
            [size]="size()"
            [color]="color()"
            [onText]="onText()"
            [offText]="offText()"
            [disabled]="isDisabled()"
            [invalid]="isInvalid()"
          />
        </span>
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
})
export class BwCellSwitchFieldComponent implements ControlValueAccessor {
  readonly controlId = `bw-cell-switch-${++nextCellSwitchId}`;

  readonly name = input<string | undefined>(undefined);
  readonly label = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly invalid = input(false);
  readonly size = input<BiWorkSize>('md');
  readonly color = input<SwitchColor>('primary');
  readonly onText = input<string | undefined>(undefined);
  readonly offText = input<string | undefined>(undefined);
  readonly highlightWhenChecked = input(false);
  readonly disabled = input(false);
  readonly className = input('');

  readonly checked = model(false);

  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly cellClass = computed(() => getCellSwitchClasses(this.className()));

  private onChange: (val: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(val: boolean | null): void {
    this.checked.set(Boolean(val));
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onCellClick(event: MouseEvent): void {
    if (this.isDisabled()) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, label, button, a')) return;
    this.onSwitchChange(!this.checked());
  }

  protected onSwitchChange(next: boolean): void {
    if (this.isDisabled()) return;
    this.checked.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
