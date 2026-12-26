import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getKbdClasses,
  getKbdGroupClasses,
  parseShortcutKeys,
  type KbdSize,
  type KbdVariant,
} from '@biwork/core';

@Component({
  selector: 'bw-kbd',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <kbd
      [class]="kbdClass()"
      [attr.data-size]="size()"
      [attr.data-variant]="variant()"
    >
      <ng-content />
    </kbd>
  `,
})
export class BwKbdComponent {
  readonly size = input<KbdSize>('sm');
  readonly variant = input<KbdVariant>('default');
  readonly className = input('');

  protected readonly kbdClass = computed(() => getKbdClasses(this.className()));
}

@Component({
  selector: 'bw-kbd-group',
  standalone: true,
  imports: [BwKbdComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="groupClass()">
      @if (resolvedKeys().length > 0) {
        @for (key of resolvedKeys(); track $index; let idx = $index) {
          @if (idx > 0 && separator()) {
            <span class="bw-kbd-group__sep" aria-hidden="true">{{ separator() }}</span>
          }
          <bw-kbd [size]="size()" [variant]="variant()">{{ key }}</bw-kbd>
        }
      } @else {
        <ng-content />
      }
    </span>
  `,
})
export class BwKbdGroupComponent {
  readonly keys = input<string[] | undefined>(undefined);
  readonly shortcut = input<string | undefined>(undefined);
  readonly separator = input<string | undefined>(undefined);
  readonly size = input<KbdSize>('sm');
  readonly variant = input<KbdVariant>('default');
  readonly className = input('');

  protected readonly groupClass = computed(() => getKbdGroupClasses(this.className()));
  protected readonly resolvedKeys = computed(() => {
    const explicit = this.keys();
    if (explicit) return explicit;
    const raw = this.shortcut();
    return raw ? parseShortcutKeys(raw) : [];
  });
}
