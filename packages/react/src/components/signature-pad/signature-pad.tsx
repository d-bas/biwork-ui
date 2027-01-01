import { type PointerEvent, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { type SignatureStroke, strokesToSvg } from '@biwork/core';
import { Button } from '../button/index.js';

export interface SignaturePadHandle {
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
  toDataURL: (type?: string) => string;
  toSVG: () => string;
}

export interface SignaturePadProps {
  ref?: React.Ref<SignaturePadHandle>;
  width?: number;
  height?: number;
  strokeColor?: string;
  strokeWidth?: number;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string;
  clearLabel?: string;
  undoLabel?: string;
  onChange?: (isEmpty: boolean) => void;
  className?: string;
}

export function SignaturePad({
  ref,
  width = 480,
  height = 160,
  strokeColor = '#111827',
  strokeWidth = 2,
  disabled = false,
  readOnly = false,
  error,
  clearLabel = 'Clear',
  undoLabel = 'Undo',
  onChange,
  className,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [strokes, setStrokes] = useState<SignatureStroke[]>([]);

  const redraw = useCallback(
    (nextStrokes: SignatureStroke[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const stroke of nextStrokes) {
        if (stroke.length === 0) continue;
        if (stroke.length === 1) {
          ctx.beginPath();
          ctx.arc(stroke[0].x, stroke[0].y, strokeWidth / 2, 0, Math.PI * 2);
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
    },
    [height, strokeColor, strokeWidth, width],
  );

  useEffect(() => {
    redraw(strokes);
  }, [redraw, strokes]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / (rect.width || 1)) * width,
      y: ((e.clientY - rect.top) / (rect.height || 1)) * height,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (disabled || readOnly) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    setStrokes((prev) => {
      const next = [...prev, [pt]];
      onChange?.(false);
      return next;
    });
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || disabled || readOnly) return;
    const pt = getPoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return [[pt]];
      const next = prev.slice(0, -1);
      const last = [...prev[prev.length - 1], pt];
      return [...next, last];
    });
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clear = useCallback(() => {
    setStrokes([]);
    onChange?.(true);
  }, [onChange]);

  const undo = useCallback(() => {
    setStrokes((prev) => {
      const next = prev.slice(0, -1);
      onChange?.(next.length === 0);
      return next;
    });
  }, [onChange]);

  useImperativeHandle(ref, () => ({
    clear,
    undo,
    isEmpty: () => strokes.length === 0,
    toDataURL: (type = 'image/png') => canvasRef.current?.toDataURL(type) ?? '',
    toSVG: () => strokesToSvg(strokes, width, height, strokeColor, strokeWidth),
  }));

  const frameClasses = [
    'bw-signature-pad__frame',
    error ? 'bw-signature-pad__frame--error' : '',
    disabled ? 'bw-signature-pad__frame--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className ? `bw-signature-pad ${className}` : 'bw-signature-pad'}>
      <div className={frameClasses}>
        <canvas
          ref={canvasRef}
          className="bw-signature-pad__canvas"
          aria-label="Signature canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>
      <div className="bw-signature-pad__actions">
        <Button size="sm" variant="ghost" disabled={disabled || readOnly || strokes.length === 0} onClick={undo}>
          {undoLabel}
        </Button>
        <Button size="sm" variant="ghost" disabled={disabled || readOnly || strokes.length === 0} onClick={clear}>
          {clearLabel}
        </Button>
      </div>
      {error && <span className="bw-signature-pad__error">{error}</span>}
    </div>
  );
}
