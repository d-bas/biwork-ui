import {
  Children,
  useEffect,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import {
  getAvatarClasses,
  getAvatarGroupClasses,
  getAvatarInitials,
  type AvatarColor,
  type AvatarShape,
  type AvatarSize,
  type AvatarStatus,
} from '@biwork/core';

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'color'> {
  /** Image URL. Falls back to `name` initials, `fallback`, or default user icon on error. */
  src?: string;
  /** Accessible alternative text for the image. */
  alt?: string;
  /** Full name used to generate initials fallback and default `aria-label`. */
  name?: string;
  /** Custom fallback node (e.g. an `<Icon />`). */
  fallback?: ReactNode;
  size?: AvatarSize;
  shape?: AvatarShape;
  color?: AvatarColor;
  /** Optional presence status dot in the bottom-right corner. */
  status?: AvatarStatus;
}

export function Avatar({
  src,
  alt,
  name,
  fallback,
  size = 'md',
  shape = 'circle',
  color = 'primary',
  status,
  className,
  ...rest
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !imgFailed;
  const initials = getAvatarInitials(name);
  const label = alt ?? name;

  return (
    <span
      {...rest}
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : label}
      className={getAvatarClasses(className)}
      data-size={size}
      data-shape={shape}
      data-color={color}
    >
      <span className="bw-avatar__media">
        {showImage ? (
          <img
            src={src}
            alt={label ?? ''}
            className="bw-avatar__img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="bw-avatar__fallback" aria-hidden="true">
            {fallback ??
              (initials || (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="4" />
                  <path
                    d="M5 20a7 7 0 0 1 14 0"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ))}
          </span>
        )}
      </span>
      {status && (
        <span
          className="bw-avatar__status"
          data-status={status}
          aria-label={status}
        />
      )}
    </span>
  );
}

export interface AvatarGroupProps extends ComponentPropsWithRef<'div'> {
  /** Maximum number of visible avatars before rendering a `+N` overflow badge. */
  max?: number;
  size?: AvatarSize;
  shape?: AvatarShape;
}

export function AvatarGroup({
  max,
  size = 'md',
  shape = 'circle',
  className,
  children,
  ...rest
}: AvatarGroupProps) {
  const items = Children.toArray(children);
  const visible = max !== undefined && items.length > max ? items.slice(0, max) : items;
  const overflow = max !== undefined && items.length > max ? items.length - max : 0;

  return (
    <div
      {...rest}
      role="group"
      className={getAvatarGroupClasses(className)}
      data-size={size}
    >
      {visible}
      {overflow > 0 && (
        <Avatar
          size={size}
          shape={shape}
          color="neutral"
          fallback={`+${overflow}`}
          aria-label={`${overflow} more`}
        />
      )}
    </div>
  );
}
