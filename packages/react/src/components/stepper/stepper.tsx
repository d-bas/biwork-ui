import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  getStepClasses,
  getStepperClasses,
  resolveStepStatus,
  type BiWorkSize,
  type StepperOrientation,
  type StepStatus,
} from '@biwork/core';

interface StepperContextValue {
  activeStep: number;
  orientation: StepperOrientation;
  showNumbers: boolean;
  showCheckOnComplete: boolean;
  clickable: boolean;
  onStepChange?: (index: number) => void;
}

const StepperContext = createContext<StepperContextValue>({
  activeStep: 0,
  orientation: 'horizontal',
  showNumbers: true,
  showCheckOnComplete: true,
  clickable: false,
});

export interface StepperProps extends Omit<ComponentPropsWithRef<'ol'>, 'onChange'> {
  /** Zero-based active step index. */
  activeStep?: number;
  orientation?: StepperOrientation;
  size?: BiWorkSize;
  /** Display 1-based step numbers inside step circles (`true` by default). */
  showNumbers?: boolean;
  /** Replace number with a checkmark when status is `"completed"` (`true` by default). */
  showCheckOnComplete?: boolean;
  /** Allow clicking steps to navigate. */
  clickable?: boolean;
  onStepChange?: (stepIndex: number) => void;
  children?: ReactNode;
}

export function Stepper({
  activeStep = 0,
  orientation = 'horizontal',
  size = 'md',
  showNumbers = true,
  showCheckOnComplete = true,
  clickable = false,
  onStepChange,
  className,
  children,
  ...rest
}: StepperProps) {
  const items = Children.toArray(children).map((child, idx) =>
    isValidElement<StepProps>(child) ? cloneElement(child as ReactElement<StepProps>, { index: idx }) : child,
  );

  return (
    <StepperContext.Provider
      value={{ activeStep, orientation, showNumbers, showCheckOnComplete, clickable, onStepChange }}
    >
      <ol
        {...rest}
        className={getStepperClasses(className)}
        data-orientation={orientation}
        data-size={size}
      >
        {items}
      </ol>
    </StepperContext.Provider>
  );
}

export interface StepProps extends Omit<ComponentPropsWithRef<'li'>, 'title'> {
  /** Automatically assigned by `Stepper` (0-based). */
  index?: number;
  title: ReactNode;
  description?: ReactNode;
  /** Explicit status override (`pending | active | completed | warning | error`). */
  status?: StepStatus;
  /** Custom icon rendered inside the step circle instead of number/dot. */
  icon?: ReactNode;
  disabled?: boolean;
}

export function Step({
  index = 0,
  title,
  description,
  status,
  icon,
  disabled = false,
  className,
  ...rest
}: StepProps) {
  const ctx = useContext(StepperContext);
  const resolvedStatus = resolveStepStatus(index, ctx.activeStep, status);
  const isClickable = ctx.clickable && !disabled;

  const renderIndicatorContent = () => {
    if (icon != null && icon !== false) {
      return icon;
    }
    if (resolvedStatus === 'completed' && ctx.showCheckOnComplete) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (resolvedStatus === 'error') {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
          <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (resolvedStatus === 'warning') {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 7v6M12 17h.01" strokeLinecap="round" />
        </svg>
      );
    }
    if (ctx.showNumbers) {
      return index + 1;
    }
    return <span className="bw-step__dot" aria-hidden="true" />;
  };

  return (
    <li
      {...rest}
      className={getStepClasses(className)}
      data-status={resolvedStatus}
      aria-current={resolvedStatus === 'active' ? 'step' : undefined}
    >
      <div className="bw-step__track">
        <button
          type="button"
          className="bw-step__trigger"
          data-clickable={isClickable ? 'true' : undefined}
          disabled={disabled || !ctx.clickable}
          onClick={() => isClickable && ctx.onStepChange?.(index)}
        >
          <span className="bw-step__indicator">{renderIndicatorContent()}</span>
          {ctx.orientation === 'horizontal' && (
            <span className="bw-step__content">
              <span className="bw-step__title">{title}</span>
              {description != null && description !== false && (
                <span className="bw-step__description">{description}</span>
              )}
            </span>
          )}
        </button>
        <span className="bw-step__connector bw-step__connector--v" aria-hidden="true" />
      </div>

      {ctx.orientation === 'vertical' && (
        <div className="bw-step__content">
          <span className="bw-step__title">{title}</span>
          {description != null && description !== false && (
            <span className="bw-step__description">{description}</span>
          )}
        </div>
      )}

      <span className="bw-step__connector bw-step__connector--h" aria-hidden="true" />
    </li>
  );
}
