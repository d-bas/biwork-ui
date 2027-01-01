import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  generateQrMatrix,
  type QrErrorCorrectionLevel,
  qrMatrixToSvgPath,
} from '@biwork/core';

@Component({
  selector: 'bw-qr-code',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-qr-code">
      <svg
        class="bw-qr-code__svg"
        [attr.width]="size()"
        [attr.height]="size()"
        [attr.viewBox]="'0 0 ' + viewData().viewBoxSize + ' ' + viewData().viewBoxSize"
        role="img"
        [attr.aria-label]="caption() || 'QR code for ' + value()"
        shape-rendering="crispEdges"
      >
        <rect
          [attr.width]="viewData().viewBoxSize"
          [attr.height]="viewData().viewBoxSize"
          [attr.fill]="bgColor()"
        />
        <path [attr.d]="viewData().path" [attr.fill]="fgColor()" />
      </svg>
      @if (caption()) {
        <span class="bw-qr-code__caption">{{ caption() }}</span>
      }
    </div>
  `,
})
export class BwQrCodeComponent {
  readonly value = input.required<string>();
  readonly size = input<number>(160);
  readonly level = input<QrErrorCorrectionLevel>('M');
  readonly fgColor = input<string>('var(--bw-color-text-primary, #111827)');
  readonly bgColor = input<string>('var(--bw-color-surface, #ffffff)');
  readonly caption = input<string | undefined>(undefined);

  protected readonly viewData = computed(() => {
    const matrix = generateQrMatrix(this.value(), this.level());
    const margin = 2;
    return {
      viewBoxSize: matrix.size + margin * 2,
      path: qrMatrixToSvgPath(matrix, margin),
    };
  });
}
