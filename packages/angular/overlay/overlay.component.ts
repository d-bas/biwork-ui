import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  acquireScrollLock,
  cn,
  computeOverlayPosition,
  isTopOverlay,
  isVirtualAnchorPoint,
  pushOverlay,
  removeOverlay,
  resolveAnchorRect,
  type OverlayBackdrop,
  type OverlayLayer,
  type OverlayPlacement,
  type OverlayPosition,
  type VirtualAnchorPoint,
} from '@biwork/core';

let nextOverlayId = 0;

@Component({
  selector: 'bw-overlay',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        #rootEl
        class="bw-overlay-root"
        [attr.data-layer]="effectiveLayer()"
        [style.z-index]="stackZIndex()"
        data-open="true"
      >
        @if (shouldRenderBackdrop()) {
          <div
            class="bw-overlay-backdrop"
            [attr.data-backdrop]="effectiveBackdrop()"
            aria-hidden="true"
            (click)="onBackdropClick()"
          ></div>
        }

        @if (isAnchored()) {
          <div
            class="bw-overlay-positioner"
            data-mode="anchored"
            [attr.data-placement]="resolvedPlacement()"
            [style.transform]="anchoredTransform()"
            [style.visibility]="positionReady() ? 'visible' : 'hidden'"
          >
            <div
              #contentEl
              [class]="contentClass()"
              [style.width.px]="matchedWidth()"
            >
              <ng-content />
            </div>
          </div>
        } @else {
          <div
            class="bw-overlay-positioner"
            data-mode="viewport"
            [attr.data-position]="position()"
            [attr.data-edge]="edge() ? 'true' : null"
          >
            <div #contentEl [class]="contentClass()">
              <ng-content />
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class BwOverlayComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly overlayId = `bw-overlay-${++nextOverlayId}`;

  private readonly rootEl = viewChild<ElementRef<HTMLElement>>('rootEl');
  private readonly contentEl = viewChild<ElementRef<HTMLElement>>('contentEl');

  readonly open = model(false);
  readonly position = input<OverlayPosition>('center');
  readonly edge = input(false);
  readonly anchor = input<Element | ElementRef<Element> | VirtualAnchorPoint | null | undefined>(
    undefined,
  );
  readonly placement = input<OverlayPlacement>('bottom-start');
  readonly offset = input(8);
  readonly viewportPadding = input(8);
  readonly flip = input(true);
  readonly shift = input(true);
  readonly matchAnchorWidth = input(false);
  readonly backdrop = input<OverlayBackdrop | undefined>(undefined);
  readonly layer = input<OverlayLayer | undefined>(undefined);
  readonly closeOnBackdropClick = input(true);
  readonly closeOnEscape = input(true);
  readonly lockScroll = input<boolean | undefined>(undefined);
  readonly restoreFocus = input(true);
  readonly portal = input(true);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  readonly closed = output<void>();

  protected readonly coords = signal({ top: 0, left: 0 });
  protected readonly resolvedPlacement = signal<OverlayPlacement>('bottom-start');
  protected readonly matchedWidth = signal<number | null>(null);
  protected readonly positionReady = signal(false);
  protected readonly stackZIndex = signal<number | null>(null);

  protected readonly isAnchored = computed(() => this.anchor() != null);
  protected readonly effectiveBackdrop = computed<OverlayBackdrop>(
    () => this.backdrop() ?? (this.isAnchored() ? 'none' : 'dim'),
  );
  protected readonly effectiveLayer = computed<OverlayLayer>(() => {
    const explicit = this.layer();
    if (explicit) return explicit;
    if (this.isAnchored()) return 'popover';
    return this.effectiveBackdrop() === 'none' ? 'popover' : 'modal';
  });
  protected readonly shouldLockScroll = computed(
    () => this.lockScroll() ?? (!this.isAnchored() && this.effectiveBackdrop() !== 'none'),
  );
  protected readonly shouldRenderBackdrop = computed(
    () => this.effectiveBackdrop() !== 'none',
  );
  protected readonly contentClass = computed(() => cn('bw-overlay-content', this.extraClass()));
  protected readonly anchoredTransform = computed(
    () => `translate3d(${this.coords().left}px, ${this.coords().top}px, 0)`,
  );

  private releaseScrollLock: (() => void) | null = null;
  private triggerEl: HTMLElement | null = null;
  private portaledRoot: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;
  private outsidePointerHandler: ((event: PointerEvent) => void) | null = null;
  private repositionHandler: (() => void) | null = null;

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (!isOpen) {
        this.teardown();
        this.positionReady.set(false);
        return;
      }

      this.setupLifecycle();
    });

    effect(() => {
      const isOpen = this.open();
      const rootRef = this.rootEl();
      if (!isOpen || !rootRef || !this.portal() || typeof document === 'undefined') return;

      const node = rootRef.nativeElement;
      if (node.parentElement !== document.body) {
        document.body.appendChild(node);
        this.portaledRoot = node;
      }
    });

    effect(() => {
      const isOpen = this.open();
      const anchored = this.isAnchored();
      const contentRef = this.contentEl();
      // Read reactive dependencies so changes trigger repositioning
      this.anchor();
      this.placement();
      this.offset();
      this.viewportPadding();
      this.flip();
      this.shift();
      this.matchAnchorWidth();

      if (!isOpen) return;
      if (!anchored) {
        this.positionReady.set(true);
        return;
      }
      if (!contentRef) return;

      queueMicrotask(() => {
        this.updatePosition();
        this.attachPositionObservers();
      });
    });

    this.destroyRef.onDestroy(() => {
      this.teardown();
    });
  }

  protected onBackdropClick(): void {
    if (this.closeOnBackdropClick()) {
      this.close();
    }
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  private resolveAnchor(): Element | VirtualAnchorPoint | null {
    const raw = this.anchor();
    if (!raw) return null;
    if (isVirtualAnchorPoint(raw)) return raw;
    if (raw instanceof ElementRef) return raw.nativeElement;
    return raw;
  }

  private updatePosition(): void {
    const resolved = this.resolveAnchor();
    const content = this.contentEl()?.nativeElement;
    if (!resolved || !content) return;

    const anchorRect = resolveAnchorRect(resolved);
    const width =
      this.matchAnchorWidth() && !isVirtualAnchorPoint(resolved) && anchorRect.width > 0
        ? Math.round(anchorRect.width)
        : null;

    if (width !== null) {
      content.style.width = `${width}px`;
    }
    this.matchedWidth.set(width);

    const overlayRect = content.getBoundingClientRect();
    const result = computeOverlayPosition(
      anchorRect,
      { width: overlayRect.width, height: overlayRect.height },
      {
        placement: this.placement(),
        offset: this.offset(),
        viewportPadding: this.viewportPadding(),
        flip: this.flip(),
        shift: this.shift(),
      },
    );

    this.coords.set({ top: result.top, left: result.left });
    this.resolvedPlacement.set(result.placement);
    this.positionReady.set(true);
  }

  private setupLifecycle(): void {
    if (typeof document === 'undefined') return;

    if (!this.keydownHandler) {
      this.triggerEl =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      this.stackZIndex.set(pushOverlay(this.overlayId, this.effectiveLayer()));

      this.keydownHandler = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.closeOnEscape() && isTopOverlay(this.overlayId)) {
          event.stopPropagation();
          this.close();
        }
      };
      document.addEventListener('keydown', this.keydownHandler);
    }

    if (this.effectiveBackdrop() === 'none' && this.closeOnBackdropClick()) {
      if (!this.outsidePointerHandler) {
        this.outsidePointerHandler = (event: PointerEvent) => {
          if (!this.closeOnBackdropClick() || !isTopOverlay(this.overlayId)) return;
          const target = event.target;
          if (!(target instanceof Node)) return;
          if (this.contentEl()?.nativeElement.contains(target)) return;

          const resolvedAnchor = this.resolveAnchor();
          if (
            resolvedAnchor &&
            !isVirtualAnchorPoint(resolvedAnchor) &&
            resolvedAnchor.contains(target)
          ) {
            return;
          }

          this.close();
        };
        document.addEventListener('pointerdown', this.outsidePointerHandler, true);
      }
    } else if (this.outsidePointerHandler) {
      document.removeEventListener('pointerdown', this.outsidePointerHandler, true);
      this.outsidePointerHandler = null;
    }

    if (this.shouldLockScroll() && !this.releaseScrollLock) {
      this.releaseScrollLock = acquireScrollLock();
    } else if (!this.shouldLockScroll() && this.releaseScrollLock) {
      this.releaseScrollLock();
      this.releaseScrollLock = null;
    }
  }

  private attachPositionObservers(): void {
    if (typeof window === 'undefined') return;
    this.detachPositionObservers();

    this.repositionHandler = () => this.updatePosition();
    window.addEventListener('resize', this.repositionHandler);
    window.addEventListener('scroll', this.repositionHandler, true);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.repositionHandler);
      const anchorEl = this.resolveAnchor();
      if (anchorEl && !isVirtualAnchorPoint(anchorEl)) {
        this.resizeObserver.observe(anchorEl);
      }
      const content = this.contentEl()?.nativeElement;
      if (content) {
        this.resizeObserver.observe(content);
      }
    }
  }

  private detachPositionObservers(): void {
    if (typeof window !== 'undefined' && this.repositionHandler) {
      window.removeEventListener('resize', this.repositionHandler);
      window.removeEventListener('scroll', this.repositionHandler, true);
    }
    this.repositionHandler = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  private teardown(): void {
    this.detachPositionObservers();

    if (this.outsidePointerHandler && typeof document !== 'undefined') {
      document.removeEventListener('pointerdown', this.outsidePointerHandler, true);
      this.outsidePointerHandler = null;
    }

    if (this.keydownHandler && typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = null;
      removeOverlay(this.overlayId);
      this.stackZIndex.set(null);
    }

    if (this.releaseScrollLock) {
      this.releaseScrollLock();
      this.releaseScrollLock = null;
    }

    if (this.portaledRoot) {
      this.portaledRoot.remove();
      this.portaledRoot = null;
    }

    if (this.restoreFocus() && this.triggerEl && this.triggerEl.isConnected) {
      const toFocus = this.triggerEl;
      this.triggerEl = null;
      toFocus.focus();
    } else {
      this.triggerEl = null;
    }
  }
}
