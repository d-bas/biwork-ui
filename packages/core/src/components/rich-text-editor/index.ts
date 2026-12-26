import { cn } from '../../utils/index.js';

export type RichTextFormat = 'html' | 'markdown';
export type RichTextMode = 'edit' | 'split' | 'preview';

export function getRichTextEditorClasses(extraClass?: string): string {
  return cn('bw-rte', extraClass);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

function formatInlineMarkdown(text: string): string {
  let out = escapeHtml(text);
  // Inline code first
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Links
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) =>
    isSafeUrl(url) ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>` : label,
  );
  // Bold, italic, strikethrough
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/_([^_]+)_/g, '<em>$1</em>');
  return out;
}

/**
 * Converts simple Markdown into clean, safe HTML for preview & viewer modes.
 */
export function markdownToHtml(markdown: string): string {
  if (!markdown) return '';
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let inCode = false;
  let codeLines: string[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let paraLines: string[] = [];

  const flushParagraph = () => {
    if (paraLines.length > 0) {
      html.push(`<p>${paraLines.map(formatInlineMarkdown).join('<br />')}</p>`);
      paraLines = [];
    }
  };

  const closeList = () => {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      flushParagraph();
      closeList();
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushParagraph();
      closeList();
      html.push('<hr />');
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1]!.length;
      html.push(`<h${level}>${formatInlineMarkdown(heading[2]!)}</h${level}>`);
      continue;
    }

    const quote = trimmed.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      closeList();
      html.push(`<blockquote>${formatInlineMarkdown(quote[1]!)}</blockquote>`);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      flushParagraph();
      if (listType !== 'ul') {
        closeList();
        html.push('<ul>');
        listType = 'ul';
      }
      html.push(`<li>${formatInlineMarkdown(ulMatch[1]!)}</li>`);
      continue;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      flushParagraph();
      if (listType !== 'ol') {
        closeList();
        html.push('<ol>');
        listType = 'ol';
      }
      html.push(`<li>${formatInlineMarkdown(olMatch[1]!)}</li>`);
      continue;
    }

    closeList();
    paraLines.push(line);
  }

  flushParagraph();
  closeList();
  if (inCode && codeLines.length > 0) {
    html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }

  return html.join('\n');
}

const ALLOWED_TAGS = new Set([
  'p', 'br', 'h1', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
  'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'a', 'hr', 'div', 'span',
]);

/**
 * Strips scripts, unsafe tags, event handler attributes, and unsafe URLs
 * from simple HTML content before rendering in viewer/preview modes.
 */
export function sanitizeSimpleHtml(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '')
      .replace(/\son\w+='[^']*'/gi, '')
      .replace(/javascript:/gi, '');
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        const tag = el.tagName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag === 'object') {
          el.remove();
          continue;
        }
        if (!ALLOWED_TAGS.has(tag)) {
          const frag = doc.createDocumentFragment();
          while (el.firstChild) frag.appendChild(el.firstChild);
          el.replaceWith(frag);
          continue;
        }
        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (name.startsWith('on')) {
            el.removeAttribute(attr.name);
          } else if (tag === 'a' && name === 'href') {
            if (!isSafeUrl(attr.value)) el.removeAttribute(attr.name);
            else {
              el.setAttribute('target', '_blank');
              el.setAttribute('rel', 'noopener noreferrer');
            }
          } else if (name === 'style') {
            // Only preserve text-align from toolbar alignment buttons
            const align = el.style.textAlign;
            el.removeAttribute('style');
            if (align && ['left', 'center', 'right', 'justify'].includes(align)) {
              el.style.textAlign = align;
            }
          } else if (name !== 'href' && name !== 'target' && name !== 'rel') {
            el.removeAttribute(attr.name);
          }
        }
        walk(el);
      }
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}

/**
 * Wraps or prefixes the selected range in a Markdown textarea.
 */
export function applyMarkdownAction(
  text: string,
  start: number,
  end: number,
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
): { text: string; selectionStart: number; selectionEnd: number } {
  const selected = text.slice(start, end);
  const wrap = (before: string, after: string, fallback: string) => {
    const inner = selected || fallback;
    const next = text.slice(0, start) + before + inner + after + text.slice(end);
    return {
      text: next,
      selectionStart: start + before.length,
      selectionEnd: start + before.length + inner.length,
    };
  };

  const prefixLine = (prefix: string) => {
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const next = text.slice(0, lineStart) + prefix + text.slice(lineStart);
    return {
      text: next,
      selectionStart: start + prefix.length,
      selectionEnd: end + prefix.length,
    };
  };

  switch (action) {
    case 'bold':
      return wrap('**', '**', 'bold text');
    case 'italic':
      return wrap('*', '*', 'italic text');
    case 'strike':
      return wrap('~~', '~~', 'strikethrough');
    case 'code':
      return wrap('`', '`', 'code');
    case 'h1':
      return prefixLine('# ');
    case 'h2':
      return prefixLine('## ');
    case 'ul':
      return prefixLine('- ');
    case 'ol':
      return prefixLine('1. ');
    case 'quote':
      return prefixLine('> ');
    case 'link':
      return wrap('[', '](https://example.com)', 'link text');
  }
}
