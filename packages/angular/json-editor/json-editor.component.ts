import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  formatJson,
  getJsonEditorClasses,
  isPlainObject,
  minifyJson,
  parseJsonSafe,
  tokenizeJson,
  type JsonEditorMode,
} from '@biwork/core';

@Component({
  selector: 'bw-json-tree-node',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-json__node">
      @if (isBranch()) {
        <div
          class="bw-json__node-row"
          data-collapsible="true"
          role="button"
          tabindex="0"
          [attr.aria-expanded]="open() ? 'true' : 'false'"
          (click)="toggle()"
          (keydown.enter)="toggle()"
          (keydown.space)="$event.preventDefault(); toggle()"
        >
          <span
            class="bw-json__node-toggle"
            [attr.data-open]="open() ? 'true' : 'false'"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="m9 6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          @if (name() !== undefined) {
            <span class="bw-json__tok-key">"{{ name() }}"</span>
            <span class="bw-json__tok-punct">: </span>
          }
          <span class="bw-json__tok-punct">{{ openBrace() }}</span>
          @if (!open()) {
            <span class="bw-json__node-summary"> {{ summary() }} </span>
            <span class="bw-json__tok-punct">{{ closeBrace() }}</span>
          }
        </div>

        @if (open()) {
          <div class="bw-json__node-children">
            @for (entry of entries(); track entry.key) {
              <bw-json-tree-node
                [name]="isArr() ? undefined : entry.key"
                [value]="entry.value"
                [depth]="depth() + 1"
                [defaultExpandDepth]="defaultExpandDepth()"
              />
            }
          </div>
          <div class="bw-json__node-row">
            <span class="bw-json__tok-punct">{{ closeBrace() }}</span>
          </div>
        }
      } @else {
        <div class="bw-json__node-row">
          @if (name() !== undefined) {
            <span class="bw-json__tok-key">"{{ name() }}"</span>
            <span class="bw-json__tok-punct">: </span>
          }
          @switch (primitiveType()) {
            @case ('string') {
              <span class="bw-json__tok-string">"{{ value() }}"</span>
            }
            @case ('number') {
              <span class="bw-json__tok-number">{{ value() }}</span>
            }
            @case ('boolean') {
              <span class="bw-json__tok-boolean">{{ value() }}</span>
            }
            @default {
              <span class="bw-json__tok-null">null</span>
            }
          }
        </div>
      }
    </div>
  `,
})
export class BwJsonTreeNodeComponent {
  readonly name = input<string | undefined>(undefined);
  readonly value = input<unknown>(null);
  readonly depth = input(0);
  readonly defaultExpandDepth = input(2);

  private readonly userOpen = signal<boolean | null>(null);
  protected readonly open = computed(() => this.userOpen() ?? this.depth() < this.defaultExpandDepth());

  protected readonly isArr = computed(() => Array.isArray(this.value()));
  protected readonly isObj = computed(() => isPlainObject(this.value()));
  protected readonly isBranch = computed(() => this.isArr() || this.isObj());
  protected readonly openBrace = computed(() => (this.isArr() ? '[' : '{'));
  protected readonly closeBrace = computed(() => (this.isArr() ? ']' : '}'));

  protected readonly entries = computed(() => {
    const v = this.value();
    if (Array.isArray(v)) return v.map((item, idx) => ({ key: String(idx), value: item }));
    if (isPlainObject(v)) return Object.entries(v).map(([key, item]) => ({ key, value: item }));
    return [];
  });

  protected readonly summary = computed(() => {
    const len = this.entries().length;
    return this.isArr()
      ? `${len} item${len === 1 ? '' : 's'}`
      : `${len} key${len === 1 ? '' : 's'}`;
  });

  protected readonly primitiveType = computed(() => {
    const v = this.value();
    if (typeof v === 'string') return 'string';
    if (typeof v === 'number') return 'number';
    if (typeof v === 'boolean') return 'boolean';
    return 'null';
  });

  protected toggle(): void {
    this.userOpen.set(!this.open());
  }
}

@Component({
  selector: 'bw-json-editor',
  standalone: true,
  imports: [BwJsonTreeNodeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwJsonEditorComponent),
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
        [attr.data-invalid]="!parseResult().ok ? 'true' : null"
      >
        @if (showToolbar()) {
          <div class="bw-json__toolbar">
            <span class="bw-json__toolbar-group">
              <button
                type="button"
                class="bw-json__btn"
                [attr.data-active]="mode() === 'code' ? 'true' : null"
                (click)="mode.set('code')"
              >
                Code
              </button>
              <button
                type="button"
                class="bw-json__btn"
                [attr.data-active]="mode() === 'tree' ? 'true' : null"
                (click)="mode.set('tree')"
              >
                Tree
              </button>
              @if (!readOnly()) {
                <button
                  type="button"
                  class="bw-json__btn"
                  [disabled]="!parseResult().ok"
                  (click)="prettify()"
                >
                  Format
                </button>
                <button
                  type="button"
                  class="bw-json__btn"
                  [disabled]="!parseResult().ok"
                  (click)="minify()"
                >
                  Minify
                </button>
              }
              <button type="button" class="bw-json__btn" (click)="copy()">
                {{ copied() ? 'Copied!' : 'Copy' }}
              </button>
            </span>

            <span class="bw-json__status" [attr.data-valid]="parseResult().ok ? 'true' : 'false'">
              {{ statusLabel() }}
            </span>
          </div>
        }

        @if (mode() === 'code') {
          <div class="bw-json__editor-wrap">
            @if (showLineNumbers()) {
              <div class="bw-json__gutter" aria-hidden="true">
                @for (line of lines(); track $index; let idx = $index) {
                  <span
                    class="bw-json__gutter-line"
                    [attr.data-error]="errorLine() === idx + 1 ? 'true' : null"
                  >
                    {{ idx + 1 }}
                  </span>
                }
              </div>
            }

            @if (readOnly()) {
              <pre class="bw-json__code-view">@for (tok of tokens(); track $index) {@if (tok.type === 'whitespace') {{{ tok.value }}} @else {<span [class]="'bw-json__tok-' + tok.type">{{ tok.value }}</span>}}</pre>
            } @else {
              <textarea
                [value]="value()"
                spellcheck="false"
                [attr.rows]="textareaRows()"
                class="bw-json__textarea"
                [attr.aria-label]="label() || 'JSON editor'"
                [attr.aria-invalid]="!parseResult().ok ? 'true' : null"
                (input)="onInput($event)"
                (keydown)="onKeyDown($event)"
                (blur)="onTouched()"
              ></textarea>
            }
          </div>
        } @else if (parseResult().ok) {
          <div class="bw-json__tree">
            <bw-json-tree-node
              [value]="parsedValue()"
              [defaultExpandDepth]="defaultExpandDepth()"
            />
          </div>
        } @else {
          <div class="bw-json__error-bar" role="alert">
            Cannot render tree: {{ errorMessage() }}
          </div>
        }

        @if (mode() === 'code' && !parseResult().ok) {
          <div class="bw-json__error-bar" role="alert">{{ errorMessage() }}</div>
        }
      </div>

      @if (helperText()) {
        <p class="bw-input-field__helper">{{ helperText() }}</p>
      }
    </div>
  `,
})
export class BwJsonEditorComponent implements ControlValueAccessor {
  readonly value = model('{}');
  readonly mode = model<JsonEditorMode>('code');
  readonly readOnly = input(false);
  readonly defaultExpandDepth = input(2);
  readonly label = input<string | undefined>(undefined);
  readonly helperText = input<string | undefined>(undefined);
  readonly showLineNumbers = input(true);
  readonly showToolbar = input(true);
  readonly className = input('');

  protected readonly copied = signal(false);

  protected readonly rootClass = computed(() => getJsonEditorClasses(this.className()));
  protected readonly parseResult = computed(() => parseJsonSafe(this.value()));
  protected readonly lines = computed(() => this.value().split('\n'));
  protected readonly textareaRows = computed(() => Math.max(this.lines().length, 6));
  protected readonly tokens = computed(() =>
    this.readOnly() && this.mode() === 'code' ? tokenizeJson(this.value()) : [],
  );

  protected readonly parsedValue = computed(() => {
    const r = this.parseResult();
    return r.ok ? r.value : null;
  });

  protected readonly errorMessage = computed(() => {
    const r = this.parseResult();
    return r.ok ? '' : r.error;
  });

  protected readonly errorLine = computed(() => {
    const r = this.parseResult();
    return r.ok ? undefined : r.line;
  });

  protected readonly statusLabel = computed(() => {
    const r = this.parseResult();
    if (r.ok) return 'Valid JSON';
    return r.line ? `Invalid · Line ${r.line}` : 'Invalid JSON';
  });

  private onChange: (val: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  writeValue(val: string | null): void {
    this.value.set(val ?? '{}');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLTextAreaElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Tab') {
      event.preventDefault();
      const ta = event.target as HTMLTextAreaElement;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = this.value();
      const next = `${val.slice(0, start)}  ${val.slice(end)}`;
      this.value.set(next);
      this.onChange(next);
      requestAnimationFrame(() => ta.setSelectionRange(start + 2, start + 2));
    }
  }

  protected prettify(): void {
    const formatted = formatJson(this.value(), 2);
    if (formatted !== null) {
      this.value.set(formatted);
      this.onChange(formatted);
    }
  }

  protected minify(): void {
    const minified = minifyJson(this.value());
    if (minified !== null) {
      this.value.set(minified);
      this.onChange(minified);
    }
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.value());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {
      // clipboard unavailable
    }
  }
}
