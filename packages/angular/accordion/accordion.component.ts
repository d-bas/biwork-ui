import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  forwardRef,
  inject,
  input,
  model,
  type Signal,
} from '@angular/core';
import {
  getAccordionClasses,
  getAccordionItemClasses,
  isAccordionItemExpanded,
  nextAccordionValue,
  type AccordionChevronPosition,
  type AccordionValue,
  type AccordionVariant,
  type BiWorkSize,
} from '@biwork/core';

let nextAccordionId = 0;

export interface BwAccordionContext {
  value: Signal<AccordionValue>;
  chevronPosition: Signal<AccordionChevronPosition>;
  disabled: Signal<boolean>;
  toggle: (itemValue: string) => void;
}

export const BW_ACCORDION = new InjectionToken<BwAccordionContext>('BW_ACCORDION');

@Component({
  selector: 'bw-accordion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_ACCORDION,
      useExisting: forwardRef(() => BwAccordionComponent),
    },
  ],
  template: `
    <div [class]="accordionClass()" [attr.data-variant]="variant()" [attr.data-size]="size()">
      <ng-content />
    </div>
  `,
})
export class BwAccordionComponent implements BwAccordionContext {
  readonly variant = input<AccordionVariant>('card');
  readonly size = input<BiWorkSize>('md');
  readonly multiple = input(false);
  readonly collapsible = input(true);
  readonly chevronPosition = input<AccordionChevronPosition>('left');
  readonly value = model<AccordionValue>(null);
  readonly disabled = input(false);
  readonly className = input('');

  protected readonly accordionClass = computed(() => getAccordionClasses(this.className()));

  toggle(itemValue: string): void {
    const next = nextAccordionValue(
      this.value(),
      itemValue,
      this.multiple(),
      this.collapsible(),
    );
    this.value.set(next);
  }
}

@Component({
  selector: 'bw-accordion-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="itemClass()"
      [attr.data-expanded]="isExpanded() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
    >
      <div
        class="bw-accordion-item__header"
        [attr.data-expanded]="isExpanded() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
      >
        <button
          [id]="triggerId"
          type="button"
          class="bw-accordion-item__trigger"
          [attr.aria-expanded]="isExpanded()"
          [attr.aria-controls]="panelId"
          [disabled]="isDisabled()"
          (click)="handleToggle()"
        >
          @if (resolvedChevron() === 'left') {
            <span
              class="bw-accordion-item__chevron"
              data-position="left"
              [attr.data-expanded]="isExpanded() ? 'true' : null"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          }

          <span class="bw-accordion-item__start"><ng-content select="[bwAccordionStart]" /></span>

          <span class="bw-accordion-item__titles">
            <span class="bw-accordion-item__title">{{ title() }}</span>
            @if (subtitle()) {
              <span class="bw-accordion-item__subtitle">{{ subtitle() }}</span>
            }
          </span>

          @if (resolvedChevron() === 'right') {
            <span
              class="bw-accordion-item__chevron"
              data-position="right"
              [attr.data-expanded]="isExpanded() ? 'true' : null"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          }
        </button>

        <span class="bw-accordion-item__end" (click)="$event.stopPropagation()">
          <ng-content select="[bwAccordionEnd]" />
        </span>
      </div>

      <div
        [id]="panelId"
        role="region"
        [attr.aria-labelledby]="triggerId"
        class="bw-accordion-item__panel"
        [attr.data-expanded]="isExpanded() ? 'true' : null"
        [attr.aria-hidden]="!isExpanded()"
      >
        <div class="bw-accordion-item__panel-inner">
          <div class="bw-accordion-item__content">
            <ng-content />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class BwAccordionItemComponent {
  private readonly accordion = inject(BW_ACCORDION, { optional: true });
  private readonly baseId = `bw-acc-${++nextAccordionId}`;

  protected readonly triggerId = `${this.baseId}-trigger`;
  protected readonly panelId = `${this.baseId}-panel`;

  readonly value = input<string | undefined>(undefined);
  readonly title = input.required<string>();
  readonly subtitle = input<string | undefined>(undefined);
  readonly expanded = model(false);
  readonly chevronPosition = input<AccordionChevronPosition | undefined>(undefined);
  readonly disabled = input(false);
  readonly className = input('');

  protected readonly inGroup = computed(() => this.accordion !== null && this.value() !== undefined);
  protected readonly isExpanded = computed(() =>
    this.inGroup()
      ? isAccordionItemExpanded(this.accordion!.value(), this.value()!)
      : this.expanded(),
  );
  protected readonly isDisabled = computed(
    () => this.disabled() || Boolean(this.accordion?.disabled()),
  );
  protected readonly resolvedChevron = computed<AccordionChevronPosition>(
    () => this.chevronPosition() ?? this.accordion?.chevronPosition() ?? 'left',
  );
  protected readonly itemClass = computed(() => getAccordionItemClasses(this.className()));

  protected handleToggle(): void {
    if (this.isDisabled()) return;
    if (this.inGroup()) {
      this.accordion!.toggle(this.value()!);
      return;
    }
    this.expanded.set(!this.expanded());
  }
}
