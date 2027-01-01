import { useState } from 'react';
import {
  formatToastTime,
  getToastManagerClasses,
  toastStore as defaultToastStore,
  type BiWorkSize,
  type ToastStore,
} from '@biwork/core';
import { Badge, BadgeAnchor } from '../badge/index.js';
import { Button } from '../button/index.js';
import { Divider } from '../divider/index.js';
import { Popover } from '../popover/index.js';
import { Toast, useToastStore } from '../toast/index.js';

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        d="M10 5a2 2 0 1 1 4 0 7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 17v1a3 3 0 0 0 6 0v-1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface ToastManagerProps {
  store?: ToastStore;
  size?: BiWorkSize;
  title?: string;
  emptyText?: string;
  className?: string;
}

export function ToastManager({
  store = defaultToastStore,
  size = 'md',
  title = 'Notifications',
  emptyText = 'You are all caught up.',
  className,
}: ToastManagerProps) {
  const [open, setOpen] = useState(false);
  const items = useToastStore(store);
  const unreadCount = items.filter((t) => !t.read).length;

  return (
    <div className={getToastManagerClasses(className)}>
      <Popover
        open={open}
        onOpenChange={setOpen}
        placement="bottom-end"
        padding="none"
        width="25rem"
        trigger={
          <BadgeAnchor content={unreadCount} color="error" position="top-right">
            <Button
              variant="secondary"
              size={size}
              iconOnly
              className="bw-toast-manager__trigger"
              aria-label={`${title} (${unreadCount} unread)`}
            >
              <BellIcon />
            </Button>
          </BadgeAnchor>
        }
      >
        <div className="bw-toast-manager__panel">
          <div className="bw-toast-manager__header">
            <span className="bw-toast-manager__title">
              <span>{title}</span>
              {unreadCount > 0 && (
                <Badge size="sm" color="primary" variant="soft" shape="pill">
                  {unreadCount}
                </Badge>
              )}
            </span>

            <span className="bw-toast-manager__header-actions">
              {unreadCount > 0 && (
                <Button size="sm" variant="ghost" onClick={() => store.markAllRead()}>
                  Mark read
                </Button>
              )}
              {items.some((t) => !t.requireAction) && (
                <Button size="sm" variant="ghost" onClick={() => store.clearDismissible()}>
                  Clear
                </Button>
              )}
            </span>
          </div>

          <Divider />

          <div className="bw-toast-manager__list">
            {items.length === 0 ? (
              <div className="bw-toast-manager__empty">{emptyText}</div>
            ) : (
              items.map((record) => (
                <div
                  key={record.id}
                  className="bw-toast-manager__item"
                  onClick={() => {
                    if (!record.read && !record.requireAction) {
                      store.markRead(record.id);
                    }
                  }}
                >
                  {!record.read && (
                    <span className="bw-toast-manager__unread-dot" aria-hidden="true" />
                  )}
                  <Toast
                    tone={record.tone}
                    variant={record.variant}
                    size="sm"
                    title={record.title}
                    description={record.description}
                    timestamp={formatToastTime(record.createdAt)}
                    loading={record.loading}
                    duration={0}
                    showTimer={false}
                    showProgressBar={false}
                    closable={record.closable}
                    requireAction={record.requireAction}
                    actions={record.actions}
                    onClose={() => store.dismiss(record.id)}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </Popover>
    </div>
  );
}
