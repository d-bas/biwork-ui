import { useMemo } from 'react';
import {
  generateQrMatrix,
  type QrErrorCorrectionLevel,
  qrMatrixToSvgPath,
} from '@biwork/core';

export interface QrCodeProps {
  value: string;
  size?: number;
  level?: QrErrorCorrectionLevel;
  fgColor?: string;
  bgColor?: string;
  caption?: string;
  className?: string;
}

export function QrCode({
  value,
  size = 160,
  level = 'M',
  fgColor = 'var(--bw-color-text-primary, #111827)',
  bgColor = 'var(--bw-color-surface, #ffffff)',
  caption,
  className,
}: QrCodeProps) {
  const { viewBoxSize, path } = useMemo(() => {
    const matrix = generateQrMatrix(value, level);
    const margin = 2;
    return {
      viewBoxSize: matrix.size + margin * 2,
      path: qrMatrixToSvgPath(matrix, margin),
    };
  }, [value, level]);

  return (
    <div className={className ? `bw-qr-code ${className}` : 'bw-qr-code'}>
      <svg
        className="bw-qr-code__svg"
        width={size}
        height={size}
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        role="img"
        aria-label={caption ?? `QR code for ${value}`}
        shapeRendering="crispEdges"
      >
        <rect width={viewBoxSize} height={viewBoxSize} fill={bgColor} />
        <path d={path} fill={fgColor} />
      </svg>
      {caption && <span className="bw-qr-code__caption">{caption}</span>}
    </div>
  );
}
