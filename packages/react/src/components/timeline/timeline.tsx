import type { ReactNode } from 'react';
import {
  getTimelineClasses,
  getTimelineItemClasses,
  type TimelineConnector,
  type TimelineDensity,
  type TimelineMarkerVariant,
  type TimelineTone,
} from '@biwork/core';

export interface TimelineProps {
  /** Optional small eyebrow label above the title (e.g. `"Rollout audit"`). */
  eyebrow?: ReactNode;
  /** Optional main heading above the timeline (e.g. `"Checkout redesign"`). */
  title?: ReactNode;
  density?: TimelineDensity;
  connector?: TimelineConnector;
  className?: string;
  children?: ReactNode;
}

export function Timeline({
  eyebrow,
  title,
  density = 'normal',
  connector = 'solid',
  className,
  children,
}: TimelineProps) {
  const hasHeader = eyebrow != null || title != null;

  return (
    <div className="bw-timeline-wrap">
      {hasHeader && (
        <header className="bw-timeline__header">
          {eyebrow != null && eyebrow !== false && (
            <span className="bw-timeline__eyebrow">{eyebrow}</span>
          )}
          {title != null && title !== false && (
            <h3 className="bw-timeline__heading">{title}</h3>
          )}
        </header>
      )}

      <ol
        className={getTimelineClasses(className)}
        data-density={density}
        data-connector={connector}
      >
        {children}
      </ol>
    </div>
  );
}

export interface TimelineItemProps {
  title: ReactNode;
  /** Optional inline badge/tag rendered next to the title. */
  badge?: ReactNode;
  description?: ReactNode;
  /** Optional right-aligned timestamp (flips to start in RTL). */
  timestamp?: ReactNode;
  /** Custom marker content (e.g. `<Icon />` or `<Avatar />`). Falls back to a dot. */
  icon?: ReactNode;
  tone?: TimelineTone;
  markerVariant?: TimelineMarkerVariant;
  className?: string;
  /** Optional rich content rendered below the description. */
  children?: ReactNode;
}

export function TimelineItem({
  title,
  badge,
  description,
  timestamp,
  icon,
  tone = 'neutral',
  markerVariant = 'soft',
  className,
  children,
}: TimelineItemProps) {
  return (
    <li
      className={getTimelineItemClasses(className)}
      data-tone={tone}
      data-marker-variant={markerVariant}
    >
      <div className="bw-timeline-item__rail" aria-hidden="true">
        <span className="bw-timeline-item__marker">
          {icon != null && icon !== false ? icon : <span className="bw-timeline-item__dot" />}
        </span>
        <span className="bw-timeline-item__line" />
      </div>

      <div className="bw-timeline-item__content">
        <div className="bw-timeline-item__title-row">
          <h4 className="bw-timeline-item__title">{title}</h4>
          {badge}
        </div>
        {description != null && description !== false && (
          <p className="bw-timeline-item__description">{description}</p>
        )}
        {children != null && children !== false && (
          <div className="bw-timeline-item__extra">{children}</div>
        )}
      </div>

      {timestamp != null && timestamp !== false && (
        <time className="bw-timeline-item__time">{timestamp}</time>
      )}
    </li>
  );
}
