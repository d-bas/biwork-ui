import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type SignatureStroke, strokesToSvg } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';

@Component({
  selector: 'bw-signature-pad',
  standalone: true,
  imports: [BwButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-signature-pad">
      <div
        [class]="
          'bw-signature-pad__frame' +
          (error() ? ' bw-signature-pad__frame--error' : '') +
          (disabled() ? ' bw-signature-pad__frame--disabled' : '')
        "
      >
        <canvas
          #sigCanvas
          class="bw-signature-pad__canvas"
          aria-label="Signature canvas"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp()"
          (pointerleave)="onPointerUp()"
        ></canvas>
      </div>
      <div class="bw-signature-pad__actions">
        <bw-button
          size="sm"
          variant="ghost"
          [disabled]="disabled() || readOnly() || strokes().length === 0"
          (click)="undo()"
        >
          {{ undoLabel() }}
        </bw-button>
        <bw-button
          size="sm"
          variant="ghost"
          [disabled]="disabled() || readOnly() || strokes().length === 0"
          (click)="clear()"
        >
          {{ clearLabel() }}
        </bw-button>
      </div>
      @if (error()) {
        <span class="bw-signature-pad__error">{{ error() }}</span>
      }
    </div>
  `,
})
export class BwSignaturePadComponent implements AfterViewInit {
  readonly width = input<number>(480);
  readonly height = input<number>(160);
  readonly strokeColor = input<string>('#111827');
  readonly strokeWidth = input<number>(2);
  readonly disabled = input<boolean>(false);
  readonly readOnly = input<boolean>(false);
  readonly error = input<string | undefined>(undefined);
  readonly clearLabel = input<string>('Clear');
  readonly undoLabel = input<string>('Undo');
  readonly emptyChange = output<boolean>();

  protected readonly strokes = signal<SignatureStroke[]>([]);
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('sigCanvas');
  private drawing = false;

  ngAfterViewInit(): void {
    this.redraw();
  }

  private getPoint(event: PointerEvent) {
    const canvas = this.canvasRef()!.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / (rect.width || 1)) * this.width(),
      y: ((event.clientY - rect.top) / (rect.height || 1)) * this.height(),
    };
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.disabled() || this.readOnly()) return;
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    this.drawing = true;
    const pt = this.getPoint(event);
    this.strokes.update((prev) => [...prev, [pt]]);
    this.emptyChange.emit(false);
    this.redraw();
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.drawing || this.disabled() || this.readOnly()) return;
    const pt = this.getPoint(event);
    this.strokes.update((prev) => {
      if (prev.length === 0) return [[pt]];
      return [...prev.slice(0, -1), [...prev[prev.length - 1], pt]];
    });
    this.redraw();
  }

  protected onPointerUp(): void {
    this.drawing = false;
  }

  clear(): void {
    this.strokes.set([]);
    this.emptyChange.emit(true);
    this.redraw();
  }

  undo(): void {
    this.strokes.update((prev) => prev.slice(0, -1));
    this.emptyChange.emit(this.strokes().length === 0);
    this.redraw();
  }

  isEmpty(): boolean {
    return this.strokes().length === 0;
  }

  toDataURL(type = 'image/png'): string {
    return this.canvasRef()?.nativeElement.toDataURL(type) ?? '';
  }

  toSVG(): string {
    return strokesToSvg(
      this.strokes(),
      this.width(),
      this.height(),
      this.strokeColor(),
      this.strokeWidth(),
    );
  }

  private redraw(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = this.width();
    const h = this.height();
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = this.strokeColor();
    ctx.fillStyle = this.strokeColor();
    ctx.lineWidth = this.strokeWidth();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of this.strokes()) {
      if (stroke.length === 0) continue;
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0].x, stroke[0].y, this.strokeWidth() / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i += 1) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    }
  }
}
