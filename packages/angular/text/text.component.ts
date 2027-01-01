import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { getTextClasses, resolveTextDirection, type TextDirection } from '@biwork/core';

@Component({
  selector: 'bw-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      #contentEl
      [class]="textClass()"
      [attr.dir]="resolvedDir()"
      [attr.data-block]="block() ? 'true' : null"
      [attr.data-truncate]="truncate() ? 'true' : null"
    >
      <ng-content />
    </span>
  `,
})
export class BwTextComponent {
  readonly dir = input<TextDirection>('auto');
  readonly text = input<string | undefined>(undefined);
  readonly block = input(false);
  readonly truncate = input(false);
  readonly className = input('');

  private readonly contentEl = viewChild<ElementRef<HTMLElement>>('contentEl');
  private readonly detectedText = signal<string | undefined>(undefined);

  protected readonly textClass = computed(() => getTextClasses(this.className()));
  protected readonly resolvedDir = computed(() =>
    resolveTextDirection(this.dir(), this.text() ?? this.detectedText()),
  );

  constructor() {
    afterRenderEffect(() => {
      if (this.dir() !== 'auto' || this.text() !== undefined) return;
      const el = this.contentEl()?.nativeElement;
      if (!el) return;
      const value = el.textContent?.trim();
      if (value !== this.detectedText()) {
        this.detectedText.set(value);
      }
    });
  }
}
