import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  getToastClasses,
  getToastRole,
  toastStore as defaultToastStore,
  type BiWorkSize,
  type ToastAction,
  type ToastPosition,
  type ToastRecord,
  type ToastStore,
  type ToastTone,
  type ToastVariant,
} from '@biwork/core';
import { Button } from '../button/index.js';
import { CloseButton } from '../close-button/index.js';

function DefaultToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'success') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.2 2.4 2.4 4.8-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (tone === 'warning') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path
          d="M12 3.8 21 19.2a1 1 0 0 1-.86 1.5H3.86a1 1 0 0 1-.86-1.5L12 3.8Z"
          strokeLinejoin="round"
        />
        <path d="M12 9.5v4.5M12 17.2h.01" strokeLinecap="round" />
      </svg>
    );
  }
  if (tone === 'error') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5M12 16h.01" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
    </svg>
  );
}

export function useToastStore(store: ToastStore = defaultToastStore): ToastRecord[] {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

export interface ToastProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  tone?: ToastTone;
  variant?: ToastVariant;
  size?: BiWorkSize;
  title?: ReactNode;
  description?: ReactNode;
  timestamp?: string;
  icon?: ReactNode;
  hideIcon?: boolean;
  loading?: boolean;
  /** Auto-hide duration in ms (`0` disables auto-hide). */
  duration?: number;
  /** Displays the circular countdown ring on `CloseButton`. */
  showTimer?: boolean;
  /** Displays a linear countdown progress bar along the bottom edge. */
  showProgressBar?: boolean;
  /** Shows the dismiss `CloseButton` (forced `false` when `requireAction` is `true`). */
  closable?: boolean;
  /** Forces user confirmation via action buttons: hides `CloseButton` and disables auto-hide. */
  requireAction?: boolean;
  /** Structured action buttons rendered below the message. */
  actions?: ToastAction[];
  /** Custom action content rendered after `actions`. */
  children?: ReactNode;
  closeLabel?: string;
  /** Called when the user clicks the dismiss button. */
  onClose?: () => void;
  /** Called when the auto-hide countdown completes. */
  onTimeout?: () => void;
  /** Forces timer pause (hover/focus pauses automatically as well). */
  paused?: boolean;
  /** Optional static remaining percentage (`0..100`) for previewing timer rings. */
  timerProgress?: number;
}

export function Toast({
  tone = 'info',
  variant = 'surface',
  size = 'md',
  title,
  description,
  timestamp,
  icon,
  hideIcon = false,
  loading = false,
  duration = 0,
  showTimer = false,
  showProgressBar = false,
  closable = true,
  requireAction = false,
  actions,
  children,
  closeLabel = 'Dismiss notification',
  onClose,
  onTimeout,
  paused: pausedProp = false,
  timerProgress,
  role,
  className,
  style,
  ...rest
}: ToastProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const timeoutFiredRef = useRef(false);

  const effectiveDuration = requireAction ? 0 : duration;
  const effectiveClosable = requireAction ? false : closable;
  const isPaused = pausedProp || hovered || focused;
  const hasAnimatedRing =
    effectiveClosable && showTimer && effectiveDuration > 0 && timerProgress === undefined;
  const hasBottomBar = showProgressBar && effectiveDuration > 0;

  const fireTimeout = () => {
    if (timeoutFiredRef.current || effectiveDuration <= 0) return;
    timeoutFiredRef.current = true;
    onTimeout?.();
  };

  // Fallback JS timer when auto-hide is enabled without animated CloseButton ring or bar.
  useEffect(() => {
    if (effectiveDuration <= 0 || hasAnimatedRing || hasBottomBar || !onTimeout || isPaused) {
      return;
    }
    const id = window.setTimeout(fireTimeout, effectiveDuration);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveDuration, hasAnimatedRing, hasBottomBar, isPaused]);

  const mergedStyle: CSSProperties | undefined =
    effectiveDuration > 0
      ? ({ ...style, '--bw-toast-duration': `${effectiveDuration}ms` } as CSSProperties)
      : style;

  const hasActions = Boolean((actions && actions.length > 0) || children);

  return (
    <div
      {...rest}
      role={role ?? getToastRole(tone)}
      aria-live={tone === 'error' || tone === 'warning' ? 'assertive' : 'polite'}
      className={getToastClasses(className)}
      style={mergedStyle}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      data-paused={isPaused ? 'true' : undefined}
      onMouseEnter={(e) => {
        setHovered(true);
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        rest.onMouseLeave?.(e);
      }}
      onFocus={(e) => {
        setFocused(true);
        rest.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        rest.onBlur?.(e);
      }}
    >
      {!hideIcon && (
        <span className="bw-toast__icon" aria-hidden="true">
          {loading ? (
            <span className="bw-toast__spinner" />
          ) : (
            (icon ?? <DefaultToastIcon tone={tone} />)
          )}
        </span>
      )}

      <div className="bw-toast__body">
        {(title != null || timestamp) && (
          <div className="bw-toast__header">
            {title != null && title !== false && <div className="bw-toast__title">{title}</div>}
            {timestamp && <span className="bw-toast__time">{timestamp}</span>}
          </div>
        )}
        {description != null && description !== false && (
          <div className="bw-toast__description">{description}</div>
        )}
        {hasActions && (
          <div className="bw-toast__actions">
            {actions?.map((action, idx) => (
              <Button
                key={action.id ?? `${action.label}-${idx}`}
                size="sm"
                variant={action.variant ?? (idx === 0 ? 'primary' : 'secondary')}
                onClick={() => {
                  action.onClick?.();
                  if (action.closeOnClick !== false) {
                    onClose?.();
                  }
                }}
              >
                {action.label}
              </Button>
            ))}
            {children}
          </div>
        )}
      </div>

      {effectiveClosable && (
        <CloseButton
          className="bw-toast__close"
          size="sm"
          tone={variant === 'solid' ? 'inherit' : 'neutral'}
          label={closeLabel}
          duration={hasAnimatedRing ? effectiveDuration : undefined}
          progress={showTimer && timerProgress !== undefined ? timerProgress : undefined}
          paused={isPaused}
          onCountdownComplete={hasAnimatedRing ? fireTimeout : undefined}
          onClick={onClose}
        />
      )}

      {hasBottomBar && (
        <div className="bw-toast__progress" aria-hidden="true">
          <div
            className="bw-toast__progress-bar"
            onAnimationEnd={!hasAnimatedRing ? fireTimeout : undefined}
          />
        </div>
      )}
    </div>
  );
}

export interface ToasterProps {
  store?: ToastStore;
  position?: ToastPosition;
  /** Maximum simultaneously visible floating toasts (default `5`). */
  maxVisible?: number;
  portal?: boolean;
  className?: string;
}

export function Toaster({
  store = defaultToastStore,
  position = 'top-right',
  maxVisible = 5,
  portal = true,
  className,
}: ToasterProps) {
  const items = useToastStore(store);
  const visible = items.filter((t) => t.visible).slice(0, maxVisible);

  if (visible.length === 0) return null;

  const content = (
    <div
      className={`bw-toaster ${className ?? ''}`.trim()}
      data-position={position}
      aria-label="Notifications"
    >
      {visible.map((record) => (
        <Toast
          key={record.id}
          tone={record.tone}
          variant={record.variant}
          size={record.size}
          title={record.title}
          description={record.description}
          loading={record.loading}
          duration={record.duration}
          showTimer={record.showTimer}
          showProgressBar={record.showProgressBar}
          closable={record.closable}
          requireAction={record.requireAction}
          actions={record.actions}
          onClose={() => store.dismiss(record.id)}
          // Auto-hide moves the toast to ToastManager as unread rather than losing it.
          onTimeout={() => store.hide(record.id)}
        />
      ))}
    </div>
  );

  if (portal && typeof document !== 'undefined') {
    return createPortal(content, document.body);
  }
  return content;
}
