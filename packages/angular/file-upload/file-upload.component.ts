import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  formatFileSize,
  getFileUploadClasses,
  validateUploadFiles,
  type BiWorkSize,
  type FileUploadItem,
  type FileUploadRejection,
  type FileUploadVariant,
} from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwProgressComponent } from '@biwork/angular/progress';

let nextFileUploadId = 0;
let nextFileItemId = 0;

@Component({
  selector: 'bw-file-upload',
  standalone: true,
  imports: [BwButtonComponent, BwCloseButtonComponent, BwProgressComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BwFileUploadComponent),
      multi: true,
    },
  ],
  template: `
    <div [class]="rootClass()" [attr.data-size]="size()">
      @if (label()) {
        <div class="bw-input-field__label-row">
          <label [attr.for]="inputId" class="bw-input-field__label">
            {{ label() }}
            @if (required()) {
              <span class="bw-input-field__required">*</span>
            } @else if (optional()) {
              <span class="bw-input-field__optional">{{ optionalText() }}</span>
            }
          </label>
        </div>
      }

      <input
        #inputEl
        [id]="inputId"
        [attr.name]="name() || null"
        type="file"
        class="bw-file-upload__native"
        [attr.accept]="accept() || null"
        [attr.multiple]="multiple() ? '' : null"
        [disabled]="isDisabled()"
        (change)="onInputChange($event)"
      />

      @if (variant() === 'button') {
        <div class="bw-file-upload__trigger-row">
          <bw-button
            variant="secondary"
            [size]="size()"
            [disabled]="isDisabled()"
            (click)="openPicker()"
          >
            {{ buttonLabel() }}
          </bw-button>
          @if (hintText()) {
            <span class="bw-file-upload__hint">{{ hintText() }}</span>
          }
        </div>
      } @else {
        <div
          role="button"
          [attr.tabindex]="isDisabled() ? -1 : 0"
          [attr.aria-disabled]="isDisabled() ? 'true' : null"
          class="bw-file-upload__dropzone"
          [attr.data-variant]="variant()"
          [attr.data-dragging]="dragging() ? 'true' : null"
          [attr.data-invalid]="displayError() ? 'true' : null"
          [attr.data-disabled]="isDisabled() ? 'true' : null"
          (click)="openPicker()"
          (keydown)="onKeyDown($event)"
          (dragenter)="onDragEnter($event)"
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave($event)"
          (drop)="onDrop($event)"
        >
          <span class="bw-file-upload__icon-wrap" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path
                d="M7 18a4.6 4.4 0 0 1 0-9 5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path d="M9 15l3-3 3 3M12 12v9" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>

          <div class="bw-file-upload__text">
            <span class="bw-file-upload__title">
              @if (title()) {
                {{ title() }}
              } @else {
                <span class="bw-file-upload__link">Click to upload</span> or drag and drop
              }
            </span>
            @if (hintText()) {
              <span class="bw-file-upload__hint">{{ hintText() }}</span>
            }
          </div>

          @if (variant() === 'compact') {
            <bw-button
              variant="secondary"
              size="sm"
              [disabled]="isDisabled()"
              (click)="onCompactButtonClick($event)"
            >
              {{ buttonLabel() }}
            </bw-button>
          }
        </div>
      }

      @if (displayError()) {
        <p class="bw-input-field__error" role="alert">{{ displayError() }}</p>
      } @else if (helperText()) {
        <p class="bw-input-field__helper">{{ helperText() }}</p>
      }

      @if (showFileList() && files().length > 0) {
        <ul class="bw-file-upload__list">
          @for (item of files(); track item.id) {
            <li class="bw-file-upload__item" [attr.data-status]="item.status ?? 'idle'">
              <span class="bw-file-upload__file-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M14 3v4a1 1 0 0 0 1 1h4" stroke-linecap="round" stroke-linejoin="round" />
                  <path
                    d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>

              <div class="bw-file-upload__item-body">
                <div class="bw-file-upload__item-head">
                  <span class="bw-file-upload__item-name">{{ item.file.name }}</span>
                  <span class="bw-file-upload__item-size">{{ formatSize(item.file.size) }}</span>
                </div>

                @if (item.status === 'uploading') {
                  <bw-progress
                    type="line"
                    [value]="item.progress ?? 0"
                    size="sm"
                    [showValue]="false"
                    color="primary"
                  />
                } @else if (item.status === 'success') {
                  <span class="bw-file-upload__item-meta">Uploaded</span>
                } @else if (item.status === 'error' && item.error) {
                  <span class="bw-file-upload__item-error">{{ item.error }}</span>
                }
              </div>

              <bw-close-button
                size="sm"
                [label]="'Remove ' + item.file.name"
                [disabled]="isDisabled()"
                (clicked)="removeItem(item)"
              />
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class BwFileUploadComponent implements ControlValueAccessor {
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private dragDepth = 0;

  readonly inputId = `bw-file-upload-${++nextFileUploadId}`;

  readonly name = input<string | undefined>(undefined);
  readonly label = input<string | undefined>(undefined);
  readonly optional = input(false);
  readonly optionalText = input('optional');
  readonly required = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly error = input<string | undefined>(undefined);
  readonly variant = input<FileUploadVariant>('dropzone');
  readonly size = input<BiWorkSize>('md');
  readonly accept = input<string | undefined>(undefined);
  readonly multiple = input(true);
  readonly maxSize = input<number | undefined>(undefined);
  readonly maxFiles = input<number | undefined>(undefined);
  readonly disabled = input(false);
  readonly title = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly buttonLabel = input('Choose file');
  readonly showFileList = input(true);
  readonly className = input('');

  readonly files = model<FileUploadItem[]>([]);
  readonly rejected = output<FileUploadRejection[]>();
  readonly fileRemoved = output<FileUploadItem>();

  private readonly cvaDisabled = signal(false);
  protected readonly dragging = signal(false);
  private readonly rejectionMsg = signal<string | null>(null);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly rootClass = computed(() => getFileUploadClasses(this.className()));
  protected readonly displayError = computed(() => this.error() ?? this.rejectionMsg());

  protected readonly hintText = computed(() => {
    const custom = this.description();
    if (custom !== undefined) return custom;
    const parts: string[] = [];
    const acc = this.accept();
    parts.push(acc ? acc.toUpperCase() : 'Any file type');
    const maxS = this.maxSize();
    if (maxS !== undefined) parts.push(`up to ${formatFileSize(maxS)}`);
    const maxF = this.maxFiles();
    if (this.multiple() && maxF !== undefined) parts.push(`max ${maxF} files`);
    return parts.join(' · ');
  });

  private onChange: (val: FileUploadItem[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: FileUploadItem[] | null): void {
    this.files.set(value ?? []);
  }

  registerOnChange(fn: (val: FileUploadItem[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected formatSize(bytes: number): string {
    return formatFileSize(bytes);
  }

  protected openPicker(): void {
    if (!this.isDisabled()) {
      this.inputEl()?.nativeElement.click();
    }
  }

  protected onCompactButtonClick(event: Event): void {
    event.stopPropagation();
    this.openPicker();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openPicker();
    }
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.handleIncoming(input.files);
    input.value = '';
  }

  protected onDragEnter(event: DragEvent): void {
    event.preventDefault();
    if (this.isDisabled()) return;
    this.dragDepth += 1;
    this.dragging.set(true);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.isDisabled() && event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = 0;
    this.dragging.set(false);
    if (this.isDisabled()) return;
    this.handleIncoming(event.dataTransfer?.files ?? null);
  }

  protected removeItem(item: FileUploadItem): void {
    if (this.isDisabled()) return;
    this.rejectionMsg.set(null);
    this.fileRemoved.emit(item);
    const next = this.files().filter((f) => f.id !== item.id);
    this.files.set(next);
    this.onChange(next);
    this.onTouched();
  }

  private handleIncoming(fileList: FileList | null): void {
    if (!fileList || fileList.length === 0 || this.isDisabled()) return;
    const incoming = Array.from(fileList);
    const current = this.files();

    const { accepted, rejected } = validateUploadFiles(incoming, {
      accept: this.accept(),
      maxSize: this.maxSize(),
      maxFiles: this.multiple() ? this.maxFiles() : 1,
      existingCount: this.multiple() ? current.length : 0,
    });

    if (rejected.length > 0) {
      this.rejectionMsg.set(rejected[0]!.message);
      this.rejected.emit(rejected);
    } else {
      this.rejectionMsg.set(null);
    }

    if (accepted.length > 0) {
      const nextItems: FileUploadItem[] = accepted.map((file) => ({
        id: `bw-file-${++nextFileItemId}`,
        file,
        status: 'idle',
        progress: 0,
      }));
      const next = this.multiple() ? [...current, ...nextItems] : [nextItems[0]!];
      this.files.set(next);
      this.onChange(next);
    }

    this.onTouched();
  }
}
