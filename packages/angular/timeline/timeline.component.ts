import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  getTimelineClasses,
  getTimelineItemClasses,
  type TimelineConnector,
  type TimelineDensity,
  type TimelineMarkerVariant,
  type TimelineTone,
} from '@biwork/core';

@Component({
  selector: 'bw-timeline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bw-timeline-wrap">
      @if (eyebrow() || title()) {
        <header class="bw-timeline__header">
          @if (eyebrow()) {
            <span class="bw-timeline__eyebrow">{{ eyebrow() }}</span>
          }
          @if (title()) {
            <h3 class="bw-timeline__heading">{{ title() }}</h3>
          }
        </header>
      }

      <ol
        [class]="listClass()"
        [attr.data-density]="density()"
        [attr.data-connector]="connector()"
      >
        <ng-content />
      </ol>
    </div>
  `,
})
export class BwTimelineComponent {
  readonly eyebrow = input<string | undefined>(undefined);
  readonly title = input<string | undefined>(undefined);
  readonly density = input<TimelineDensity>('normal');
  readonly connector = input<TimelineConnector>('solid');
  readonly className = input('');

  protected readonly listClass = computed(() => getTimelineClasses(this.className()));
}

@Component({
  selector: 'bw-timeline-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <li
      [class]="itemClass()"
      [attr.data-tone]="tone()"
      [attr.data-marker-variant]="markerVariant()"
    >
      <div class="bw-timeline-item__rail" aria-hidden="true">
        <span class="bw-timeline-item__marker">
          <ng-content select="[bwTimelineIcon]" />
          @if (!hasIcon()) {
            <span class="bw-timeline-item__dot"></span>
          }
        </span>
        <span class="bw-timeline-item__line"></span>
      </div>

      <div class="bw-timeline-item__content">
        <div class="bw-timeline-item__title-row">
          <h4 class="bw-timeline-item__title">{{ title() }}</h4>
          <ng-content select="[bwTimelineBadge]" />
        </div>
        @if (description()) {
          <p class="bw-timeline-item__description">{{ description() }}</p>
        }
        <div class="bw-timeline-item__extra">
          <ng-content />
        </div>
      </div>

      @if (timestamp()) {
        <time class="bw-timeline-item__time">{{ timestamp() }}</time>
      }
    </li>
  `,
})
export class BwTimelineItemComponent {
  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly timestamp = input<string | undefined>(undefined);
  readonly tone = input<TimelineTone>('neutral');
  readonly markerVariant = input<TimelineMarkerVariant>('soft');
  /** Set `true` when projecting a `[bwTimelineIcon]` to hide the fallback dot. */
  readonly hasIcon = input(false);
  readonly className = input('');

  protected readonly itemClass = computed(() => getTimelineItemClasses(this.className()));
}
