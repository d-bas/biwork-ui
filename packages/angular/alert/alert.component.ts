import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  getAlertClasses,
  getAlertRole,
  type AlertSize,
  type AlertTone,
  type AlertVariant,
} from '@biwork/core';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';

@Component({
  selector: 'bw-alert',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="resolvedRole()"
      [class]="alertClass()"
      [attr.data-tone]="tone()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
    >
      @if (!hideIcon()) {
        <span class="bw-alert__icon" aria-hidden="true">
          <ng-content select="[bwIcon]">
            @switch (tone()) {
              @case ('success') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <circle cx="12" cy="12" r="9" />
                  <path d="m8.5 12.2 2.4 2.4 4.8-5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              }
              @case ('warning') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <path
                    d="M12 3.8 21 19.2a1 1 0 0 1-.86 1.5H3.86a1 1 0 0 1-.86-1.5L12 3.8Z"
                    stroke-linejoin="round"
                  />
                  <path d="M12 9.5v4.5M12 17.2h.01" stroke-linecap="round" />
                </svg>
              }
              @case ('error') {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v4.5M12 16h.01" stroke-linecap="round" />
                </svg>
              }
              @default {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" stroke-linecap="round" />
                </svg>
              }
            }
          </ng-content>
        </span>
      }

      <div class="bw-alert__body">
        @if (title()) {
          <div class="bw-alert__title">{{ title() }}</div>
        }
        <div class="bw-alert__description"><ng-content /></div>
      </div>

      <div class="bw-alert__actions"><ng-content select="[bwActions]" /></div>

      @if (closable()) {
        <bw-close-button
          class="bw-alert__close"
          size="md"
          [tone]="variant() === 'solid' ? 'inherit' : 'neutral'"
          [label]="closeLabel()"
          (clicked)="closed.emit($event)"
        />
      }
    </div>
  `,
})
export class BwAlertComponent {
  readonly tone = input<AlertTone>('info');
  readonly variant = input<AlertVariant>('soft');
  readonly size = input<AlertSize>('md');
  readonly title = input<string | undefined>(undefined);
  readonly hideIcon = input(false);
  readonly closable = input(false);
  readonly closeLabel = input('Dismiss alert');
  readonly role = input<string | undefined>(undefined);
  readonly className = input('');

  readonly closed = output<MouseEvent>();

  protected readonly resolvedRole = computed(() => this.role() ?? getAlertRole(this.tone()));
  protected readonly alertClass = computed(() => getAlertClasses(this.className()));
}
