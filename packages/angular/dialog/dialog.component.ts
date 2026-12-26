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
  getDialogClasses,
  trapFocusOnTab,
  type CardFooterAlign,
  type CardPadding,
  type DialogRole,
  type DialogSize,
  type OverlayBackdrop,
  type OverlayPosition,
} from '@biwork/core';
import {
  BwCardBodyComponent,
  BwCardComponent,
  BwCardFooterComponent,
  BwCardHeaderComponent,
} from '@biwork/angular/card';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextDialogTitleId = 0;

@Component({
  selector: 'bw-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCardComponent],
  template: `
    <bw-overlay
      [(open)]="open"
      [position]="position()"
      [backdrop]="backdrop()"
      layer="modal"
      [closeOnBackdropClick]="closeOnBackdropClick()"
      [closeOnEscape]="closeOnEscape()"
      [lockScroll]="lockScroll()"
      [restoreFocus]="restoreFocus()"
      (closed)="closed.emit()"
    >
      <div [class]="dialogClass()" [attr.data-size]="size()">
        <bw-card
          #cardCmp
          variant="dialog"
          [scrollable]="scrollable()"
          [padding]="padding()"
          [role]="role()"
          [ariaLabel]="ariaLabel()"
          [ariaLabelledBy]="ariaLabel() ? undefined : titleId"
          [ariaDescribedBy]="ariaDescribedBy()"
          [ariaModal]="true"
          (keydown)="onKeyDown($event, cardCmp)"
        >
          <ng-content />
        </bw-card>
      </div>
    </bw-overlay>
  `,
})
export class BwDialogComponent {
  readonly titleId = `bw-dialog-title-${++nextDialogTitleId}`;

  readonly open = model(false);
  readonly size = input<DialogSize>('md');
  readonly position = input<OverlayPosition>('center');
  readonly backdrop = input<OverlayBackdrop>('dim');
  readonly role = input<DialogRole>('dialog');
  readonly closeOnBackdropClick = input(true);
  readonly closeOnEscape = input(true);
  readonly lockScroll = input(true);
  readonly restoreFocus = input(true);
  readonly trapFocus = input(true);
  readonly scrollable = input(true);
  readonly padding = input<CardPadding>('md');
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly ariaDescribedBy = input<string | undefined>(undefined);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly closed = output<void>();

  protected readonly dialogClass = computed(() => getDialogClasses(this.extraClass()));

  private lastCardEl: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (!this.open()) {
        this.lastCardEl = null;
        return;
      }
      queueMicrotask(() => {
        const dialogCard = document.querySelector<HTMLElement>(
          `#${this.titleId}`,
        )?.closest<HTMLElement>('.bw-card');
        if (dialogCard) {
          dialogCard.setAttribute('tabindex', '-1');
          this.lastCardEl = dialogCard;
          focusInitialDialogElement(dialogCard);
        }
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
    const cardEl =
      this.lastCardEl ?? cardCmp.elementRef.nativeElement.querySelector<HTMLElement>('.bw-card');
    if (cardEl) {
      trapFocusOnTab(event, cardEl);
    }
  }
}

@Component({
  selector: 'bw-dialog-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardHeaderComponent],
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
export class BwDialogHeaderComponent {
  private readonly dialog = inject(
    forwardRef(() => BwDialogComponent),
    { optional: true },
  );

  readonly subtitle = input<string | undefined>(undefined);
  readonly titleId = input<string | undefined>(undefined);
  readonly divider = input(true);
  readonly closable = input(true);
  readonly closeLabel = input('Close');

  readonly closed = output<void>();

  protected readonly resolvedTitleId = computed(() => this.titleId() ?? this.dialog?.titleId);

  protected handleClose(): void {
    this.closed.emit();
    this.dialog?.close();
  }
}

@Component({
  selector: 'bw-dialog-body',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardBodyComponent],
  template: `
    <bw-card-body>
      <ng-content />
    </bw-card-body>
  `,
})
export class BwDialogBodyComponent {}

@Component({
  selector: 'bw-dialog-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardFooterComponent],
  template: `
    <bw-card-footer [align]="align()" [divider]="divider()" [subtle]="subtle()">
      <ng-content />
    </bw-card-footer>
  `,
})
export class BwDialogFooterComponent {
  readonly align = input<CardFooterAlign>('end');
  readonly divider = input(true);
  readonly subtle = input(true);
}
