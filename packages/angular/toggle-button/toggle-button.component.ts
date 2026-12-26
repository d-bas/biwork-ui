import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  type Signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  getToggleButtonClasses,
  getToggleButtonGroupClasses,
  isToggleValueSelected,
  nextToggleGroupValue,
  type BiWorkSize,
  type ToggleButtonColor,
  type ToggleButtonGroupValue,
  type ToggleButtonOrientation,
  type ToggleButtonVariant,
} from '@biwork/core';

export interface BwToggleButtonGroupContext {
  value: Signal<ToggleButtonGroupValue>;
  itemOrientation: Signal<ToggleButtonOrientation>;
  variant: Signal<ToggleButtonVariant>;
  color: Signal<ToggleButtonColor>;
  size: Signal<BiWorkSize>;
  isDisabled: Signal<boolean>;
  toggle: (itemValue: string) => void;
}

export const BW_TOGGLE_BUTTON_GROUP = new InjectionToken<BwToggleButtonGroupContext>(
  'BW_TOGGLE_BUTTON_GROUP',
);

@Component({
  selector: 'bw-toggle-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwToggleButtonComponent),
      multi: true,
    },
  ],
  host: {
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
  },
  template: `
    <button
      type="button"
      [class]="buttonClass()"
      [disabled]="isDisabled()"
      [attr.aria-pressed]="isPressed()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.data-pressed]="isPressed() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
      [attr.data-orientation]="resolvedOrientation()"
      [attr.data-variant]="resolvedVariant()"
      [attr.data-color]="resolvedColor()"
      [attr.data-size]="resolvedSize()"
      [attr.data-icon-only]="iconOnly() ? 'true' : null"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
      (click)="handleClick()"
      (blur)="onTouched()"
    >
      <span class="bw-toggle-button__content">
        <ng-content select="[bwStartIcon]" />
        <ng-content />
        <ng-content select="[bwEndIcon]" />
      </span>
    </button>
  `,
})
export class BwToggleButtonComponent implements ControlValueAccessor {
  private readonly group = inject(BW_TOGGLE_BUTTON_GROUP, { optional: true });

  readonly value = input<string | undefined>(undefined);
  readonly pressed = model<boolean>(false);
  readonly orientation = input<ToggleButtonOrientation | undefined>(undefined);
  readonly variant = input<ToggleButtonVariant | undefined>(undefined);
  readonly color = input<ToggleButtonColor | undefined>(undefined);
  readonly size = input<BiWorkSize | undefined>(undefined);
  readonly iconOnly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly className = input<string>('');

  private readonly cvaDisabled = signal(false);
  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected readonly inGroup = computed(() => this.group !== null && this.value() !== undefined);
  protected readonly isPressed = computed(() =>
    this.inGroup() ? isToggleValueSelected(this.group!.value(), this.value()) : this.pressed(),
  );
  protected readonly isDisabled = computed(
    () => this.disabled() || this.cvaDisabled() || Boolean(this.group?.isDisabled()),
  );
  protected readonly resolvedOrientation = computed<ToggleButtonOrientation>(
    () => this.orientation() ?? this.group?.itemOrientation() ?? 'horizontal',
  );
  protected readonly resolvedVariant = computed<ToggleButtonVariant>(
    () => this.variant() ?? this.group?.variant() ?? 'default',
  );
  protected readonly resolvedColor = computed<ToggleButtonColor>(
    () => this.color() ?? this.group?.color() ?? 'primary',
  );
  protected readonly resolvedSize = computed<BiWorkSize>(
    () => this.size() ?? this.group?.size() ?? 'md',
  );
  protected readonly buttonClass = computed(() => getToggleButtonClasses(this.className()));

  protected handleClick(): void {
    if (this.isDisabled()) return;
    if (this.inGroup()) {
      this.group!.toggle(this.value()!);
      return;
    }
    const next = !this.pressed();
    this.pressed.set(next);
    this.onChange(next);
  }

  writeValue(val: boolean | null): void {
    this.pressed.set(Boolean(val));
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
}

@Component({
  selector: 'bw-toggle-button-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwToggleButtonGroupComponent),
      multi: true,
    },
    {
      provide: BW_TOGGLE_BUTTON_GROUP,
      useExisting: forwardRef(() => BwToggleButtonGroupComponent),
    },
  ],
  host: {
    '[attr.data-full-width]': 'fullWidth() ? "true" : null',
  },
  template: `
    <div
      role="group"
      [class]="groupClass()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.data-orientation]="orientation()"
      [attr.data-variant]="variant()"
      [attr.data-attached]="attached() ? 'true' : 'false'"
      [attr.data-full-width]="fullWidth() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwToggleButtonGroupComponent
  implements ControlValueAccessor, BwToggleButtonGroupContext
{
  readonly value = model<ToggleButtonGroupValue>(null);
  readonly orientation = input<ToggleButtonOrientation>('horizontal');
  readonly itemOrientation = input<ToggleButtonOrientation>('horizontal');
  readonly variant = input<ToggleButtonVariant>('default');
  readonly color = input<ToggleButtonColor>('primary');
  readonly size = input<BiWorkSize>('md');
  readonly multiple = input<boolean>(false);
  readonly allowEmpty = input<boolean | undefined>(undefined);
  readonly attached = input<boolean>(true);
  readonly disabled = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly className = input<string>('');

  private readonly cvaDisabled = signal(false);
  private onChange: (value: ToggleButtonGroupValue) => void = () => {};
  private onTouched: () => void = () => {};

  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly groupClass = computed(() => getToggleButtonGroupClasses(this.className()));

  toggle(itemValue: string): void {
    if (this.isDisabled()) return;
    const next = nextToggleGroupValue(
      this.value(),
      itemValue,
      this.multiple(),
      this.allowEmpty(),
    );
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  writeValue(val: ToggleButtonGroupValue): void {
    this.value.set(val ?? null);
  }

  registerOnChange(fn: (value: ToggleButtonGroupValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}
