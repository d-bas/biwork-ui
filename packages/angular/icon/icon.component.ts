import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  DEFAULT_ICON_STROKE_WIDTH,
  getIcon,
  getIconClasses,
  getIconInlineStyle,
  isIconSizeToken,
  type IconNode,
  type IconSize,
} from '@biwork/core';

@Component({
  selector: 'bw-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-inline]': 'inline() ? "true" : null',
    '[attr.aria-hidden]': '!label() ? "true" : null',
  },
  template: `
    <span
      [class]="iconClass()"
      [style]="inlineStyle()"
      [attr.data-size]="sizeToken()"
      [attr.data-inline]="inline() ? 'true' : null"
      [attr.data-spin]="spin() ? 'true' : null"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      [attr.aria-hidden]="!label() ? 'true' : null"
    >
      @if (resolvedNodes(); as nodeList) {
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          [attr.stroke-width]="strokeWidth()"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          @for (node of nodeList; track $index) {
            @switch (node[0]) {
              @case ('path') {
                <svg:path
                  [attr.d]="node[1]['d']"
                  [attr.fill]="node[1]['fill'] ?? null"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                  [attr.opacity]="node[1]['opacity'] ?? null"
                />
              }
              @case ('circle') {
                <svg:circle
                  [attr.cx]="node[1]['cx']"
                  [attr.cy]="node[1]['cy']"
                  [attr.r]="node[1]['r']"
                  [attr.fill]="node[1]['fill'] ?? null"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                  [attr.opacity]="node[1]['opacity'] ?? null"
                />
              }
              @case ('rect') {
                <svg:rect
                  [attr.x]="node[1]['x']"
                  [attr.y]="node[1]['y']"
                  [attr.width]="node[1]['width']"
                  [attr.height]="node[1]['height']"
                  [attr.rx]="node[1]['rx'] ?? null"
                  [attr.ry]="node[1]['ry'] ?? null"
                  [attr.fill]="node[1]['fill'] ?? null"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                />
              }
              @case ('line') {
                <svg:line
                  [attr.x1]="node[1]['x1']"
                  [attr.y1]="node[1]['y1']"
                  [attr.x2]="node[1]['x2']"
                  [attr.y2]="node[1]['y2']"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                />
              }
              @case ('polyline') {
                <svg:polyline
                  [attr.points]="node[1]['points']"
                  [attr.fill]="node[1]['fill'] ?? null"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                />
              }
              @case ('polygon') {
                <svg:polygon
                  [attr.points]="node[1]['points']"
                  [attr.fill]="node[1]['fill'] ?? null"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                />
              }
              @case ('ellipse') {
                <svg:ellipse
                  [attr.cx]="node[1]['cx']"
                  [attr.cy]="node[1]['cy']"
                  [attr.rx]="node[1]['rx']"
                  [attr.ry]="node[1]['ry']"
                  [attr.fill]="node[1]['fill'] ?? null"
                  [attr.stroke]="node[1]['stroke'] ?? null"
                />
              }
            }
          }
        </svg>
      } @else {
        <ng-content />
      }
    </span>
  `,
})
export class BwIconComponent {
  readonly name = input<string | undefined>(undefined);
  readonly nodes = input<IconNode | undefined>(undefined);
  readonly size = input<IconSize>('auto');
  readonly strokeWidth = input<number>(DEFAULT_ICON_STROKE_WIDTH);
  readonly color = input<string | undefined>(undefined);
  readonly inline = input(false);
  readonly spin = input(false);
  readonly label = input<string | undefined>(undefined);
  readonly extraClass = input<string | undefined>(undefined, { alias: 'class' });

  protected readonly iconClass = computed(() => getIconClasses(this.extraClass()));
  protected readonly sizeToken = computed(() =>
    isIconSizeToken(this.size()) ? this.size() : null,
  );
  protected readonly inlineStyle = computed(() => getIconInlineStyle(this.size(), this.color()));
  protected readonly resolvedNodes = computed(() => {
    const explicit = this.nodes();
    if (explicit) return explicit;
    const iconName = this.name();
    return iconName ? getIcon(iconName) : undefined;
  });
}
