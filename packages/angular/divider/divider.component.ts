import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getDividerClasses,
  type DividerAlign,
  type DividerOrientation,
  type DividerSpacing,
  type DividerTone,
  type DividerVariant,
} from '@biwork/core';

@Component({
  selector: 'bw-divider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-orientation]': 'orientation()',
  },
  template: `
    @if (hasLabel()) {
      <div
        [attr.role]="decorative() ? null : 'separator'"
        [attr.aria-hidden]="decorative() ? 'true' : null"
        [class]="dividerClass()"
        data-orientation="horizontal"
        [attr.data-variant]="variant()"
        [attr.data-tone]="tone()"
        [attr.data-spacing]="spacing()"
        [attr.data-align]="align()"
        [attr.data-inset]="inset() ? 'true' : null"
        data-has-label="true"
      >
        <span class="bw-divider__label">
          @if (label()) {
            {{ label() }}
          } @else {
            <ng-content />
          }
        </span>
      </div>
    } @else if (orientation() === 'vertical') {
      <span
        [attr.role]="decorative() ? null : 'separator'"
        [attr.aria-orientation]="decorative() ? null : 'vertical'"
        [attr.aria-hidden]="decorative() ? 'true' : null"
        [class]="dividerClass()"
        data-orientation="vertical"
        [attr.data-variant]="variant()"
        [attr.data-tone]="tone()"
        [attr.data-spacing]="spacing()"
        [attr.data-inset]="inset() ? 'true' : null"
      ></span>
    } @else {
      <hr
        [attr.role]="decorative() ? null : 'separator'"
        [attr.aria-hidden]="decorative() ? 'true' : null"
        [class]="dividerClass()"
        data-orientation="horizontal"
        [attr.data-variant]="variant()"
        [attr.data-tone]="tone()"
        [attr.data-spacing]="spacing()"
        [attr.data-inset]="inset() ? 'true' : null"
      />
    }
  `,
})
export class BwDividerComponent {
  readonly orientation = input<DividerOrientation>('horizontal');
  readonly variant = input<DividerVariant>('solid');
  readonly tone = input<DividerTone>('subtle');
  readonly spacing = input<DividerSpacing>('none');
  readonly align = input<DividerAlign>('center');
  readonly inset = input(false);
  readonly decorative = input(false);
  readonly label = input<string | undefined>(undefined);
  readonly hasContent = input(false);
  readonly className = input('');

  protected readonly hasLabel = computed(
    () => this.orientation() === 'horizontal' && (Boolean(this.label()) || this.hasContent()),
  );
  protected readonly dividerClass = computed(() => getDividerClasses(this.className()));
}
