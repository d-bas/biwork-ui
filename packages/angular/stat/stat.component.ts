import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  buildSparklinePaths,
  getStatClasses,
  getStatGroupClasses,
  getStatSentiment,
  type BiWorkSize,
  type ProgressColor,
  type StatTone,
  type StatTrend,
  type StatVariant,
} from '@biwork/core';
import { BwProgressComponent } from '@biwork/angular/progress';
import { BwSkeletonComponent } from '@biwork/angular/skeleton';

const TONE_TO_PROGRESS: Record<StatTone, ProgressColor> = {
  neutral: 'neutral',
  primary: 'primary',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

@Component({
  selector: 'bw-stat',
  standalone: true,
  imports: [BwProgressComponent, BwSkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="statClass()"
      [attr.role]="clickable() ? 'button' : null"
      [attr.tabindex]="clickable() ? 0 : null"
      [attr.data-variant]="variant()"
      [attr.data-tone]="tone()"
      [attr.data-size]="size()"
      [attr.data-clickable]="clickable() ? 'true' : null"
      (click)="handleClick($event)"
      (keydown)="handleKeyDown($event)"
    >
      <div class="bw-stat__header">
        <span class="bw-stat__label">{{ label() }}</span>
        <span class="bw-stat__icon"><ng-content select="[bwStatIcon]" /></span>
      </div>

      @if (loading()) {
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <bw-skeleton variant="rect" width="60%" [height]="skeletonHeight()" radius="var(--bw-radius-sm)" />
          <bw-skeleton variant="text" width="45%" [height]="12" />
        </div>
      } @else {
        <div class="bw-stat__main">
          <div class="bw-stat__value-row">
            @if (prefix()) {
              <span class="bw-stat__affix">{{ prefix() }}</span>
            }
            <span class="bw-stat__value">{{ value() }}</span>
            @if (suffix()) {
              <span class="bw-stat__affix">{{ suffix() }}</span>
            }
          </div>

          @if (sparkPaths(); as spark) {
            <svg
              viewBox="0 0 88 32"
              preserveAspectRatio="none"
              class="bw-stat__sparkline"
              aria-hidden="true"
            >
              <path [attr.d]="spark.area" class="bw-stat__sparkline-area" />
              <path [attr.d]="spark.line" class="bw-stat__sparkline-line" />
            </svg>
          }
        </div>

        @if (progress() !== undefined) {
          <div class="bw-stat__progress">
            <bw-progress
              type="line"
              [value]="progress()!"
              size="sm"
              [color]="progressColor()"
              [label]="progressLabel()"
              [showValue]="true"
            />
          </div>
        }

        @if (delta() || helperText()) {
          <div class="bw-stat__footer">
            @if (delta()) {
              <span class="bw-stat__delta" [attr.data-sentiment]="sentiment()">
                @switch (trend()) {
                  @case ('up') {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <path d="M7 17 17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  }
                  @case ('down') {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <path d="M7 7 17 17M17 9v8H9" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  }
                  @default {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <path d="M5 12h14m-4-4 4 4-4 4" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  }
                }
                <span>{{ delta() }}</span>
              </span>
            }
            @if (helperText()) {
              <span>{{ helperText() }}</span>
            }
          </div>
        }

        <ng-content />
      }
    </div>
  `,
})
export class BwStatComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly prefix = input<string | undefined>(undefined);
  readonly suffix = input<string | undefined>(undefined);
  readonly delta = input<string | undefined>(undefined);
  readonly trend = input<StatTrend>('flat');
  readonly invertTrend = input(false);
  readonly helperText = input<string | undefined>(undefined);
  readonly sparkline = input<ReadonlyArray<number> | undefined>(undefined);
  readonly progress = input<number | undefined>(undefined);
  readonly progressLabel = input<string | undefined>(undefined);
  readonly variant = input<StatVariant>('card');
  readonly tone = input<StatTone>('neutral');
  readonly size = input<BiWorkSize>('md');
  readonly loading = input(false);
  readonly clickable = input(false);
  readonly className = input('');

  readonly statClick = output<MouseEvent>();

  protected readonly statClass = computed(() => getStatClasses(this.className()));
  protected readonly sentiment = computed(() => getStatSentiment(this.trend(), this.invertTrend()));
  protected readonly progressColor = computed(() => TONE_TO_PROGRESS[this.tone()]);
  protected readonly skeletonHeight = computed(() =>
    this.size() === 'sm' ? 22 : this.size() === 'lg' ? 34 : 28,
  );
  protected readonly sparkPaths = computed(() => {
    const s = this.sparkline();
    return s ? buildSparklinePaths(s, 88, 32) : null;
  });

  protected handleClick(event: MouseEvent): void {
    if (this.clickable()) this.statClick.emit(event);
  }

  protected handleKeyDown(event: KeyboardEvent): void {
    if (!this.clickable() || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      (event.currentTarget as HTMLElement).click();
    }
  }
}

@Component({
  selector: 'bw-stat-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="groupClass()"
      [attr.data-columns]="columns() !== undefined ? columns() : null"
    >
      <ng-content />
    </div>
  `,
})
export class BwStatGroupComponent {
  readonly columns = input<2 | 3 | 4 | undefined>(undefined);
  readonly className = input('');

  protected readonly groupClass = computed(() => getStatGroupClasses(this.className()));
}
