import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import {
  getAvatarClasses,
  getAvatarGroupClasses,
  getAvatarInitials,
  type AvatarColor,
  type AvatarShape,
  type AvatarSize,
  type AvatarStatus,
} from '@biwork/core';

@Component({
  selector: 'bw-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="avatarClass()"
      [attr.role]="showImage() ? null : 'img'"
      [attr.aria-label]="showImage() ? null : label() || null"
      [attr.data-size]="size()"
      [attr.data-shape]="shape()"
      [attr.data-color]="color()"
    >
      <span class="bw-avatar__media">
        @if (showImage()) {
          <img
            [src]="src()"
            [attr.alt]="label() ?? ''"
            class="bw-avatar__img"
            (error)="imgFailed.set(true)"
          />
        } @else {
          <span class="bw-avatar__fallback" aria-hidden="true">
            @if (fallback()) {
              {{ fallback() }}
            } @else if (initials()) {
              {{ initials() }}
            } @else {
              <ng-content>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 20a7 7 0 0 1 14 0" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </ng-content>
            }
          </span>
        }
      </span>

      @if (status()) {
        <span
          class="bw-avatar__status"
          [attr.data-status]="status()"
          [attr.aria-label]="status()"
        ></span>
      }
    </span>
  `,
})
export class BwAvatarComponent {
  readonly src = input<string | undefined>(undefined);
  readonly alt = input<string | undefined>(undefined);
  readonly name = input<string | undefined>(undefined);
  readonly fallback = input<string | undefined>(undefined);
  readonly size = input<AvatarSize>('md');
  readonly shape = input<AvatarShape>('circle');
  readonly color = input<AvatarColor>('primary');
  readonly status = input<AvatarStatus | undefined>(undefined);
  readonly className = input<string>('');

  protected readonly imgFailed = signal(false);

  protected readonly showImage = computed(() => Boolean(this.src()) && !this.imgFailed());
  protected readonly initials = computed(() => getAvatarInitials(this.name()));
  protected readonly label = computed(() => this.alt() ?? this.name());
  protected readonly avatarClass = computed(() => getAvatarClasses(this.className()));

  constructor() {
    effect(() => {
      // Reset failure flag whenever `src` changes
      this.src();
      this.imgFailed.set(false);
    });
  }
}

@Component({
  selector: 'bw-avatar-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwAvatarComponent],
  template: `
    <div role="group" [class]="groupClass()" [attr.data-size]="size()">
      <ng-content />
      @if (overflowCount() > 0) {
        <bw-avatar
          [size]="size()"
          [shape]="shape()"
          color="neutral"
          [fallback]="'+' + overflowCount()"
          [alt]="overflowCount() + ' more'"
        />
      }
    </div>
  `,
})
export class BwAvatarGroupComponent {
  readonly size = input<AvatarSize>('md');
  readonly shape = input<AvatarShape>('circle');
  readonly overflowCount = input<number>(0);
  readonly className = input<string>('');

  protected readonly groupClass = computed(() => getAvatarGroupClasses(this.className()));
}
