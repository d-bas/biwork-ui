import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import {
  getAppLayoutClasses,
  getPageHeaderClasses,
  type AppLayoutContentTone,
  type AppLayoutFooterAlign,
  type AppLayoutFooterLink,
  type AppLayoutMaxWidth,
} from '@biwork/core';

@Component({
  selector: 'bw-app-layout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="rootClass()"
      [attr.data-embedded]="embedded() ? 'true' : null"
      [attr.data-sidebar-hidden]="sidebarHidden() ? 'true' : null"
      [attr.data-mobile-open]="mobileOpen() ? 'true' : null"
    >
      <ng-content />
      @if (!sidebarHidden() && mobileOpen()) {
        <div
          class="bw-app-layout__backdrop"
          aria-hidden="true"
          (click)="mobileOpen.set(false)"
        ></div>
      }
    </div>
  `,
})
export class BwAppLayoutComponent {
  readonly embedded = input(false);
  readonly sidebarHidden = input(false);
  readonly mobileOpen = model(false);
  readonly className = input('');

  protected readonly rootClass = computed(() => getAppLayoutClasses(this.className()));

  toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
  }
}

@Component({
  selector: 'bw-app-layout-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside [class]="rootClass()">
      <div class="bw-app-layout__sidebar-header">
        <ng-content select="[bwLayoutSidebarHeader]" />
      </div>
      <div class="bw-app-layout__sidebar-body">
        <ng-content />
      </div>
      <div class="bw-app-layout__sidebar-footer">
        <ng-content select="[bwLayoutSidebarFooter]" />
      </div>
    </aside>
  `,
})
export class BwAppLayoutSidebarComponent {
  readonly className = input('');
  protected readonly rootClass = computed(() =>
    this.className() ? `bw-app-layout__sidebar ${this.className()}` : 'bw-app-layout__sidebar',
  );
}

@Component({
  selector: 'bw-app-layout-main',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()">
      <ng-content />
    </div>
  `,
})
export class BwAppLayoutMainComponent {
  readonly className = input('');
  protected readonly rootClass = computed(() =>
    this.className() ? `bw-app-layout__main ${this.className()}` : 'bw-app-layout__main',
  );
}

@Component({
  selector: 'bw-app-layout-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header [class]="rootClass()">
      <div class="bw-app-layout__topbar-start">
        @if (showMenuButton() && layout) {
          <button
            type="button"
            class="bw-app-layout__menu-btn"
            aria-label="Toggle navigation menu"
            [attr.aria-expanded]="layout.mobileOpen() ? 'true' : 'false'"
            (click)="layout.toggleMobile()"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
            </svg>
          </button>
        }
        <ng-content select="[bwTopbarStart]" />
        <ng-content />
      </div>

      <div class="bw-app-layout__topbar-center">
        <ng-content select="[bwTopbarCenter]" />
      </div>

      <div class="bw-app-layout__topbar-end">
        <ng-content select="[bwTopbarEnd]" />
      </div>
    </header>
  `,
})
export class BwAppLayoutTopbarComponent {
  protected readonly layout = inject(BwAppLayoutComponent, { optional: true });
  readonly showMenuButton = input(true);
  readonly className = input('');
  protected readonly rootClass = computed(() =>
    this.className() ? `bw-app-layout__topbar ${this.className()}` : 'bw-app-layout__topbar',
  );
}

@Component({
  selector: 'bw-app-layout-content',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main
      [class]="rootClass()"
      [attr.data-max-width]="maxWidth()"
      [attr.data-tone]="tone()"
    >
      <div class="bw-app-layout__content-inner">
        <ng-content />
      </div>
    </main>
  `,
})
export class BwAppLayoutContentComponent {
  readonly maxWidth = input<AppLayoutMaxWidth>('xl');
  readonly tone = input<AppLayoutContentTone>('surface');
  readonly className = input('');
  protected readonly rootClass = computed(() =>
    this.className() ? `bw-app-layout__content ${this.className()}` : 'bw-app-layout__content',
  );
}

@Component({
  selector: 'bw-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="rootClass()">
      <div class="bw-page-header__breadcrumb">
        <ng-content select="[bwPageBreadcrumb]" />
      </div>
      <div class="bw-page-header__row">
        <div class="bw-page-header__titles">
          <div class="bw-page-header__title-line">
            <h1 class="bw-page-header__title">{{ title() }}</h1>
            <ng-content select="[bwPageBadge]" />
          </div>
          @if (description()) {
            <p class="bw-page-header__description">{{ description() }}</p>
          }
        </div>
        <div class="bw-page-header__actions">
          <ng-content select="[bwPageActions]" />
        </div>
      </div>
    </div>
  `,
})
export class BwPageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string | undefined>(undefined);
  readonly className = input('');
  protected readonly rootClass = computed(() => getPageHeaderClasses(this.className()));
}

@Component({
  selector: 'bw-app-layout-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer [class]="rootClass()" [attr.data-align]="align()">
      @if (links().length > 0) {
        <nav class="bw-app-layout__footer-links" aria-label="Footer links">
          @for (link of links(); track link.label; let idx = $index) {
            <span style="display: inline-flex; align-items: center; gap: 0.875rem;">
              <a
                class="bw-app-layout__footer-link"
                [href]="link.href"
                [attr.target]="link.external ? '_blank' : null"
                [attr.rel]="link.external ? 'noreferrer' : null"
              >
                {{ link.label }}
              </a>
              @if (idx < links().length - 1) {
                <span class="bw-app-layout__footer-sep" aria-hidden="true"></span>
              }
            </span>
          }
        </nav>
      }
      <ng-content />
      @if (copyright()) {
        <span>{{ copyright() }}</span>
      }
    </footer>
  `,
})
export class BwAppLayoutFooterComponent {
  readonly links = input<ReadonlyArray<AppLayoutFooterLink>>([]);
  readonly copyright = input<string | undefined>(undefined);
  readonly align = input<AppLayoutFooterAlign>('center');
  readonly className = input('');
  protected readonly rootClass = computed(() =>
    this.className() ? `bw-app-layout__footer ${this.className()}` : 'bw-app-layout__footer',
  );
}
