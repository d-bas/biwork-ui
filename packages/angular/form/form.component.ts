import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  type Signal,
} from '@angular/core';
import {
  getFieldErrorClasses,
  getFieldGroupClasses,
  getFieldLabelClasses,
  getFieldsetClasses,
  getFieldTipClasses,
  getFormClasses,
  type BiWorkSize,
  type FieldGroupOrientation,
  type FieldsetLegendPosition,
  type FieldsetVariant,
  type FieldTipTone,
  type FormLayout,
  type FormSpacing,
} from '@biwork/core';
import { BwTooltipComponent } from '@biwork/angular/tooltip';

export interface BwFormContext {
  layout: Signal<FormLayout>;
  disabled: Signal<boolean>;
}

export const BW_FORM = new InjectionToken<BwFormContext>('BW_FORM');

/* ===== Form ===== */
@Component({
  selector: 'bw-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_FORM,
      useExisting: forwardRef(() => BwFormComponent),
    },
  ],
  template: `
    <form
      [attr.novalidate]="noValidate() ? '' : null"
      [class]="formClass()"
      [style.--bw-form-label-width]="labelWidth() || null"
      [attr.data-layout]="layout()"
      [attr.data-spacing]="spacing()"
      (submit)="onSubmit($event)"
    >
      <ng-content />
    </form>
  `,
})
export class BwFormComponent implements BwFormContext {
  readonly layout = input<FormLayout>('vertical');
  readonly spacing = input<FormSpacing>('md');
  readonly labelWidth = input<string | undefined>(undefined);
  readonly disabled = input(false);
  readonly noValidate = input(true);
  readonly preventDefault = input(true);
  readonly className = input('');

  readonly formSubmit = output<SubmitEvent>();

  protected readonly formClass = computed(() => getFormClasses(this.className()));

  protected onSubmit(event: Event): void {
    if (this.preventDefault()) event.preventDefault();
    this.formSubmit.emit(event as SubmitEvent);
  }
}

/* ===== Fieldset ===== */
@Component({
  selector: 'bw-fieldset',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset
      [disabled]="isDisabled()"
      [class]="fieldsetClass()"
      [attr.data-variant]="variant()"
      [attr.data-legend-position]="legendPosition() !== 'inside' ? legendPosition() : null"
    >
      @if (legend() || description()) {
        <legend
          class="bw-fieldset__legend"
          [attr.data-collapsible]="collapsible() ? 'true' : null"
          (click)="toggle()"
        >
          @if (collapsible()) {
            <span
              class="bw-fieldset__chevron"
              [attr.data-open]="isOpen() ? 'true' : 'false'"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          }
          <span class="bw-fieldset__icon"><ng-content select="[bwFieldsetIcon]" /></span>
          <span class="bw-fieldset__title-wrap">
            @if (legend()) {
              <span>{{ legend() }}</span>
            }
            @if (description()) {
              <p class="bw-fieldset__description">{{ description() }}</p>
            }
          </span>
          <span class="bw-fieldset__end" (click)="stopIfCollapsible($event)">
            <ng-content select="[bwFieldsetEnd]" />
          </span>
        </legend>
      }

      @if (collapsible()) {
        <div class="bw-fieldset__collapse" [attr.data-open]="isOpen() ? 'true' : 'false'">
          <div class="bw-fieldset__collapse-inner">
            <div class="bw-fieldset__body"><ng-content /></div>
          </div>
        </div>
      } @else {
        <div class="bw-fieldset__body"><ng-content /></div>
      }
    </fieldset>
  `,
})
export class BwFieldsetComponent {
  private readonly form = inject(BW_FORM, { optional: true });

  readonly legend = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly variant = input<FieldsetVariant>('plain');
  readonly legendPosition = input<FieldsetLegendPosition>('inside');
  readonly collapsible = input(false);
  readonly open = model(true);
  readonly disabled = input<boolean | undefined>(undefined);
  readonly className = input('');

  protected readonly fieldsetClass = computed(() => getFieldsetClasses(this.className()));
  protected readonly isDisabled = computed(() => this.disabled() ?? this.form?.disabled() ?? false);
  protected readonly isOpen = computed(() => (this.collapsible() ? this.open() : true));

  protected toggle(): void {
    if (this.collapsible()) {
      this.open.set(!this.open());
    }
  }

  protected stopIfCollapsible(event: Event): void {
    if (this.collapsible()) {
      event.stopPropagation();
    }
  }
}

/* ===== FieldGroup ===== */
@Component({
  selector: 'bw-field-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="groupClass()"
      [attr.data-orientation]="orientation()"
      [attr.data-columns]="orientation() === 'grid' && columns() ? columns() : null"
      [attr.data-gap]="gap() || null"
      [attr.data-row]="isRow() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwFieldGroupComponent {
  private readonly form = inject(BW_FORM, { optional: true });

  readonly orientation = input<FieldGroupOrientation>('vertical');
  readonly columns = input<2 | 3 | 4 | undefined>(undefined);
  readonly gap = input<FormSpacing | undefined>(undefined);
  readonly row = input(false);
  readonly className = input('');

  protected readonly groupClass = computed(() => getFieldGroupClasses(this.className()));
  protected readonly isRow = computed(
    () => this.row() || (this.orientation() === 'vertical' && this.form?.layout() === 'horizontal'),
  );
}

/* ===== FieldLabel ===== */
@Component({
  selector: 'bw-field-label',
  standalone: true,
  imports: [BwTooltipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label
      [attr.for]="for() || null"
      [class]="labelClass()"
      [attr.data-size]="size()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-invalid]="invalid() ? 'true' : null"
    >
      <span class="bw-field-label__icon" aria-hidden="true">
        <ng-content select="[bwLabelIcon]" />
      </span>
      <span><ng-content /></span>
      @if (required()) {
        <span class="bw-field-label__required" aria-hidden="true">*</span>
      } @else if (optional()) {
        <span class="bw-field-label__optional">{{ optionalText() }}</span>
      }
      @if (tooltip()) {
        <bw-tooltip [content]="tooltip()!">
          <span class="bw-field-label__tooltip" tabindex="0" aria-label="Help">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" stroke-linecap="round" />
            </svg>
          </span>
        </bw-tooltip>
      }
    </label>
  `,
})
export class BwFieldLabelComponent {
  readonly for = input<string | undefined>(undefined);
  readonly required = input(false);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly size = input<BiWorkSize>('md');
  readonly tooltip = input<string | undefined>(undefined);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly className = input('');

  protected readonly labelClass = computed(() => getFieldLabelClasses(this.className()));
}

/* ===== FieldTip ===== */
@Component({
  selector: 'bw-field-tip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p [attr.id]="id() || null" [class]="tipClass()" [attr.data-tone]="tone()">
      @if (showIcon()) {
        <span class="bw-field-tip__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" stroke-linecap="round" />
          </svg>
        </span>
      }
      <span><ng-content /></span>
    </p>
  `,
})
export class BwFieldTipComponent {
  readonly id = input<string | undefined>(undefined);
  readonly tone = input<FieldTipTone>('muted');
  readonly showIcon = input(false);
  readonly className = input('');

  protected readonly tipClass = computed(() => getFieldTipClasses(this.className()));
}

/* ===== FieldError ===== */
@Component({
  selector: 'bw-field-error',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [attr.id]="id() || null" role="alert" [class]="errorClass()">
      @if (showIcon()) {
        <span class="bw-field-error__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" stroke-linecap="round" />
          </svg>
        </span>
      }
      @if (errors().length > 1) {
        <ul class="bw-field-error__list">
          @for (err of errors(); track err) {
            <li>{{ err }}</li>
          }
        </ul>
      } @else if (errors().length === 1) {
        <span>{{ errors()[0] }}</span>
      } @else {
        <span><ng-content /></span>
      }
    </div>
  `,
})
export class BwFieldErrorComponent {
  readonly id = input<string | undefined>(undefined);
  readonly errors = input<ReadonlyArray<string>>([]);
  readonly showIcon = input(true);
  readonly className = input('');

  protected readonly errorClass = computed(() => getFieldErrorClasses(this.className()));
}
