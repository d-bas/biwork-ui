import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  getCommandClasses,
  getCommandItemClasses,
  matchesCommandQuery,
  type CommandItemVariant,
  type OverlayBackdrop,
} from '@biwork/core';
import { Card } from '../card/index.js';
import { CloseButton } from '../close-button/index.js';
import { Divider } from '../divider/index.js';
import { Kbd, KbdGroup } from '../kbd/index.js';
import { Overlay } from '../overlay/index.js';

function extractNodeText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join(' ');
  if (typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return extractNodeText(props?.children);
  }
  return '';
}

interface CommandItemMeta {
  id: string;
  groupId: string | null;
  disabled: boolean;
  visible: boolean;
}

interface CommandContextValue {
  query: string;
  setQuery: (next: string) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  shouldFilter: boolean;
  listRef: React.RefObject<HTMLDivElement | null>;
  registerItem: (meta: CommandItemMeta) => () => void;
  visibleCount: number;
  visibleCountInGroup: (groupId: string) => number;
  onItemExecuted?: () => void;
}

const CommandContext = createContext<CommandContextValue | null>(null);
const CommandGroupContext = createContext<string | null>(null);

export interface CommandProps extends ComponentPropsWithRef<'div'> {
  /** Controlled search query. */
  value?: string;
  /** Uncontrolled initial search query. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Automatically filters declarative `CommandItem` children (default `true`). */
  shouldFilter?: boolean;
  /** Optional callback triggered after an item is executed (used by `CommandDialog` to close). */
  onExecute?: () => void;
  children?: ReactNode;
}

export function Command({
  value,
  defaultValue = '',
  onValueChange,
  shouldFilter = true,
  onExecute,
  className,
  children,
  ...rest
}: CommandProps) {
  const [internalQuery, setInternalQuery] = useState(defaultValue);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [itemsMap, setItemsMap] = useState<Record<string, CommandItemMeta>>({});
  const listRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const query = isControlled ? value : internalQuery;

  const setQuery = useCallback(
    (next: string) => {
      if (!isControlled) setInternalQuery(next);
      onValueChange?.(next);
      setActiveId(null);
    },
    [isControlled, onValueChange],
  );

  const registerItem = useCallback((meta: CommandItemMeta) => {
    setItemsMap((prev) => {
      const existing = prev[meta.id];
      if (
        existing &&
        existing.visible === meta.visible &&
        existing.disabled === meta.disabled &&
        existing.groupId === meta.groupId
      ) {
        return prev;
      }
      return { ...prev, [meta.id]: meta };
    });

    return () => {
      setItemsMap((prev) => {
        if (!(meta.id in prev)) return prev;
        const next = { ...prev };
        delete next[meta.id];
        return next;
      });
    };
  }, []);

  const visibleCount = useMemo(
    () => Object.values(itemsMap).filter((item) => item.visible).length,
    [itemsMap],
  );

  const visibleCountInGroup = useCallback(
    (groupId: string) =>
      Object.values(itemsMap).filter((item) => item.groupId === groupId && item.visible).length,
    [itemsMap],
  );

  // Keep an active highlight on the first visible enabled item when filtering changes.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const enabled = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[data-bw-command-item]:not(:disabled)'),
    );
    if (enabled.length === 0) {
      setActiveId(null);
      return;
    }
    const stillValid = activeId
      ? enabled.some((el) => el.dataset.bwCommandId === activeId)
      : false;
    if (!stillValid) {
      setActiveId(enabled[0]!.dataset.bwCommandId ?? null);
    }
  }, [query, itemsMap, activeId]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = listRef.current;
    if (!list) return;

    const enabled = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[data-bw-command-item]:not(:disabled)'),
    );
    if (enabled.length === 0) return;

    const currentIdx = activeId
      ? enabled.findIndex((el) => el.dataset.bwCommandId === activeId)
      : -1;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const dir = event.key === 'ArrowDown' ? 1 : -1;
      const nextIdx =
        currentIdx === -1
          ? dir === 1
            ? 0
            : enabled.length - 1
          : (currentIdx + dir + enabled.length) % enabled.length;
      const target = enabled[nextIdx]!;
      setActiveId(target.dataset.bwCommandId ?? null);
      target.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Home' && event.target instanceof HTMLInputElement === false) {
      event.preventDefault();
      const target = enabled[0]!;
      setActiveId(target.dataset.bwCommandId ?? null);
      target.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'End' && event.target instanceof HTMLInputElement === false) {
      event.preventDefault();
      const target = enabled[enabled.length - 1]!;
      setActiveId(target.dataset.bwCommandId ?? null);
      target.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      const target = currentIdx >= 0 ? enabled[currentIdx] : enabled[0];
      if (target) {
        event.preventDefault();
        target.click();
      }
    }
  };

  const ctxValue = useMemo<CommandContextValue>(
    () => ({
      query,
      setQuery,
      activeId,
      setActiveId,
      shouldFilter,
      listRef,
      registerItem,
      visibleCount,
      visibleCountInGroup,
      onItemExecuted: onExecute,
    }),
    [
      query,
      setQuery,
      activeId,
      shouldFilter,
      registerItem,
      visibleCount,
      visibleCountInGroup,
      onExecute,
    ],
  );

  return (
    <CommandContext.Provider value={ctxValue}>
      <div
        {...rest}
        className={getCommandClasses(className)}
        onKeyDown={(e) => {
          rest.onKeyDown?.(e);
          if (!e.defaultPrevented) handleKeyDown(e);
        }}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
}

export interface CommandInputProps
  extends Omit<ComponentPropsWithRef<'input'>, 'value' | 'onChange'> {
  placeholder?: string;
  clearable?: boolean;
}

export function CommandInput({
  placeholder = 'Type a command or search...',
  clearable = true,
  className,
  ...rest
}: CommandInputProps) {
  const ctx = useContext(CommandContext);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bw-command__input-wrap">
      <span className="bw-command__search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
      </span>

      <input
        {...rest}
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={ctx?.query ?? ''}
        className={`bw-command__input ${className ?? ''}`.trim()}
        onChange={(e) => ctx?.setQuery(e.target.value)}
      />

      {clearable && ctx?.query && (
        <CloseButton
          size="sm"
          label="Clear search"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            ctx.setQuery('');
            inputRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}

export function CommandList({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'div'>) {
  const ctx = useContext(CommandContext);

  return (
    <div
      {...rest}
      ref={ctx?.listRef}
      role="listbox"
      className={`bw-command__list ${className ?? ''}`.trim()}
    >
      {children}
    </div>
  );
}

export interface CommandGroupProps extends ComponentPropsWithRef<'div'> {
  heading?: ReactNode;
  children?: ReactNode;
}

export function CommandGroup({
  heading,
  className,
  children,
  ...rest
}: CommandGroupProps) {
  const ctx = useContext(CommandContext);
  const groupId = useId();
  const count = ctx ? ctx.visibleCountInGroup(groupId) : 1;
  const hidden = Boolean(ctx?.shouldFilter && ctx.query.trim() && count === 0);

  return (
    <CommandGroupContext.Provider value={groupId}>
      <div
        {...rest}
        role="group"
        hidden={hidden || undefined}
        className={`bw-command__group ${className ?? ''}`.trim()}
      >
        {heading != null && heading !== false && (
          <div className="bw-command__group-heading">{heading}</div>
        )}
        {children}
      </div>
    </CommandGroupContext.Provider>
  );
}

export interface CommandItemProps extends Omit<ComponentPropsWithRef<'button'>, 'onSelect'> {
  /** Explicit searchable label (defaults to text extracted from `children` + `description`). */
  value?: string;
  description?: ReactNode;
  icon?: ReactNode;
  end?: ReactNode;
  shortcut?: string;
  keywords?: string[];
  variant?: CommandItemVariant;
  closeOnSelect?: boolean;
  onSelect?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export function CommandItem({
  value,
  description,
  icon,
  end,
  shortcut,
  keywords,
  variant = 'default',
  disabled = false,
  closeOnSelect = true,
  onSelect,
  onClick,
  className,
  children,
  ...rest
}: CommandItemProps) {
  const ctx = useContext(CommandContext);
  const groupId = useContext(CommandGroupContext);
  const id = useId();

  const searchText = useMemo(() => {
    if (value) return value;
    return `${extractNodeText(children)} ${extractNodeText(description)}`.trim();
  }, [value, children, description]);

  const visible = !ctx?.shouldFilter || matchesCommandQuery(ctx.query, searchText, keywords);

  useEffect(() => {
    if (!ctx) return;
    return ctx.registerItem({ id, groupId, disabled, visible });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx?.registerItem, id, groupId, disabled, visible]);

  if (!visible) return null;

  const isActive = ctx?.activeId === id;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    onSelect?.(event);
    onClick?.(event);
    if (closeOnSelect) ctx?.onItemExecuted?.();
  };

  return (
    <button
      {...rest}
      type="button"
      role="option"
      aria-selected={isActive}
      disabled={disabled}
      data-bw-command-item=""
      data-bw-command-id={id}
      data-active={isActive ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-variant={variant}
      className={getCommandItemClasses(className)}
      onMouseEnter={() => {
        if (!disabled) ctx?.setActiveId(id);
      }}
      onClick={handleClick}
    >
      {icon != null && icon !== false && <span className="bw-command__icon">{icon}</span>}
      <span className="bw-command__body">
        <span className="bw-command__label">{children}</span>
        {description != null && description !== false && (
          <span className="bw-command__description">{description}</span>
        )}
      </span>
      {end != null && end !== false && <span className="bw-command__end">{end}</span>}
      {shortcut && (
        <KbdGroup
          className="bw-command__shortcut"
          shortcut={shortcut}
          size="xs"
          variant="subtle"
        />
      )}
    </button>
  );
}

export function CommandSeparator({ className, ...rest }: ComponentPropsWithRef<'hr'>) {
  const ctx = useContext(CommandContext);
  if (ctx?.shouldFilter && ctx.query.trim()) return null;
  return <Divider {...rest} className={`bw-command__separator ${className ?? ''}`.trim()} />;
}

export function CommandEmpty({
  className,
  children = 'No commands found.',
  ...rest
}: ComponentPropsWithRef<'div'>) {
  const ctx = useContext(CommandContext);
  if (ctx && ctx.visibleCount > 0) return null;
  return (
    <div {...rest} className={`bw-command__empty ${className ?? ''}`.trim()}>
      {children}
    </div>
  );
}

export function CommandFooter({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<'div'>) {
  return (
    <div {...rest} className={`bw-command__footer ${className ?? ''}`.trim()}>
      {children ?? (
        <span className="bw-command__hints">
          <span className="bw-command__hint">
            <Kbd size="xs" variant="default">↑</Kbd>
            <Kbd size="xs" variant="default">↓</Kbd>
            <span>Navigate</span>
          </span>
          <span className="bw-command__hint">
            <Kbd size="xs" variant="default">↵</Kbd>
            <span>Select</span>
          </span>
          <span className="bw-command__hint">
            <Kbd size="xs" variant="default">Esc</Kbd>
            <span>Close</span>
          </span>
        </span>
      )}
    </div>
  );
}

export interface CommandDialogProps extends Omit<CommandProps, 'onExecute'> {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  backdrop?: OverlayBackdrop;
  /** Closes automatically when a command item is executed (default `true`). */
  closeOnSelect?: boolean;
  /** Enables global `Ctrl+K` / `⌘+K` toggle shortcut when mounted. */
  bindGlobalShortcut?: boolean;
}

export function CommandDialog({
  open,
  onOpenChange,
  backdrop = 'dim-glass',
  closeOnSelect = true,
  bindGlobalShortcut = false,
  className,
  children,
  ...commandProps
}: CommandDialogProps) {
  useEffect(() => {
    if (!bindGlobalShortcut || !onOpenChange) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bindGlobalShortcut, onOpenChange, open]);

  return (
    <Overlay
      open={open}
      onOpenChange={onOpenChange}
      position="center"
      backdrop={backdrop}
      layer="modal"
      closeOnBackdropClick
      closeOnEscape
    >
      <Card variant="dialog" padding="none">
        <Command
          {...commandProps}
          className={`bw-command--dialog ${className ?? ''}`.trim()}
          onExecute={closeOnSelect ? () => onOpenChange?.(false) : undefined}
        >
          {children}
        </Command>
      </Card>
    </Overlay>
  );
}
