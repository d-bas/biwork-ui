import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  applyMarkdownAction,
  getRichTextEditorClasses,
  markdownToHtml,
  sanitizeSimpleHtml,
  type RichTextFormat,
  type RichTextMode,
} from '@biwork/core';

@Component({
  selector: 'bw-rich-text-editor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwRichTextEditorComponent),
      multi: true,
    },
  ],
  template: `
    <div style="display: flex; flex-direction: column; gap: 0.375rem; width: 100%;">
      @if (label()) {
        <span class="bw-input-field__label">{{ label() }}</span>
      }

      <div
        [class]="rootClass()"
        [attr.data-read-only]="readOnly() ? 'true' : null"
        [attr.data-bordered]="bordered() ? 'true' : 'false'"
        [attr.data-invalid]="invalid() || error() ? 'true' : null"
        [attr.data-disabled]="isDisabled() ? 'true' : null"
      >
        @if (!readOnly()) {
          <div class="bw-rte__toolbar" role="toolbar" aria-label="Formatting">
            <span class="bw-rte__tool-group">
              <button type="button" class="bw-rte__tool" title="Bold" (mousedown)="$event.preventDefault()" (click)="action('bold')"><strong>B</strong></button>
              @if (format() === 'html') {
                <button type="button" class="bw-rte__tool" title="Underline" (mousedown)="$event.preventDefault()" (click)="execHtml('underline')"><u>U</u></button>
              }
              <button type="button" class="bw-rte__tool" title="Italic" (mousedown)="$event.preventDefault()" (click)="action('italic')"><em>i</em></button>
              <button type="button" class="bw-rte__tool" title="Strikethrough" (mousedown)="$event.preventDefault()" (click)="action('strike')"><s>S</s></button>
              <button type="button" class="bw-rte__tool" title="Code" (mousedown)="$event.preventDefault()" (click)="action('code')">&lt;&gt;</button>
            </span>

            <span class="bw-rte__tool-sep" aria-hidden="true"></span>

            <span class="bw-rte__tool-group">
              <button type="button" class="bw-rte__tool" title="Heading 1" (mousedown)="$event.preventDefault()" (click)="action('h1')">H1</button>
              <button type="button" class="bw-rte__tool" title="Heading 2" (mousedown)="$event.preventDefault()" (click)="action('h2')">H2</button>
              <button type="button" class="bw-rte__tool" title="Quote" (mousedown)="$event.preventDefault()" (click)="action('quote')">&ldquo;</button>
            </span>

            <span class="bw-rte__tool-sep" aria-hidden="true"></span>

            <span class="bw-rte__tool-group">
              <button type="button" class="bw-rte__tool" title="Bullet list" (mousedown)="$event.preventDefault()" (click)="action('ul')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 6h11M9 12h11M9 18h11M5 6h.01M5 12h.01M5 18h.01" stroke-linecap="round" />
                </svg>
              </button>
              <button type="button" class="bw-rte__tool" title="Numbered list" (mousedown)="$event.preventDefault()" (click)="action('ol')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 6h9M11 12h9M11 18h9M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <button type="button" class="bw-rte__tool" title="Insert link" (mousedown)="$event.preventDefault()" (click)="handleLink()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 14a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 0 0-5-5l-.5.5" stroke-linecap="round" />
                  <path d="M14 10a3.5 3.5 0 0 0-5 0l-4 4a3.5 3.5 0 0 0 5 5l.5-.5" stroke-linecap="round" />
                </svg>
              </button>
            </span>

            @if (format() === 'html') {
              <span class="bw-rte__tool-sep" aria-hidden="true"></span>
              <span class="bw-rte__tool-group">
                <button type="button" class="bw-rte__tool" title="Align left" (mousedown)="$event.preventDefault()" (click)="execHtml('justifyLeft')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h10M4 18h14" stroke-linecap="round" /></svg>
                </button>
                <button type="button" class="bw-rte__tool" title="Align center" (mousedown)="$event.preventDefault()" (click)="execHtml('justifyCenter')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M7 12h10M5 18h14" stroke-linecap="round" /></svg>
                </button>
                <button type="button" class="bw-rte__tool" title="Align right" (mousedown)="$event.preventDefault()" (click)="execHtml('justifyRight')">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M10 12h10M6 18h14" stroke-linecap="round" /></svg>
                </button>
              </span>
            }

            <span class="bw-rte__toolbar-end">
              <button type="button" class="bw-rte__mode-btn" [attr.data-active]="currentMode() === 'edit' ? 'true' : null" (click)="mode.set('edit')">Edit</button>
              <button type="button" class="bw-rte__mode-btn" [attr.data-active]="currentMode() === 'split' ? 'true' : null" (click)="mode.set('split')">Split</button>
              <button type="button" class="bw-rte__mode-btn" [attr.data-active]="currentMode() === 'preview' ? 'true' : null" (click)="mode.set('preview')">Preview</button>
            </span>
          </div>
        }

        <div class="bw-rte__panes" [attr.data-split]="currentMode() === 'split' ? 'true' : null">
          @if (currentMode() !== 'preview') {
            @if (format() === 'html') {
              <div
                #editorEl
                [attr.contenteditable]="!isDisabled() && !readOnly() ? 'true' : 'false'"
                [attr.data-placeholder]="placeholder()"
                class="bw-rte__surface bw-rte__prose"
                (input)="onHtmlInput($event)"
                (blur)="onTouched()"
              ></div>
            } @else {
              <textarea
                #textareaEl
                [value]="value()"
                [disabled]="isDisabled()"
                [readOnly]="readOnly()"
                [attr.placeholder]="placeholder()"
                class="bw-rte__textarea"
                (input)="onMarkdownInput($event)"
                (blur)="onTouched()"
              ></textarea>
            }
          }

          @if (currentMode() === 'preview' || currentMode() === 'split') {
            <div class="bw-rte__preview bw-rte__prose" [innerHTML]="previewHtml()"></div>
          }
        </div>

        @if (!readOnly() && showFooter()) {
          <div class="bw-rte__footer">
            <span>{{ format() === 'markdown' ? 'Markdown' : 'Simple HTML' }}</span>
            <span>{{ value().length }} chars</span>
          </div>
        }
      </div>

      @if (error()) {
        <p class="bw-input-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="bw-input-field__helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class BwRichTextEditorComponent implements ControlValueAccessor {
  private readonly editorEl = viewChild<ElementRef<HTMLElement>>('editorEl');
  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>('textareaEl');

  readonly format = input<RichTextFormat>('html');
  readonly mode = model<RichTextMode>('edit');
  readonly value = model('');
  readonly readOnly = input(false);
  readonly bordered = input(true);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly placeholder = input('Write something...');
  readonly label = input<string | undefined>(undefined);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly showFooter = input(true);
  readonly className = input('');

  private readonly cvaDisabled = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getRichTextEditorClasses(this.className()));
  protected readonly currentMode = computed<RichTextMode>(() =>
    this.readOnly() ? 'preview' : this.mode(),
  );
  protected readonly previewHtml = computed(() => {
    const raw = this.format() === 'markdown' ? markdownToHtml(this.value()) : this.value();
    const safe = sanitizeSimpleHtml(raw);
    return safe || `<p style="color:var(--bw-color-foreground-muted)">${this.placeholder()}</p>`;
  });

  private onChange: (val: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  constructor() {
    effect(() => {
      const el = this.editorEl()?.nativeElement;
      const val = this.value();
      if (!el || this.format() !== 'html' || this.readOnly() || this.currentMode() === 'preview') {
        return;
      }
      if (el.innerHTML !== val) {
        el.innerHTML = sanitizeSimpleHtml(val);
      }
    });
  }

  writeValue(val: string | null): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onHtmlInput(event: Event): void {
    const el = event.target as HTMLElement;
    const next = sanitizeSimpleHtml(el.innerHTML);
    this.value.set(next);
    this.onChange(next);
  }

  protected onMarkdownInput(event: Event): void {
    const next = (event.target as HTMLTextAreaElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected execHtml(cmd: string, arg?: string): void {
    if (this.isDisabled() || this.readOnly()) return;
    const el = this.editorEl()?.nativeElement;
    el?.focus();
    try {
      document.execCommand(cmd, false, arg);
      if (el) {
        const next = sanitizeSimpleHtml(el.innerHTML);
        this.value.set(next);
        this.onChange(next);
      }
    } catch {
      // ignore unsupported execCommand
    }
  }

  protected action(
    kind: 'bold' | 'italic' | 'strike' | 'code' | 'h1' | 'h2' | 'ul' | 'ol' | 'quote',
  ): void {
    if (this.format() === 'html') {
      const map: Record<typeof kind, [string, string?]> = {
        bold: ['bold'],
        italic: ['italic'],
        strike: ['strikeThrough'],
        code: ['formatBlock', 'PRE'],
        h1: ['formatBlock', 'H1'],
        h2: ['formatBlock', 'H2'],
        ul: ['insertUnorderedList'],
        ol: ['insertOrderedList'],
        quote: ['formatBlock', 'BLOCKQUOTE'],
      };
      this.execHtml(map[kind][0], map[kind][1]);
      return;
    }

    const ta = this.textareaEl()?.nativeElement;
    if (!ta || this.isDisabled() || this.readOnly()) return;
    const res = applyMarkdownAction(this.value(), ta.selectionStart, ta.selectionEnd, kind);
    this.value.set(res.text);
    this.onChange(res.text);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(res.selectionStart, res.selectionEnd);
    });
  }

  protected handleLink(): void {
    if (this.format() === 'markdown') {
      const ta = this.textareaEl()?.nativeElement;
      if (!ta || this.isDisabled() || this.readOnly()) return;
      const res = applyMarkdownAction(this.value(), ta.selectionStart, ta.selectionEnd, 'link');
      this.value.set(res.text);
      this.onChange(res.text);
      requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(res.selectionStart, res.selectionEnd);
      });
      return;
    }
    const url = typeof window !== 'undefined' ? window.prompt('Enter URL:', 'https://') : null;
    if (url) this.execHtml('createLink', url);
  }
}
