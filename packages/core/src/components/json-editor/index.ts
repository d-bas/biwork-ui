import { cn } from '../../utils/index.js';

export type JsonEditorMode = 'code' | 'tree';
export type JsonTokenType =
  | 'key'
  | 'string'
  | 'number'
  | 'boolean'
  | 'null'
  | 'punct'
  | 'whitespace';

export interface JsonToken {
  type: JsonTokenType;
  value: string;
}

export type JsonParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: string; line?: number };

export function getJsonEditorClasses(extraClass?: string): string {
  return cn('bw-json', extraClass);
}

/**
 * Safely parses JSON and tries to extract a 1-based error line number.
 */
export function parseJsonSafe(raw: string): JsonParseResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty JSON input', line: 1 };
  }
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON';
    const posMatch = message.match(/position\s+(\d+)/i);
    let line: number | undefined;
    if (posMatch) {
      const pos = Number(posMatch[1]);
      line = raw.slice(0, pos).split('\n').length;
    } else {
      const lineMatch = message.match(/line\s+(\d+)/i);
      if (lineMatch) line = Number(lineMatch[1]);
    }
    return { ok: false, error: message, line };
  }
}

export function formatJson(raw: string, indent = 2): string | null {
  const parsed = parseJsonSafe(raw);
  return parsed.ok ? JSON.stringify(parsed.value, null, indent) : null;
}

export function minifyJson(raw: string): string | null {
  const parsed = parseJsonSafe(raw);
  return parsed.ok ? JSON.stringify(parsed.value) : null;
}

/**
 * Lightweight tokenizer for syntax-highlighting valid or partial JSON without `innerHTML`.
 */
export function tokenizeJson(raw: string): JsonToken[] {
  const tokens: JsonToken[] = [];
  const regex =
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}\[\]:,]|\s+|./g;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const full = match[0];
    if (match[1] !== undefined) {
      tokens.push({
        type: match[2] !== undefined ? 'key' : 'string',
        value: match[1],
      });
      if (match[2] !== undefined) {
        const ws = match[2].slice(0, -1);
        if (ws) tokens.push({ type: 'whitespace', value: ws });
        tokens.push({ type: 'punct', value: ':' });
      }
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'boolean', value: full });
    } else if (full === 'null') {
      tokens.push({ type: 'null', value: full });
    } else if (/^-?\d/.test(full)) {
      tokens.push({ type: 'number', value: full });
    } else if (/^[{}\[\]:,]$/.test(full)) {
      tokens.push({ type: 'punct', value: full });
    } else {
      tokens.push({ type: 'whitespace', value: full });
    }
  }
  return tokens;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
