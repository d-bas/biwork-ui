import { cn } from '../../utils/index.js';

export type FileUploadVariant = 'dropzone' | 'compact' | 'button';
export type FileUploadItemStatus = 'idle' | 'uploading' | 'success' | 'error';
export type FileUploadRejectionReason = 'accept' | 'maxSize' | 'maxFiles';

export interface FileUploadItem {
  id: string;
  file: File;
  status?: FileUploadItemStatus;
  /** Upload progress from `0` to `100` (shown when `status === 'uploading'`). */
  progress?: number;
  error?: string;
}

export interface FileUploadRejection {
  file: File;
  reason: FileUploadRejectionReason;
  message: string;
}

export function getFileUploadClasses(extraClass?: string): string {
  return cn('bw-file-upload', extraClass);
}

/**
 * Formats a byte count into a human-readable file size string.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${exp === 0 ? Math.round(value) : value.toFixed(value >= 100 ? 0 : 1)} ${units[exp]}`;
}

/**
 * Checks whether a `File` matches an HTML `accept` string (MIME exact,
 * wildcard like `image/*`, or extension like `.pdf`).
 */
export function isFileAccepted(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith('.')) {
      return name.endsWith(token);
    }
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, -1);
      return type.startsWith(prefix);
    }
    return type === token;
  });
}

/**
 * Validates incoming files against `accept`, `maxSize`, and `maxFiles`.
 */
export function validateUploadFiles(
  incoming: ReadonlyArray<File>,
  options: {
    accept?: string;
    maxSize?: number;
    maxFiles?: number;
    existingCount?: number;
  } = {},
): { accepted: File[]; rejected: FileUploadRejection[] } {
  const accepted: File[] = [];
  const rejected: FileUploadRejection[] = [];
  const baseCount = options.existingCount ?? 0;

  for (const file of incoming) {
    if (options.accept && !isFileAccepted(file, options.accept)) {
      rejected.push({
        file,
        reason: 'accept',
        message: `"${file.name}" has an unsupported file type.`,
      });
      continue;
    }

    if (options.maxSize !== undefined && file.size > options.maxSize) {
      rejected.push({
        file,
        reason: 'maxSize',
        message: `"${file.name}" exceeds the ${formatFileSize(options.maxSize)} limit.`,
      });
      continue;
    }

    if (options.maxFiles !== undefined && baseCount + accepted.length >= options.maxFiles) {
      rejected.push({
        file,
        reason: 'maxFiles',
        message: `Maximum of ${options.maxFiles} file${options.maxFiles === 1 ? '' : 's'} allowed.`,
      });
      continue;
    }

    accepted.push(file);
  }

  return { accepted, rejected };
}
