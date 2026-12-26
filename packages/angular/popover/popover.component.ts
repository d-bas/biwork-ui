import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import {
  getPopoverClasses,
  type CardFooterAlign,
  type CardPadding,
  type OverlayBackdrop,
  type OverlayPlacement,
  type PopoverRole,
  type VirtualAnchorPoint,
} from '@biwork/core';
import {
  BwCardBodyComponent,
  BwCardComponent,
  BwCardFooterComponent,
  BwCardHeaderComponent,
} from '@biwork/angular/card';
import { BwOverlayComponent } from '@biwork/angular/overlay';

let nextPopoverTitleId = 0;

@Component({
  selector: 'bw-popover',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwOverlayComponent, BwCardComponent],
  template: `
    <span #triggerEl class="bw-popover-trigger" (click)="onTriggerClick($event)">
      <ng-content select="[bwPopoverTrigger]" />
    </span>

    <bw-overlay
      [(open)]="open"
      [anchor]="resolvedAnchor()"
      [placement]="placement()"
      [offset]="offset()"
      [flip]="flip()"
      [shift]="shift()"
      [matchAnchorWidth]="matchAnchorWidth()"
      [backdrop]="backdrop()"
      layer="popover"
      [closeOnBackdropClick]="closeOnOutsideClick()"
      [closeOnEscape]="closeOnEscape()"
      [restoreFocus]="restoreFocus()"
      (closed)="closed.emit()"
    >
      <div
        [class]="popoverClass()"
        [attr.data-match-width]="matchAnchorWidth() ? 'true' : null"
        [style.width]="widthStyle()"
        [style.max-width]="widthStyle() ? '100%' : null"
      >
        <bw-card
          variant="popover"
          [padding]="padding()"
          [scrollable]="scrollable()"
          [role]="role()"
          [ariaLabel]="ariaLabel()"
          [ariaLabelledBy]="ariaLabel() ? undefined : titleId"
        >
          <ng-content />
        </bw-card>
      </div>
    </bw-overlay>
  `,
})
export class BwPopoverComponent {
  readonly titleId = `bw-popover-title-${++nextPopoverTitleId}`;
  private readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerEl');

  readonly anchor = input<Element | ElementRef<Element> | VirtualAnchorPoint | null | undefined>(
    undefined,
  );
  readonly open = model(false);
  readonly placement = input<OverlayPlacement>('bottom-start');
  readonly offset = input(8);
  readonly flip = input(true);
  readonly shift = input(true);
  readonly matchAnchorWidth = input(false);
  readonly backdrop = input<OverlayBackdrop>('none');
  readonly closeOnOutsideClick = input(true);
  readonly closeOnEscape = input(true);
  readonly restoreFocus = input(true);
  readonly scrollable = input(false);
  readonly padding = input<CardPadding>('sm');
  readonly role = input<PopoverRole>('dialog');
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly width = input<number | string | undefined>(undefined);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly closed = output<void>();

  protected readonly popoverClass = computed(() => getPopoverClasses(this.extraClass()));
  protected readonly resolvedAnchor = computed(() => {
    const explicit = this.anchor();
    return explicit !== undefined ? explicit : this.triggerEl()?.nativeElement;
  });
  protected readonly widthStyle = computed(() => {
    const w = this.width();
    if (w === undefined) return null;
    return typeof w === 'number' ? `${w}px` : w;
  });

  protected onTriggerClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(':disabled, [aria-disabled="true"]')) return;
    const next = !this.open();
    this.open.set(next);
    if (!next) {
      this.closed.emit();
    }
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }
}

@Component({
  selector: 'bw-popover-header',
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
export class BwPopoverHeaderComponent {
  private readonly popover = inject(
    forwardRef(() => BwPopoverComponent),
    { optional: true },
  );

  readonly subtitle = input<string | undefined>(undefined);
  readonly titleId = input<string | undefined>(undefined);
  readonly divider = input(false);
  readonly closable = input(false);
  readonly closeLabel = input('Close');

  readonly closed = output<void>();

  protected readonly resolvedTitleId = computed(() => this.titleId() ?? this.popover?.titleId);

  protected handleClose(): void {
    this.closed.emit();
    this.popover?.close();
  }
}

@Component({
  selector: 'bw-popover-body',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardBodyComponent],
  template: `
    <bw-card-body>
      <ng-content />
    </bw-card-body>
  `,
})
export class BwPopoverBodyComponent {}

@Component({
  selector: 'bw-popover-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BwCardFooterComponent],
  template: `
    <bw-card-footer [align]="align()" [divider]="divider()" [subtle]="subtle()">
      <ng-content />
    </bw-card-footer>
  `,
})
export class BwPopoverFooterComponent {
  readonly align = input<CardFooterAlign>('end');
  readonly divider = input(false);
  readonly subtle = input(false);
}
