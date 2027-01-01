import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  getInlineEditDisplayClasses,
  getInlineEditInputClasses,
  resolveInlineEditCommit,
} from '@biwork/core';

@Component({
  selector: 'bw-inline-edit-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="bw-inline-edit">
      @if (editing() && !readOnly() && !disabled()) {
        <input
          #editInput
          type="text"
          [class]="inputClasses()"
          [value]="draft()"
          [attr.aria-label]="ariaLabel() || placeholder()"
          [attr.aria-invalid]="!!error()"
          (input)="onInput($event)"
          (blur)="commit()"
          (keydown)="onKeyDown($event)"
        />
      } @else {
        <button
          type="button"
          [disabled]="readOnly() || disabled()"
          [class]="displayClasses()"
          [attr.aria-label]="ariaLabel()"
          (click)="startEdit()"
        >
          <span>{{ value() || placeholder() }}</span>
        </button>
      }
      @if (error()) {
        <span class="bw-inline-edit__error">{{ error() }}</span>
      }
    </span>
  `,
})
export class BwInlineEditTextComponent {
  readonly value = input<string>('');
  readonly placeholder = input<string>('Click to edit');
  readonly readOnly = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly allowEmpty = input<boolean>(false);
  readonly error = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly commitValue = output<string>();

  protected readonly editing = signal(false);
  protected readonly draft = signal('');
  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('editInput');

  protected readonly displayClasses = computed(() =>
    getInlineEditDisplayClasses({ isPlaceholder: !this.value() }),
  );
  protected readonly inputClasses = computed(() =>
    getInlineEditInputClasses({ hasError: !!this.error() }),
  );

  startEdit(): void {
    if (this.readOnly() || this.disabled()) return;
    this.draft.set(this.value());
    this.editing.set(true);
    queueMicrotask(() => {
      const el = this.inputRef()?.nativeElement;
      el?.focus();
      el?.select();
    });
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.draft.set(target.value);
  }

  commit(): void {
    const { shouldCommit, nextValue } = resolveInlineEditCommit({
      originalValue: this.value(),
      draftValue: this.draft(),
      allowEmpty: this.allowEmpty(),
    });
    this.editing.set(false);
    this.draft.set(nextValue);
    if (shouldCommit) {
      this.commitValue.emit(nextValue);
    }
  }

  cancel(): void {
    this.draft.set(this.value());
    this.editing.set(false);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.commit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
    }
  }
}
