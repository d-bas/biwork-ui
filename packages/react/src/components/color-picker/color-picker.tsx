import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  BIWORK_COLOR_SWATCHES,
  getColorPickerClasses,
  getInputControlClasses,
  getInputFieldClasses,
  getInputFieldDescribedBy,
  hexToRgba,
  hsvToRgb,
  isValidHex,
  normalizeHex,
  rgbToHsv,
  rgbaToHex,
  type BiWorkSize,
  type ColorPickerView,
} from '@biwork/core';
import { Overlay } from '../overlay/index.js';

const VIEW_LABELS: Record<ColorPickerView, string> = {
  swatches: 'Palette',
  spectrum: 'Spectrum',
  sliders: 'RGB',
};

export interface ColorPickerProps extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Enabled views (shows switcher bar when length > 1). */
  views?: ReadonlyArray<ColorPickerView>;
  defaultView?: ColorPickerView;
  swatches?: ReadonlyArray<string>;
  showAlpha?: boolean;
  showInput?: boolean;
  bordered?: boolean;
}

export function ColorPicker({
  value,
  defaultValue = '#3241ff',
  onChange,
  views = ['swatches', 'spectrum', 'sliders'],
  defaultView,
  swatches = BIWORK_COLOR_SWATCHES,
  showAlpha = false,
  showInput = true,
  bordered = true,
  className,
  ...rest
}: ColorPickerProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() => normalizeHex(defaultValue));
  const currentHex = normalizeHex(isControlled ? value : internalValue);

  const [activeView, setActiveView] = useState<ColorPickerView>(defaultView ?? views[0] ?? 'swatches');
  const [hexDraft, setHexDraft] = useState(currentHex);

  const rgba = useMemo(() => hexToRgba(currentHex), [currentHex]);
  const hsv = useMemo(() => rgbToHsv(rgba.r, rgba.g, rgba.b), [rgba]);

  useEffect(() => {
    setHexDraft(currentHex);
  }, [currentHex]);

  const commitHex = (next: string) => {
    const normalized = normalizeHex(next, currentHex);
    if (!isControlled) setInternalValue(normalized);
    onChange?.(normalized);
  };

  const commitHsv = (h: number, s: number, v: number, a = rgba.a) => {
    const rgb = hsvToRgb(h, s, v);
    commitHex(rgbaToHex(rgb.r, rgb.g, rgb.b, a, showAlpha));
  };

  const commitRgb = (r: number, g: number, b: number, a = rgba.a) => {
    commitHex(rgbaToHex(r, g, b, a, showAlpha));
  };

  const spectrumRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const alphaRef = useRef<HTMLDivElement>(null);

  const updateSpectrum = (clientX: number, clientY: number) => {
    const rect = spectrumRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    commitHsv(hsv.h, Math.round(x * 100), Math.round((1 - y) * 100));
  };

  const updateHue = (clientX: number) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    commitHsv(Math.round(x * 360), hsv.s, hsv.v);
  };

  const updateAlpha = (clientX: number) => {
    const rect = alphaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    commitRgb(rgba.r, rgba.g, rgba.b, Math.round(x * 100) / 100);
  };

  const bindDrag =
    (fn: (clientX: number, clientY: number) => void) =>
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      fn(event.clientX, event.clientY);
    };

  const opaqueHex = rgbaToHex(rgba.r, rgba.g, rgba.b, 1, false);

  return (
    <div
      {...rest}
      className={getColorPickerClasses(className)}
      data-bordered={bordered ? 'true' : 'false'}
    >
      {views.length > 1 && (
        <div className="bw-color-picker__tabs" role="tablist">
          {views.map((view) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={activeView === view}
              className="bw-color-picker__tab"
              data-active={activeView === view ? 'true' : undefined}
              onClick={() => setActiveView(view)}
            >
              {VIEW_LABELS[view]}
            </button>
          ))}
        </div>
      )}

      {activeView === 'swatches' && (
        <div className="bw-color-picker__swatches">
          {swatches.map((hex) => {
            const norm = normalizeHex(hex);
            const selected = currentHex.slice(0, 7) === norm.slice(0, 7);
            return (
              <button
                key={hex}
                type="button"
                className="bw-color-picker__swatch"
                style={{ backgroundColor: norm }}
                aria-label={norm}
                title={norm}
                data-selected={selected ? 'true' : undefined}
                onClick={() => commitHex(showAlpha && rgba.a < 1 ? rgbaToHex(...Object.values(hexToRgba(norm)).slice(0, 3) as [number, number, number], rgba.a, true) : norm)}
              />
            );
          })}
        </div>
      )}

      {activeView === 'spectrum' && (
        <>
          <div
            ref={spectrumRef}
            className="bw-color-picker__spectrum"
            style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
            onPointerDown={bindDrag(updateSpectrum)}
            onPointerMove={(e) => {
              if (e.buttons === 1) updateSpectrum(e.clientX, e.clientY);
            }}
          >
            <span
              className="bw-color-picker__spectrum-thumb"
              style={{
                left: `${hsv.s}%`,
                top: `${100 - hsv.v}%`,
                backgroundColor: opaqueHex,
              }}
            />
          </div>

          <div
            ref={hueRef}
            className="bw-color-picker__bar bw-color-picker__bar--hue"
            onPointerDown={bindDrag((x) => updateHue(x))}
            onPointerMove={(e) => {
              if (e.buttons === 1) updateHue(e.clientX);
            }}
          >
            <span
              className="bw-color-picker__bar-thumb"
              style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
            />
          </div>

          {showAlpha && (
            <div
              ref={alphaRef}
              className="bw-color-picker__bar bw-color-picker__checker"
              onPointerDown={bindDrag((x) => updateAlpha(x))}
              onPointerMove={(e) => {
                if (e.buttons === 1) updateAlpha(e.clientX);
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 'inherit',
                  background: `linear-gradient(to right, transparent, ${opaqueHex})`,
                }}
              />
              <span
                className="bw-color-picker__bar-thumb"
                style={{ left: `${rgba.a * 100}%`, backgroundColor: currentHex }}
              />
            </div>
          )}
        </>
      )}

      {activeView === 'sliders' && (
        <div className="bw-color-picker__sliders">
          <div className="bw-color-picker__slider-row">
            <span className="bw-color-picker__channel-label">R</span>
            <input
              type="range"
              min={0}
              max={255}
              value={rgba.r}
              className="bw-color-picker__range"
              onChange={(e) => commitRgb(Number(e.target.value), rgba.g, rgba.b)}
            />
            <span className="bw-color-picker__channel-val">{rgba.r}</span>
          </div>
          <div className="bw-color-picker__slider-row">
            <span className="bw-color-picker__channel-label">G</span>
            <input
              type="range"
              min={0}
              max={255}
              value={rgba.g}
              className="bw-color-picker__range"
              onChange={(e) => commitRgb(rgba.r, Number(e.target.value), rgba.b)}
            />
            <span className="bw-color-picker__channel-val">{rgba.g}</span>
          </div>
          <div className="bw-color-picker__slider-row">
            <span className="bw-color-picker__channel-label">B</span>
            <input
              type="range"
              min={0}
              max={255}
              value={rgba.b}
              className="bw-color-picker__range"
              onChange={(e) => commitRgb(rgba.r, rgba.g, Number(e.target.value))}
            />
            <span className="bw-color-picker__channel-val">{rgba.b}</span>
          </div>
          {showAlpha && (
            <div className="bw-color-picker__slider-row">
              <span className="bw-color-picker__channel-label">A</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(rgba.a * 100)}
                className="bw-color-picker__range"
                onChange={(e) => commitRgb(rgba.r, rgba.g, rgba.b, Number(e.target.value) / 100)}
              />
              <span className="bw-color-picker__channel-val">{Math.round(rgba.a * 100)}%</span>
            </div>
          )}
        </div>
      )}

      {showInput && (
        <div className="bw-color-picker__footer">
          <div className="bw-color-picker__preview bw-color-picker__checker">
            <div className="bw-color-picker__preview-fill" style={{ backgroundColor: currentHex }} />
          </div>
          <input
            type="text"
            className="bw-color-picker__hex-input"
            aria-label="HEX color value"
            value={hexDraft}
            onChange={(e) => {
              const next = e.target.value;
              setHexDraft(next);
              if (isValidHex(next)) commitHex(next);
            }}
            onBlur={() => setHexDraft(currentHex)}
          />
        </div>
      )}
    </div>
  );
}

export interface ColorPickerFieldProps extends Omit<ColorPickerProps, 'bordered' | 'className'> {
  id?: string;
  label?: ReactNode;
  optional?: boolean;
  optionalText?: string;
  required?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  size?: BiWorkSize;
  invalid?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export function ColorPickerField({
  id,
  label,
  optional = false,
  optionalText = 'optional',
  required = false,
  helperText,
  error,
  value,
  defaultValue = '#3241ff',
  onChange,
  size = 'md',
  invalid,
  disabled = false,
  fullWidth = true,
  className,
  ...pickerProps
}: ColorPickerFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const controlRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() => normalizeHex(defaultValue));
  const currentHex = normalizeHex(isControlled ? value : internalValue);

  const hasError = Boolean(error);
  const isInvalid = Boolean(invalid || hasError);
  const ids = getInputFieldDescribedBy(inputId, { hasHelper: Boolean(helperText), hasError });

  const handleChange = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  return (
    <div
      className={getInputFieldClasses(className)}
      data-size={size}
      data-full-width={fullWidth ? 'true' : undefined}
    >
      {label != null && label !== false && (
        <div className="bw-input-field__label-row">
          <label className="bw-input-field__label" htmlFor={ids.inputId}>
            {label}
          </label>
          {required && (
            <span className="bw-input-field__required" aria-hidden="true">
              *
            </span>
          )}
          {optional && !required && (
            <span className="bw-input-field__optional">{optionalText}</span>
          )}
        </div>
      )}

      <div
        ref={controlRef}
        className={getInputControlClasses('bw-select-field__control')}
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        data-open={open ? 'true' : undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
      >
        <span className="bw-color-picker-field__swatch bw-color-picker__checker">
          <div className="bw-color-picker__preview-fill" style={{ backgroundColor: currentHex }} />
        </span>

        <button
          id={ids.inputId}
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-invalid={isInvalid || undefined}
          aria-describedby={ids.describedBy}
          disabled={disabled}
          className="bw-select-field__trigger"
        >
          <span className="bw-select-field__value bw-color-picker-field__hex">{currentHex}</span>
        </button>
      </div>

      {hasError ? (
        <p id={ids.errorId} className="bw-input-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText != null &&
        helperText !== false && (
          <p id={ids.helperId} className="bw-input-field__helper">
            {helperText}
          </p>
        )
      )}

      <Overlay
        open={open}
        onOpenChange={setOpen}
        anchor={controlRef}
        placement="bottom-start"
        offset={4}
        layer="dropdown"
        backdrop="none"
      >
        <div className="bw-color-picker__popover">
          <ColorPicker {...pickerProps} value={currentHex} onChange={handleChange} />
        </div>
      </Overlay>
    </div>
  );
}
