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
  getDrawerClasses,
  trapFocusOnTab,
  type CardFooterAlign,
  type CardPadding,
  type DrawerSide,
  type DrawerSize,
  type OverlayBackdrop,
} from '@biwork/core';
import {
  BwCardBodyComponent,
  BwCardComponent,
  BwCardFooterComponent,
  BwCardHeaderComponent,
} from '@biwork/angular/card';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextDrawerTitleId = 0;

@Component({
  selector: 'bw-drawer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCardComponent],
  template: `
    <bw-overlay
      [(open)]="open"
      [position]="side()"
      [edge]="side() === 'top' || side() === 'bottom'"
      [backdrop]="backdrop()"
      layer="modal"
      [closeOnBackdropClick]="closeOnBackdropClick()"
      [closeOnEscape]="closeOnEscape()"
      [lockScroll]="lockScroll()"
      [restoreFocus]="restoreFocus()"
      (closed)="closed.emit()"
    >
      <div [class]="drawerClass()" [attr.data-side]="side()" [attr.data-size]="size()">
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
          <ng-content />
        </bw-card>
      </div>
    </bw-overlay>
  `,
})
export class BwDrawerComponent {
  readonly titleId = `bw-drawer-title-${++nextDrawerTitleId}`;

  readonly open = model(false);
  readonly side = input<DrawerSide>('right');
  readonly size = input<DrawerSize>('md');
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
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly closed = output<void>();

  protected readonly drawerClass = computed(() => getDrawerClasses(this.extraClass()));

  private lastCardEl: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (!this.open()) {
        this.lastCardEl = null;
        return;
      }
      queueMicrotask(() => {
        const card = document
          .querySelector<HTMLElement>(`#${this.titleId}`)
          ?.closest<HTMLElement>('.bw-card');
        if (card) {
          card.setAttribute('tabindex', '-1');
          this.lastCardEl = card;
          focusInitialDialogElement(card);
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
  selector: 'bw-drawer-header',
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
export class BwDrawerHeaderComponent {
  private readonly drawer = inject(
    forwardRef(() => BwDrawerComponent),
    { optional: true },
  );

  readonly subtitle = input<string | undefined>(undefined);
  readonly titleId = input<string | undefined>(undefined);
  readonly divider = input(true);
  readonly closable = input(true);
  readonly closeLabel = input('Close');

  readonly closed = output<void>();

  protected readonly resolvedTitleId = computed(() => this.titleId() ?? this.drawer?.titleId);

  protected handleClose(): void {
    this.closed.emit();
    this.drawer?.close();
  }
}

@Component({
  selector: 'bw-drawer-body',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardBodyComponent],
  template: `
    <bw-card-body>
      <ng-content />
    </bw-card-body>
  `,
})
export class BwDrawerBodyComponent {}

@Component({
  selector: 'bw-drawer-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardFooterComponent],
  template: `
    <bw-card-footer [align]="align()" [divider]="divider()" [subtle]="subtle()">
      <ng-content />
    </bw-card-footer>
  `,
})
export class BwDrawerFooterComponent {
  readonly align = input<CardFooterAlign>('end');
  readonly divider = input(true);
  readonly subtle = input(true);
}
