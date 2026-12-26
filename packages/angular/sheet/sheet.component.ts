import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import {
  focusInitialDialogElement,
  getSheetClasses,
  trapFocusOnTab,
  type CardFooterAlign,
  type CardPadding,
  type OverlayBackdrop,
  type SheetSide,
  type SheetSize,
} from '@biwork/core';
import {
  BwCardBodyComponent,
  BwCardComponent,
  BwCardFooterComponent,
  BwCardHeaderComponent,
} from '@biwork/angular/card';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextSheetTitleId = 0;

@Component({
  selector: 'bw-sheet',
  standalone: true,
  imports: [BwOverlayComponent, BwCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bw-overlay
      [(open)]="open"
      [position]="side()"
      [edge]="true"
      [backdrop]="backdrop()"
      layer="modal"
      [closeOnBackdropClick]="closeOnBackdropClick()"
      [closeOnEscape]="closeOnEscape()"
      [lockScroll]="lockScroll()"
      [restoreFocus]="restoreFocus()"
      (closed)="closed.emit()"
    >
      <div
        [class]="sheetClass()"
        [attr.data-side]="side()"
        [attr.data-size]="size()"
        [style.max-width]="maxWidth() || null"
      >
        <bw-card
          #cardCmp
          variant="dialog"
          [scrollable]="scrollable()"
          [padding]="padding()"
          role="dialog"
          [ariaLabel]="ariaLabel()"
          [ariaLabelledBy]="ariaLabel() ? undefined : titleId"
          [ariaDescribedBy]="ariaDescribedBy()"
          [ariaModal]="true"
          (keydown)="onKeyDown($event, cardCmp)"
        >
          @if (showHandle() && size() !== 'full') {
            <div class="bw-sheet__handle-wrap" aria-hidden="true">
              <span class="bw-sheet__handle"></span>
            </div>
          }
          <ng-content />
        </bw-card>
      </div>
    </bw-overlay>
  `,
})
export class BwSheetComponent {
  readonly titleId = `bw-sheet-title-${++nextSheetTitleId}`;

  readonly open = model(false);
  readonly side = input<SheetSide>('bottom');
  readonly size = input<SheetSize>('auto');
  readonly maxWidth = input<string | undefined>(undefined);
  readonly showHandle = input(true);
  readonly backdrop = input<OverlayBackdrop>('dim');
  readonly closeOnBackdropClick = input(true);
  readonly closeOnEscape = input(true);
  readonly lockScroll = input(true);
  readonly restoreFocus = input(true);
  readonly trapFocus = input(true);
  readonly scrollable = input(true);
  readonly padding = input<CardPadding>('md');
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly ariaDescribedBy = input<string | undefined>(undefined);
  readonly className = input('');

  readonly closed = output<void>();

  protected readonly sheetClass = computed(() => getSheetClasses(this.className()));

  constructor() {
    effect(() => {
      if (!this.open()) return;
      queueMicrotask(() => {
        const el = document.querySelector(`[aria-labelledby="${this.titleId}"], [aria-label="${this.ariaLabel() ?? ''}"]`) as HTMLElement | null;
        if (el) focusInitialDialogElement(el);
      });
    });
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  protected onKeyDown(event: KeyboardEvent, cardCmp: BwCardComponent): void {
    if (!this.trapFocus()) return;
    const host = cardCmp.elementRef.nativeElement.querySelector('.bw-card') as HTMLElement | null;
    if (host) trapFocusOnTab(event, host);
  }
}

@Component({
  selector: 'bw-sheet-header',
  standalone: true,
  imports: [BwCardHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bw-card-header
      [subtitle]="subtitle()"
      [titleId]="resolvedTitleId()"
      [divider]="divider()"
      [closable]="closable()"
      [closeLabel]="closeLabel()"
      (closed)="handleClose()"
    >
      <ng-content select="[bwCardHeaderStart]" bwCardHeaderStart />
      <ng-content />
      <ng-content select="[bwCardHeaderEnd]" bwCardHeaderEnd />
    </bw-card-header>
  `,
})
export class BwSheetHeaderComponent {
  private readonly sheet = inject(
    forwardRef(() => BwSheetComponent),
    { optional: true },
  );

  readonly subtitle = input<string | undefined>(undefined);
  readonly titleId = input<string | undefined>(undefined);
  readonly divider = input(true);
  readonly closable = input(true);
  readonly closeLabel = input('Close');

  readonly closed = output<void>();

  protected readonly resolvedTitleId = computed(() => this.titleId() ?? this.sheet?.titleId);

  protected handleClose(): void {
    this.closed.emit();
    this.sheet?.close();
  }
}

@Component({
  selector: 'bw-sheet-body',
  standalone: true,
  imports: [BwCardBodyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<bw-card-body><ng-content /></bw-card-body>`,
})
export class BwSheetBodyComponent {}

@Component({
  selector: 'bw-sheet-footer',
  standalone: true,
  imports: [BwCardFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bw-card-footer [align]="align()" [divider]="divider()" [subtle]="subtle()">
      <ng-content />
    </bw-card-footer>
  `,
})
export class BwSheetFooterComponent {
  readonly align = input<CardFooterAlign>('end');
  readonly divider = input(true);
  readonly subtle = input(false);
}
