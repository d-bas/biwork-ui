import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
  type Signal,
} from '@angular/core';
import {
  getStepClasses,
  getStepperClasses,
  resolveStepStatus,
  type BiWorkSize,
  type StepStatus,
  type StepperOrientation,
} from '@biwork/core';

export interface BwStepperContext {
  activeStep: Signal<number>;
  orientation: Signal<StepperOrientation>;
  showNumbers: Signal<boolean>;
  showCheckOnComplete: Signal<boolean>;
  clickable: Signal<boolean>;
  selectStep: (index: number) => void;
}

export const BW_STEPPER = new InjectionToken<BwStepperContext>('BW_STEPPER');

@Component({
  selector: 'bw-step',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <li
      [class]="stepClass()"
      [attr.data-status]="resolvedStatus()"
      [attr.aria-current]="resolvedStatus() === 'active' ? 'step' : null"
    >
      <div class="bw-step__track">
        <button
          type="button"
          class="bw-step__trigger"
          [attr.data-clickable]="isClickable() ? 'true' : null"
          [disabled]="disabled() || !stepper.clickable()"
          (click)="onSelect()"
        >
          <span class="bw-step__indicator">
            <ng-content select="[bwStepIcon]">
              @if (resolvedStatus() === 'completed' && stepper.showCheckOnComplete()) {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                  <path d="m5 12 5 5L20 7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              } @else if (resolvedStatus() === 'error') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
                  <path d="M18 6 6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              } @else if (resolvedStatus() === 'warning') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M12 7v6M12 17h.01" stroke-linecap="round" />
                </svg>
              } @else if (stepper.showNumbers()) {
                {{ index() + 1 }}
              } @else {
                <span class="bw-step__dot" aria-hidden="true"></span>
              }
            </ng-content>
          </span>

          @if (stepper.orientation() === 'horizontal') {
            <span class="bw-step__content">
              <span class="bw-step__title">{{ title() }}</span>
              @if (description()) {
                <span class="bw-step__description">{{ description() }}</span>
              }
            </span>
          }
        </button>
        <span class="bw-step__connector bw-step__connector--v" aria-hidden="true"></span>
      </div>

      @if (stepper.orientation() === 'vertical') {
        <div class="bw-step__content">
          <span class="bw-step__title">{{ title() }}</span>
          @if (description()) {
            <span class="bw-step__description">{{ description() }}</span>
          }
        </div>
      }

      <span class="bw-step__connector bw-step__connector--h" aria-hidden="true"></span>
    </li>
  `,
})
export class BwStepComponent {
  protected readonly stepper = inject(BW_STEPPER);

  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly status = input<StepStatus | undefined>(undefined);
  readonly disabled = input(false);
  readonly className = input('');

  readonly index = signal(0);

  protected readonly resolvedStatus = computed(() =>
    resolveStepStatus(this.index(), this.stepper.activeStep(), this.status()),
  );
  protected readonly isClickable = computed(() => this.stepper.clickable() && !this.disabled());
  protected readonly stepClass = computed(() => getStepClasses(this.className()));

  protected onSelect(): void {
    if (!this.isClickable()) return;
    this.stepper.selectStep(this.index());
  }
}

@Component({
  selector: 'bw-stepper',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_STEPPER,
      useExisting: forwardRef(() => BwStepperComponent),
    },
  ],
  template: `
    <ol
      [class]="stepperClass()"
      [attr.data-orientation]="orientation()"
      [attr.data-size]="size()"
    >
      <ng-content />
    </ol>
  `,
})
export class BwStepperComponent implements BwStepperContext {
  private readonly steps = contentChildren(BwStepComponent);

  readonly activeStep = model(0);
  readonly orientation = input<StepperOrientation>('horizontal');
  readonly size = input<BiWorkSize>('md');
  readonly showNumbers = input(true);
  readonly showCheckOnComplete = input(true);
  readonly clickable = input(false);
  readonly className = input('');

  protected readonly stepperClass = computed(() => getStepperClasses(this.className()));

  constructor() {
    effect(() => {
      this.steps().forEach((step, idx) => step.index.set(idx));
    });
  }

  selectStep(index: number): void {
    if (!this.clickable()) return;
    this.activeStep.set(index);
  }
}
