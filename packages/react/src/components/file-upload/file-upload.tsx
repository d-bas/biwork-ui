import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  formatFileSize,
  getFileUploadClasses,
  validateUploadFiles,
  type BiWorkSize,
  type FileUploadItem,
  type FileUploadRejection,
  type FileUploadVariant,
} from '@biwork/core';
import { Button } from '../button/index.js';
import { CloseButton } from '../close-button/index.js';
import { Progress } from '../progress/index.js';

let nextFileId = 0;

function createItem(file: File): FileUploadItem {
  return { id: `bw-file-${++nextFileId}`, file, status: 'idle', progress: 0 };
}

function UploadCloudIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        d="M7 18a4.6 4.4 0 0 1 0-9 5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 15l3-3 3 3M12 12v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FileDocIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M14 3v4a1 1 0 0 0 1 1h4" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface FileUploadProps {
  id?: string;
  name?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  variant?: FileUploadVariant;
  size?: BiWorkSize;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  /** Controlled list of files. */
  files?: FileUploadItem[];
  /** Uncontrolled initial list of files. */
  defaultFiles?: FileUploadItem[];
  onFilesChange?: (files: FileUploadItem[]) => void;
  onReject?: (rejected: FileUploadRejection[]) => void;
  onRemove?: (item: FileUploadItem) => void;
  title?: ReactNode;
  description?: ReactNode;
  buttonLabel?: string;
  showFileList?: boolean;
  className?: string;
}

export function FileUpload({
  id,
  name,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  variant = 'dropzone',
  size = 'md',
  accept,
  multiple = true,
  maxSize,
  maxFiles,
  disabled = false,
  files,
  defaultFiles = [],
  onFilesChange,
  onReject,
  onRemove,
  title,
  description,
  buttonLabel = 'Choose file',
  showFileList = true,
  className,
}: FileUploadProps) {
  const autoId = useId();
  const inputId = id ?? `bw-file-upload-${autoId}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const [internalFiles, setInternalFiles] = useState<FileUploadItem[]>(defaultFiles);
  const [dragging, setDragging] = useState(false);
  const [rejectionMsg, setRejectionMsg] = useState<string | null>(null);

  const isControlled = files !== undefined;
  const currentFiles = isControlled ? files : internalFiles;

  const displayError = error ?? rejectionMsg;
  const hasError = displayError != null && displayError !== false;

  const updateFiles = (next: FileUploadItem[]) => {
    if (!isControlled) setInternalFiles(next);
    onFilesChange?.(next);
  };

  const handleIncoming = (incomingList: FileList | null) => {
    if (!incomingList || incomingList.length === 0 || disabled) return;
    const incoming = Array.from(incomingList);
    const effectiveExisting = multiple ? currentFiles.length : 0;
    const effectiveMaxFiles = multiple ? maxFiles : 1;

    const { accepted, rejected } = validateUploadFiles(incoming, {
      accept,
      maxSize,
      maxFiles: effectiveMaxFiles,
      existingCount: effectiveExisting,
    });

    if (rejected.length > 0) {
      setRejectionMsg(rejected[0]!.message);
      onReject?.(rejected);
    } else {
      setRejectionMsg(null);
    }

    if (accepted.length > 0) {
      const nextItems = accepted.map(createItem);
      updateFiles(multiple ? [...currentFiles, ...nextItems] : [nextItems[0]!]);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleIncoming(event.target.files);
    event.target.value = '';
  };

  const handleRemove = (item: FileUploadItem) => {
    if (disabled) return;
    setRejectionMsg(null);
    onRemove?.(item);
    updateFiles(currentFiles.filter((f) => f.id !== item.id));
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    dragDepthRef.current += 1;
    setDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    if (disabled) return;
    handleIncoming(event.dataTransfer.files);
  };

  const defaultHint =
    description ??
    [
      accept ? accept.toUpperCase() : 'Any file type',
      maxSize !== undefined ? `up to ${formatFileSize(maxSize)}` : null,
      multiple && maxFiles !== undefined ? `max ${maxFiles} files` : null,
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <div className={getFileUploadClasses(className)} data-size={size}>
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <label htmlFor={inputId} className="bw-input-field__label">
            {label}
            {required && <span className="bw-input-field__required">*</span>}
            {optional && !required && (
              <span className="bw-input-field__optional">{optionalText}</span>
            )}
          </label>
        </div>
      )}

      <input
        ref={inputRef}
        id={inputId}
        name={name}
        type="file"
        className="bw-file-upload__native"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        required={required && currentFiles.length === 0}
        onChange={handleInputChange}
      />

      {variant === 'button' ? (
        <div className="bw-file-upload__trigger-row">
          <Button
            variant="secondary"
            size={size}
            disabled={disabled}
            onClick={openPicker}
          >
            {buttonLabel}
          </Button>
          {defaultHint && <span className="bw-file-upload__hint">{defaultHint}</span>}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          className="bw-file-upload__dropzone"
          data-variant={variant}
          data-dragging={dragging ? 'true' : undefined}
          data-invalid={hasError ? 'true' : undefined}
          data-disabled={disabled ? 'true' : undefined}
          onClick={openPicker}
          onKeyDown={handleKeyDown}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <span className="bw-file-upload__icon-wrap" aria-hidden="true">
            <UploadCloudIcon />
          </span>

          <div className="bw-file-upload__text">
            <span className="bw-file-upload__title">
              {title ?? (
                <>
                  <span className="bw-file-upload__link">Click to upload</span> or drag and drop
                </>
              )}
            </span>
            {defaultHint && <span className="bw-file-upload__hint">{defaultHint}</span>}
          </div>

          {variant === 'compact' && (
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={(e) => {
                e.stopPropagation();
                openPicker();
              }}
            >
              {buttonLabel}
            </Button>
          )}
        </div>
      )}

      {hasError ? (
        <p className="bw-input-field__error" role="alert">
          {displayError}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && <p className="bw-input-field__helper">{helperText}</p>
      )}

      {showFileList && currentFiles.length > 0 && (
        <ul className="bw-file-upload__list">
          {currentFiles.map((item) => {
            const status = item.status ?? 'idle';
            return (
              <li
                key={item.id}
                className="bw-file-upload__item"
                data-status={status}
              >
                <span className="bw-file-upload__file-icon" aria-hidden="true">
                  <FileDocIcon />
                </span>

                <div className="bw-file-upload__item-body">
                  <div className="bw-file-upload__item-head">
                    <span className="bw-file-upload__item-name">{item.file.name}</span>
                    <span className="bw-file-upload__item-size">
                      {formatFileSize(item.file.size)}
                    </span>
                  </div>

                  {status === 'uploading' && (
                    <Progress
                      type="line"
                      value={item.progress ?? 0}
                      size="sm"
                      showValue={false}
                      color="primary"
                    />
                  )}

                  {status === 'success' && (
                    <span className="bw-file-upload__item-meta">Uploaded</span>
                  )}

                  {status === 'error' && item.error && (
                    <span className="bw-file-upload__item-error">{item.error}</span>
                  )}
                </div>

                <CloseButton
                  size="sm"
                  label={`Remove ${item.file.name}`}
                  disabled={disabled}
                  onClick={() => handleRemove(item)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
