import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InjectionToken,
  afterNextRender,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  type Signal,
} from '@angular/core';
import {
  getCommandClasses,
  getCommandItemClasses,
  matchesCommandQuery,
  type CommandItemVariant,
  type OverlayBackdrop,
} from '@biwork/core';
import { BwCardComponent } from '@biwork/angular/card';
import { BwCloseButtonComponent } from '@biwork/angular/close-button';
import { BwDividerComponent } from '@biwork/angular/divider';
import { BwKbdComponent, BwKbdGroupComponent } from '@biwork/angular/kbd';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextCommandItemId = 0;

export interface BwCommandContext {
  query: Signal<string>;
  setQuery: (next: string) => void;
  activeId: Signal<string | null>;
  setActiveId: (id: string | null) => void;
  shouldFilter: Signal<boolean>;
  visibleCount: Signal<number>;
  notifyExecuted: () => void;
}

export const BW_COMMAND = new InjectionToken<BwCommandContext>('BW_COMMAND');

@Component({
  selector: 'bw-command-item',
  standalone: true,
  imports: [BwKbdGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[hidden]': '!isVisible()',
  },
  template: `
    <button
      #btnEl
      type="button"
      role="option"
      [attr.aria-selected]="isActive() ? 'true' : 'false'"
      [disabled]="disabled()"
      [attr.data-bw-command-item]="''"
      [attr.data-bw-command-id]="id"
      [attr.data-active]="isActive() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-variant]="variant()"
      [class]="itemClass()"
      (mouseenter)="onMouseEnter()"
      (click)="handleClick($event)"
    >
      <span class="bw-command__icon"><ng-content select="[bwCommandIcon]" /></span>
      <span class="bw-command__body">
        <span #labelEl class="bw-command__label"><ng-content /></span>
        @if (description()) {
          <span class="bw-command__description">{{ description() }}</span>
        }
      </span>
      <span class="bw-command__end"><ng-content select="[bwCommandEnd]" /></span>
      @if (shortcut()) {
        <bw-kbd-group
          class="bw-command__shortcut"
          [shortcut]="shortcut()"
          size="xs"
          variant="subtle"
        />
      }
    </button>
  `,
})
export class BwCommandItemComponent {
  private readonly command = inject(BW_COMMAND, { optional: true });
  private readonly labelEl = viewChild<ElementRef<HTMLElement>>('labelEl');
  private readonly btnEl = viewChild<ElementRef<HTMLButtonElement>>('btnEl');

  readonly id = `bw-cmd-item-${++nextCommandItemId}`;

  readonly value = input<string | undefined>(undefined);
  readonly description = input<string | undefined>(undefined);
  readonly shortcut = input<string | undefined>(undefined);
  readonly keywords = input<string[] | undefined>(undefined);
  readonly variant = input<CommandItemVariant>('default');
  readonly disabled = input(false);
  readonly closeOnSelect = input(true);
  readonly className = input('');

  readonly selected = output<MouseEvent>();

  private readonly projectedText = signal('');

  protected readonly itemClass = computed(() => getCommandItemClasses(this.className()));

  readonly isVisible = computed(() => {
    if (!this.command || !this.command.shouldFilter()) return true;
    const text =
      this.value() ??
      `${this.projectedText()} ${this.description() ?? ''}`.trim();
    return matchesCommandQuery(this.command.query(), text, this.keywords());
  });

  protected readonly isActive = computed(() => this.command?.activeId() === this.id);

  constructor() {
    afterNextRender(() => {
      const text = this.labelEl()?.nativeElement.textContent?.trim() ?? '';
      if (text) this.projectedText.set(text);
    });
  }

  protected onMouseEnter(): void {
    if (!this.disabled()) {
      this.command?.setActiveId(this.id);
    }
  }

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.selected.emit(event);
    if (this.closeOnSelect()) {
      this.command?.notifyExecuted();
    }
  }

  triggerClick(): void {
    this.btnEl()?.nativeElement.click();
  }

  scrollIntoView(): void {
    this.btnEl()?.nativeElement.scrollIntoView({ block: 'nearest' });
  }
}

@Component({
  selector: 'bw-command-input',
  standalone: true,
  imports: [BwCloseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-command__input-wrap">
      <span class="bw-command__search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" stroke-linecap="round" />
        </svg>
      </span>

      <input
        #inputEl
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        autocomplete="off"
        spellcheck="false"
        [placeholder]="placeholder()"
        [value]="command?.query() ?? ''"
        class="bw-command__input"
        (input)="onInput($event)"
      />

      @if (clearable() && command?.query()) {
        <bw-close-button
          size="sm"
          label="Clear search"
          (mousedown)="$event.preventDefault()"
          (clicked)="clear()"
        />
      }
    </div>
  `,
})
export class BwCommandInputComponent {
  protected readonly command = inject(BW_COMMAND, { optional: true });
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  readonly placeholder = input('Type a command or search...');
  readonly clearable = input(true);

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.command?.setQuery(target.value);
  }

  protected clear(): void {
    this.command?.setQuery('');
    this.inputEl()?.nativeElement.focus();
  }

  focus(): void {
    this.inputEl()?.nativeElement.focus();
  }
}

@Component({
  selector: 'bw-command-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="listbox" class="bw-command__list">
      <ng-content />
    </div>
  `,
})
export class BwCommandListComponent {}

@Component({
  selector: 'bw-command-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[hidden]': 'isHidden()',
  },
  template: `
    <div role="group" class="bw-command__group">
      @if (heading()) {
        <div class="bw-command__group-heading">{{ heading() }}</div>
      }
      <ng-content />
    </div>
  `,
})
export class BwCommandGroupComponent {
  private readonly command = inject(BW_COMMAND, { optional: true });
  private readonly items = contentChildren(BwCommandItemComponent, { descendants: true });

  readonly heading = input<string | undefined>(undefined);

  protected readonly isHidden = computed(() => {
    if (!this.command || !this.command.shouldFilter() || !this.command.query().trim()) {
      return false;
    }
    return this.items().every((item) => !item.isVisible());
  });
}

@Component({
  selector: 'bw-command-separator',
  standalone: true,
  imports: [BwDividerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!hidden()) {
      <bw-divider class="bw-command__separator" />
    }
  `,
})
export class BwCommandSeparatorComponent {
  private readonly command = inject(BW_COMMAND, { optional: true });

  protected readonly hidden = computed(
    () => Boolean(this.command?.shouldFilter() && this.command.query().trim()),
  );
}

@Component({
  selector: 'bw-command-empty',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="bw-command__empty">
        <ng-content>No commands found.</ng-content>
      </div>
    }
  `,
})
export class BwCommandEmptyComponent {
  private readonly command = inject(BW_COMMAND, { optional: true });

  protected readonly visible = computed(() => (this.command?.visibleCount() ?? 0) === 0);
}

@Component({
  selector: 'bw-command-footer',
  standalone: true,
  imports: [BwKbdComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-command__footer">
      <span class="bw-command__hints">
        <span class="bw-command__hint">
          <bw-kbd size="xs" variant="default">↑</bw-kbd>
          <bw-kbd size="xs" variant="default">↓</bw-kbd>
          <span>Navigate</span>
        </span>
        <span class="bw-command__hint">
          <bw-kbd size="xs" variant="default">↵</bw-kbd>
          <span>Select</span>
        </span>
        <span class="bw-command__hint">
          <bw-kbd size="xs" variant="default">Esc</bw-kbd>
          <span>Close</span>
        </span>
      </span>
    </div>
  `,
})
export class BwCommandFooterComponent {}

@Component({
  selector: 'bw-command',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: BW_COMMAND,
      useExisting: forwardRef(() => BwCommandComponent),
    },
  ],
  template: `
    <div [class]="commandClass()" (keydown)="onKeyDown($event)">
      <ng-content />
    </div>
  `,
})
export class BwCommandComponent implements BwCommandContext {
  private readonly items = contentChildren(BwCommandItemComponent, { descendants: true });

  readonly query = model('');
  readonly shouldFilter = input(true);
  readonly className = input('');

  readonly executed = output<void>();

  readonly activeId = signal<string | null>(null);
  protected readonly commandClass = computed(() => getCommandClasses(this.className()));

  readonly visibleCount = computed(
    () => this.items().filter((item) => item.isVisible()).length,
  );

  private readonly enabledItems = computed(() =>
    this.items().filter((item) => item.isVisible() && !item.disabled()),
  );

  constructor() {
    effect(() => {
      const enabled = this.enabledItems();
      const active = this.activeId();
      if (enabled.length === 0) {
        if (active !== null) this.activeId.set(null);
        return;
      }
      if (!active || !enabled.some((item) => item.id === active)) {
        this.activeId.set(enabled[0]!.id);
      }
    });
  }

  setQuery(next: string): void {
    this.query.set(next);
    this.activeId.set(null);
  }

  setActiveId(id: string | null): void {
    this.activeId.set(id);
  }

  notifyExecuted(): void {
    this.executed.emit();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const enabled = this.enabledItems();
    if (enabled.length === 0) return;

    const currentIdx = enabled.findIndex((item) => item.id === this.activeId());

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const dir = event.key === 'ArrowDown' ? 1 : -1;
      const nextIdx =
        currentIdx === -1
          ? dir === 1
            ? 0
            : enabled.length - 1
          : (currentIdx + dir + enabled.length) % enabled.length;
      const target = enabled[nextIdx]!;
      this.activeId.set(target.id);
      target.scrollIntoView();
    } else if (event.key === 'Enter') {
      const target = currentIdx >= 0 ? enabled[currentIdx] : enabled[0];
      if (target) {
        event.preventDefault();
        target.triggerClick();
      }
    }
  }
}

@Component({
  selector: 'bw-command-dialog',
  standalone: true,
  imports: [BwOverlayComponent, BwCardComponent, BwCommandComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bw-overlay
      [(open)]="open"
      position="center"
      [backdrop]="backdrop()"
      layer="modal"
      [closeOnBackdropClick]="true"
      [closeOnEscape]="true"
    >
      <bw-card variant="dialog" padding="none">
        <bw-command
          [(query)]="query"
          [shouldFilter]="shouldFilter()"
          className="bw-command--dialog"
          (executed)="handleExecuted()"
        >
          <ng-content />
        </bw-command>
      </bw-card>
    </bw-overlay>
  `,
})
export class BwCommandDialogComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly open = model(false);
  readonly query = model('');
  readonly shouldFilter = input(true);
  readonly backdrop = input<OverlayBackdrop>('dim-glass');
  readonly closeOnSelect = input(true);
  readonly bindGlobalShortcut = input(false);

  constructor() {
    if (typeof window !== 'undefined') {
      const handler = (event: KeyboardEvent) => {
        if (!this.bindGlobalShortcut()) return;
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          this.open.set(!this.open());
        }
      };
      window.addEventListener('keydown', handler);
      this.destroyRef.onDestroy(() => window.removeEventListener('keydown', handler));
    }
  }

  protected handleExecuted(): void {
    if (this.closeOnSelect()) {
      this.open.set(false);
    }
  }
}
