import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import {
  copyTextToClipboard,
  type CopyButtonSize,
  type CopyButtonVariant,
  getCopyButtonClasses,
} from '@biwork/core';
import { BwIconComponent } from '@biwork/angular/icon';

@Component({
  selector: 'bw-copy-button',
  standalone: true,
  imports: [BwIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [class]="classes()"
      [disabled]="disabled()"
      [attr.aria-label]="ariaLabel() || (copied() ? copiedLabel() : label() || 'Copy to clipboard')"
      (click)="handleClick()"
    >
      <bw-icon [name]="copied() ? 'check' : 'copy'" [size]="size() === 'xs' ? 14 : 16" />
      @if (visibleLabel()) {
        <span>{{ visibleLabel() }}</span>
      }
      <span class="bw-copy-button__sr" aria-live="polite">
        {{ copied() ? copiedLabel() : '' }}
      </span>
    </button>
  `,
})
export class BwCopyButtonComponent implements OnDestroy {
  readonly value = input.required<string>();
  readonly label = input<string | undefined>(undefined);
  readonly copiedLabel = input<string>('Copied');
  readonly timeout = input<number>(2000);
  readonly size = input<CopyButtonSize>('sm');
  readonly variant = input<CopyButtonVariant>('ghost');
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly copiedChange = output<string>();

  protected readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | null = null;

  protected readonly classes = computed(() =>
    getCopyButtonClasses({
      size: this.size(),
      variant: this.variant(),
      copied: this.copied(),
    }),
  );

  protected readonly visibleLabel = computed(() =>
    this.copied() ? this.copiedLabel() : this.label(),
  );

  async handleClick(): Promise<void> {
    if (this.disabled()) return;
    const ok = await copyTextToClipboard(this.value());
    if (ok) {
      this.copied.set(true);
      this.copiedChange.emit(this.value());
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => this.copied.set(false), this.timeout());
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
  }
}
