import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  applyMarkdownAction,
  getRichTextEditorClasses,
  markdownToHtml,
  sanitizeSimpleHtml,
  type RichTextFormat,
  type RichTextMode,
} from '@biwork/core';

export interface RichTextEditorProps {
  /** Content format: `"html"` (simple HTML) or `"markdown"` (`md`). */
  format?: RichTextFormat;
  /** Initial view mode: `"edit"`, `"split"`, or `"preview"` (default `"edit"`). */
  defaultMode?: RichTextMode;
  mode?: RichTextMode;
  onModeChange?: (mode: RichTextMode) => void;
  /** Controlled raw content string (HTML or Markdown). */
  value?: string;
  /** Uncontrolled initial content string. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Read-only viewer mode — hides toolbar and renders sanitized HTML/Markdown. */
  readOnly?: boolean;
  /** Controls border when `readOnly` viewer mode is active (default `true`). */
  bordered?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  showFooter?: boolean;
  minHeight?: number | string;
  className?: string;
}

export function RichTextEditor({
  format = 'html',
  defaultMode = 'edit',
  mode: modeProp,
  onModeChange,
  value,
  defaultValue = '',
  onValueChange,
  readOnly = false,
  bordered = true,
  disabled = false,
  invalid = false,
  placeholder = 'Write something...',
  label,
  helperText,
  error,
  showFooter = true,
  minHeight,
  className,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalMode, setInternalMode] = useState<RichTextMode>(defaultMode);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const currentMode: RichTextMode = readOnly ? 'preview' : (modeProp ?? internalMode);
  const hasError = invalid || (error != null && error !== false);

  const setMode = (next: RichTextMode) => {
    if (modeProp === undefined) setInternalMode(next);
    onModeChange?.(next);
  };

  const emitValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  // Keep contentEditable synced when switching formats/modes or receiving external updates.
  useEffect(() => {
    const el = editorRef.current;
    if (!el || format !== 'html' || readOnly || currentMode === 'preview') return;
    if (el.innerHTML !== currentValue) {
      el.innerHTML = sanitizeSimpleHtml(currentValue);
    }
  }, [currentValue, format, readOnly, currentMode]);

  const previewHtml = useMemo(() => {
    const raw = format === 'markdown' ? markdownToHtml(currentValue) : currentValue;
    return sanitizeSimpleHtml(raw);
  }, [currentValue, format]);

  const execHtml = (cmd: string, arg?: string) => {
    if (disabled || readOnly) return;
    editorRef.current?.focus();
    try {
      document.execCommand(cmd, false, arg);
      if (editorRef.current) {
        emitValue(sanitizeSimpleHtml(editorRef.current.innerHTML));
      }
    } catch {
      // ignore unsupported execCommand in headless environments
    }
  };

  const execMarkdown = (
    action:
      | 'bold'
      | 'italic'
      | 'strike'
      | 'code'
      | 'h1'
      | 'h2'
      | 'ul'
      | 'ol'
      | 'quote'
      | 'link',
  ) => {
    const ta = textareaRef.current;
    if (!ta || disabled || readOnly) return;
    const result = applyMarkdownAction(
      currentValue,
      ta.selectionStart,
      ta.selectionEnd,
      action,
    );
    emitValue(result.text);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  };

  const handleLink = () => {
    if (format === 'markdown') {
      execMarkdown('link');
      return;
    }
    const url = typeof window !== 'undefined' ? window.prompt('Enter URL:', 'https://') : null;
    if (url) execHtml('createLink', url);
  };

  const minHeightCss =
    minHeight !== undefined
      ? typeof minHeight === 'number'
        ? `${minHeight}px`
        : minHeight
      : undefined;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', width: '100%' }}>
      {label != null && label !== false && (
        <span className="bw-input-field__label">{label}</span>
      )}

      <div
        className={getRichTextEditorClasses(className)}
        data-read-only={readOnly ? 'true' : undefined}
        data-bordered={bordered ? 'true' : 'false'}
        data-invalid={hasError ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
      >
        {!readOnly && (
          <div className="bw-rte__toolbar" role="toolbar" aria-label="Formatting">
            <span className="bw-rte__tool-group">
              <button
                type="button"
                className="bw-rte__tool"
                title="Bold"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (format === 'html' ? execHtml('bold') : execMarkdown('bold'))}
              >
                <strong>B</strong>
              </button>
              {format === 'html' && (
                <button
                  type="button"
                  className="bw-rte__tool"
                  title="Underline"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execHtml('underline')}
                >
                  <u>U</u>
                </button>
              )}
              <button
                type="button"
                className="bw-rte__tool"
                title="Italic"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (format === 'html' ? execHtml('italic') : execMarkdown('italic'))}
              >
                <em>i</em>
              </button>
              <button
                type="button"
                className="bw-rte__tool"
                title="Strikethrough"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html' ? execHtml('strikeThrough') : execMarkdown('strike')
                }
              >
                <s>S</s>
              </button>
              <button
                type="button"
                className="bw-rte__tool"
                title="Code"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html'
                    ? execHtml('formatBlock', 'PRE')
                    : execMarkdown('code')
                }
              >
                &lt;&gt;
              </button>
            </span>

            <span className="bw-rte__tool-sep" aria-hidden="true" />

            <span className="bw-rte__tool-group">
              <button
                type="button"
                className="bw-rte__tool"
                title="Heading 1"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html' ? execHtml('formatBlock', 'H1') : execMarkdown('h1')
                }
              >
                H1
              </button>
              <button
                type="button"
                className="bw-rte__tool"
                title="Heading 2"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html' ? execHtml('formatBlock', 'H2') : execMarkdown('h2')
                }
              >
                H2
              </button>
              <button
                type="button"
                className="bw-rte__tool"
                title="Quote"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html'
                    ? execHtml('formatBlock', 'BLOCKQUOTE')
                    : execMarkdown('quote')
                }
              >
                &ldquo;
              </button>
            </span>

            <span className="bw-rte__tool-sep" aria-hidden="true" />

            <span className="bw-rte__tool-group">
              <button
                type="button"
                className="bw-rte__tool"
                title="Bullet list"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html' ? execHtml('insertUnorderedList') : execMarkdown('ul')
                }
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 6h11M9 12h11M9 18h11M5 6h.01M5 12h.01M5 18h.01" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                className="bw-rte__tool"
                title="Numbered list"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  format === 'html' ? execHtml('insertOrderedList') : execMarkdown('ol')
                }
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 6h9M11 12h9M11 18h9M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className="bw-rte__tool"
                title="Insert link"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleLink}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10 14a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 0 0-5-5l-.5.5" strokeLinecap="round" />
                  <path d="M14 10a3.5 3.5 0 0 0-5 0l-4 4a3.5 3.5 0 0 0 5 5l.5-.5" strokeLinecap="round" />
                </svg>
              </button>
            </span>

            {format === 'html' && (
              <>
                <span className="bw-rte__tool-sep" aria-hidden="true" />
                <span className="bw-rte__tool-group">
                  <button
                    type="button"
                    className="bw-rte__tool"
                    title="Align left"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execHtml('justifyLeft')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 6h16M4 12h10M4 18h14" strokeLinecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="bw-rte__tool"
                    title="Align center"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execHtml('justifyCenter')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 6h16M7 12h10M5 18h14" strokeLinecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="bw-rte__tool"
                    title="Align right"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execHtml('justifyRight')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 6h16M10 12h10M6 18h14" strokeLinecap="round" />
                    </svg>
                  </button>
                </span>
              </>
            )}

            <span className="bw-rte__toolbar-end">
              {(['edit', 'split', 'preview'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className="bw-rte__mode-btn"
                  data-active={currentMode === m ? 'true' : undefined}
                  onClick={() => setMode(m)}
                >
                  {m === 'edit' ? 'Edit' : m === 'split' ? 'Split' : 'Preview'}
                </button>
              ))}
            </span>
          </div>
        )}

        <div className="bw-rte__panes" data-split={currentMode === 'split' ? 'true' : undefined}>
          {currentMode !== 'preview' &&
            (format === 'html' ? (
              <div
                ref={editorRef}
                contentEditable={!disabled && !readOnly}
                suppressContentEditableWarning
                data-placeholder={placeholder}
                className="bw-rte__surface bw-rte__prose"
                style={minHeightCss ? { minHeight: minHeightCss } : undefined}
                onInput={(e) => emitValue(sanitizeSimpleHtml(e.currentTarget.innerHTML))}
              />
            ) : (
              <textarea
                ref={textareaRef}
                value={currentValue}
                disabled={disabled}
                readOnly={readOnly}
                placeholder={placeholder}
                className="bw-rte__textarea"
                style={minHeightCss ? { minHeight: minHeightCss } : undefined}
                onChange={(e) => emitValue(e.target.value)}
              />
            ))}

          {(currentMode === 'preview' || currentMode === 'split') && (
            <div
              className="bw-rte__preview bw-rte__prose"
              style={minHeightCss && !readOnly ? { minHeight: minHeightCss } : undefined}
              dangerouslySetInnerHTML={{
                __html: previewHtml || `<p style="color:var(--bw-color-foreground-muted)">${placeholder}</p>`,
              }}
            />
          )}
        </div>

        {!readOnly && showFooter && (
          <div className="bw-rte__footer">
            <span>{format === 'markdown' ? 'Markdown' : 'Simple HTML'}</span>
            <span>{currentValue.length} chars</span>
          </div>
        )}
      </div>

      {error != null && error !== false ? (
        <p className="bw-input-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && <p className="bw-input-field__helper">{helperText}</p>
      )}
    </div>
  );
}
