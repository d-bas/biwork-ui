import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  formatJson,
  getJsonEditorClasses,
  isPlainObject,
  minifyJson,
  parseJsonSafe,
  tokenizeJson,
  type JsonEditorMode,
} from '@biwork/core';

interface JsonTreeNodeProps {
  name?: string;
  value: unknown;
  depth?: number;
  defaultExpandDepth?: number;
}

function JsonTreeNode({
  name,
  value,
  depth = 0,
  defaultExpandDepth = 2,
}: JsonTreeNodeProps) {
  const isObj = isPlainObject(value);
  const isArr = Array.isArray(value);
  const isBranch = isObj || isArr;
  const entries: Array<[string | number, unknown]> = isArr
    ? value.map((v, i) => [i, v])
    : isObj
      ? Object.entries(value)
      : [];

  const [open, setOpen] = useState(depth < defaultExpandDepth);

  if (!isBranch) {
    let valNode: ReactNode;
    if (typeof value === 'string') {
      valNode = <span className="bw-json__tok-string">&quot;{value}&quot;</span>;
    } else if (typeof value === 'number') {
      valNode = <span className="bw-json__tok-number">{value}</span>;
    } else if (typeof value === 'boolean') {
      valNode = <span className="bw-json__tok-boolean">{String(value)}</span>;
    } else {
      valNode = <span className="bw-json__tok-null">null</span>;
    }

    return (
      <div className="bw-json__node">
        <div className="bw-json__node-row">
          {name !== undefined && (
            <>
              <span className="bw-json__tok-key">&quot;{name}&quot;</span>
              <span className="bw-json__tok-punct">: </span>
            </>
          )}
          {valNode}
        </div>
      </div>
    );
  }

  const openBrace = isArr ? '[' : '{';
  const closeBrace = isArr ? ']' : '}';
  const summary = isArr
    ? `${entries.length} item${entries.length === 1 ? '' : 's'}`
    : `${entries.length} key${entries.length === 1 ? '' : 's'}`;

  return (
    <div className="bw-json__node">
      <div
        className="bw-json__node-row"
        data-collapsible="true"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((p) => !p);
          }
        }}
      >
        <span className="bw-json__node-toggle" data-open={open ? 'true' : 'false'} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {name !== undefined && (
          <>
            <span className="bw-json__tok-key">&quot;{name}&quot;</span>
            <span className="bw-json__tok-punct">: </span>
          </>
        )}
        <span className="bw-json__tok-punct">{openBrace}</span>
        {!open && (
          <>
            <span className="bw-json__node-summary"> {summary} </span>
            <span className="bw-json__tok-punct">{closeBrace}</span>
          </>
        )}
      </div>

      {open && (
        <>
          <div className="bw-json__node-children">
            {entries.map(([k, v]) => (
              <JsonTreeNode
                key={String(k)}
                name={isArr ? undefined : String(k)}
                value={v}
                depth={depth + 1}
                defaultExpandDepth={defaultExpandDepth}
              />
            ))}
          </div>
          <div className="bw-json__node-row">
            <span className="bw-json__tok-punct">{closeBrace}</span>
          </div>
        </>
      )}
    </div>
  );
}

export interface JsonEditorProps {
  /** Controlled raw JSON string. */
  value?: string;
  /** Uncontrolled initial JSON string. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Controlled view mode (`"code"` or `"tree"`). */
  mode?: JsonEditorMode;
  defaultMode?: JsonEditorMode;
  onModeChange?: (mode: JsonEditorMode) => void;
  /** Viewer mode — disables editing and renders syntax-highlighted code or collapsible tree. */
  readOnly?: boolean;
  /** Default depth expanded when viewing tree mode (default `2`). */
  defaultExpandDepth?: number;
  label?: ReactNode;
  helperText?: ReactNode;
  showLineNumbers?: boolean;
  showToolbar?: boolean;
  className?: string;
}

export function JsonEditor({
  value,
  defaultValue = '{}',
  onValueChange,
  mode: modeProp,
  defaultMode = 'code',
  onModeChange,
  readOnly = false,
  defaultExpandDepth = 2,
  label,
  helperText,
  showLineNumbers = true,
  showToolbar = true,
  className,
}: JsonEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalMode, setInternalMode] = useState<JsonEditorMode>(defaultMode);
  const [copied, setCopied] = useState(false);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const currentMode = modeProp ?? internalMode;

  const parseResult = useMemo(() => parseJsonSafe(currentValue), [currentValue]);
  const lines = useMemo(() => currentValue.split('\n'), [currentValue]);
  const tokens = useMemo(
    () => (readOnly && currentMode === 'code' ? tokenizeJson(currentValue) : []),
    [readOnly, currentMode, currentValue],
  );

  const setMode = (next: JsonEditorMode) => {
    if (modeProp === undefined) setInternalMode(next);
    onModeChange?.(next);
  };

  const emitValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  const handleFormat = () => {
    const formatted = formatJson(currentValue, 2);
    if (formatted !== null) emitValue(formatted);
  };

  const handleMinify = () => {
    const minified = minifyJson(currentValue);
    if (minified !== null) emitValue(minified);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const ta = event.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = `${currentValue.slice(0, start)}  ${currentValue.slice(end)}`;
      emitValue(next);
      requestAnimationFrame(() => {
        ta.setSelectionRange(start + 2, start + 2);
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', width: '100%' }}>
      {label != null && label !== false && (
        <span className="bw-input-field__label">{label}</span>
      )}

      <div
        className={getJsonEditorClasses(className)}
        data-read-only={readOnly ? 'true' : undefined}
        data-invalid={!parseResult.ok ? 'true' : undefined}
      >
        {showToolbar && (
          <div className="bw-json__toolbar">
            <span className="bw-json__toolbar-group">
              <button
                type="button"
                className="bw-json__btn"
                data-active={currentMode === 'code' ? 'true' : undefined}
                onClick={() => setMode('code')}
              >
                Code
              </button>
              <button
                type="button"
                className="bw-json__btn"
                data-active={currentMode === 'tree' ? 'true' : undefined}
                onClick={() => setMode('tree')}
              >
                Tree
              </button>
              {!readOnly && (
                <>
                  <button
                    type="button"
                    className="bw-json__btn"
                    disabled={!parseResult.ok}
                    onClick={handleFormat}
                  >
                    Format
                  </button>
                  <button
                    type="button"
                    className="bw-json__btn"
                    disabled={!parseResult.ok}
                    onClick={handleMinify}
                  >
                    Minify
                  </button>
                </>
              )}
              <button type="button" className="bw-json__btn" onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </span>

            <span className="bw-json__status" data-valid={parseResult.ok ? 'true' : 'false'}>
              {parseResult.ok
                ? 'Valid JSON'
                : parseResult.line
                  ? `Invalid · Line ${parseResult.line}`
                  : 'Invalid JSON'}
            </span>
          </div>
        )}

        {currentMode === 'code' ? (
          <div className="bw-json__editor-wrap">
            {showLineNumbers && (
              <div className="bw-json__gutter" aria-hidden="true">
                {lines.map((_, idx) => (
                  <span
                    key={idx}
                    className="bw-json__gutter-line"
                    data-error={!parseResult.ok && parseResult.line === idx + 1 ? 'true' : undefined}
                  >
                    {idx + 1}
                  </span>
                ))}
              </div>
            )}

            {readOnly ? (
              <pre className="bw-json__code-view">
                {tokens.map((tok, idx) =>
                  tok.type === 'whitespace' ? (
                    tok.value
                  ) : (
                    <span key={idx} className={`bw-json__tok-${tok.type}`}>
                      {tok.value}
                    </span>
                  ),
                )}
              </pre>
            ) : (
              <textarea
                ref={textareaRef}
                value={currentValue}
                spellCheck={false}
                rows={Math.max(lines.length, 6)}
                className="bw-json__textarea"
                aria-label={typeof label === 'string' ? label : 'JSON editor'}
                aria-invalid={!parseResult.ok || undefined}
                onChange={(e) => emitValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            )}
          </div>
        ) : parseResult.ok ? (
          <div className="bw-json__tree">
            <JsonTreeNode value={parseResult.value} defaultExpandDepth={defaultExpandDepth} />
          </div>
        ) : (
          <div className="bw-json__error-bar" role="alert">
            Cannot render tree: {parseResult.error}
          </div>
        )}

        {currentMode === 'code' && !parseResult.ok && (
          <div className="bw-json__error-bar" role="alert">
            {parseResult.error}
          </div>
        )}
      </div>

      {helperText != null && helperText !== false && (
        <p className="bw-input-field__helper">{helperText}</p>
      )}
    </div>
  );
}
