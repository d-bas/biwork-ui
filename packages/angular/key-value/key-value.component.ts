import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  forwardRef,
  inject,
  input,
  type Signal,
} from '@angular/core';
import {
  getKeyValueClasses,
  getKeyValueGroupClasses,
  type BiWorkSize,
  type KeyValueColumns,
  type KeyValueGroupVariant,
  type KeyValueOrientation,
} from '@biwork/core';

export interface BwKeyValueGroupContext {
  orientation: Signal<KeyValueOrientation>;
}

export const BW_KEY_VALUE_GROUP = new InjectionToken<BwKeyValueGroupContext>('BW_KEY_VALUE_GROUP');

@Component({
  selector: 'bw-key-value-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_KEY_VALUE_GROUP,
      useExisting: forwardRef(() => BwKeyValueGroupComponent),
    },
  ],
  template: `
    <dl
      [class]="groupClass()"
      [attr.data-columns]="'' + columns()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [attr.data-dividers]="dividers() ? 'true' : null"
      [attr.data-compact]="compact() ? 'true' : null"
      [style.--bw-kv-key-width]="keyWidth() || null"
    >
      <ng-content />
    </dl>
  `,
})
export class BwKeyValueGroupComponent implements BwKeyValueGroupContext {
  readonly columns = input<KeyValueColumns>(2);
  readonly orientation = input<KeyValueOrientation>('vertical');
  readonly variant = input<KeyValueGroupVariant>('plain');
  readonly size = input<BiWorkSize>('md');
  readonly dividers = input(false);
  readonly compact = input(false);
  readonly keyWidth = input<string | undefined>(undefined);
  readonly className = input('');

  protected readonly groupClass = computed(() => getKeyValueGroupClasses(this.className()));
}

@Component({
  selector: 'bw-key-value',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.grid-column]': 'colSpan() ? "span " + colSpan() + " / span " + colSpan() : null',
  },
  template: `
    <div [class]="kvClass()" [attr.data-orientation]="resolvedOrientation()">
      <dt class="bw-kv__key">
        <span class="bw-kv__icon" aria-hidden="true"><ng-content select="[bwKeyIcon]" /></span>
        <span class="bw-kv__key-text">{{ label() }}</span>
      </dt>
      <dd class="bw-kv__value"><ng-content /></dd>
    </div>
  `,
})
export class BwKeyValueComponent {
  private readonly group = inject(BW_KEY_VALUE_GROUP, { optional: true });

  readonly label = input.required<string>();
  readonly orientation = input<KeyValueOrientation | undefined>(undefined);
  readonly colSpan = input<number | undefined>(undefined);
  readonly className = input('');

  protected readonly resolvedOrientation = computed<KeyValueOrientation>(
    () => this.orientation() ?? this.group?.orientation() ?? 'vertical',
  );
  protected readonly kvClass = computed(() => getKeyValueClasses(this.className()));
}
