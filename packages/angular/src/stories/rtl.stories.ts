import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAlertComponent } from '../lib/components/alert';
import { BwAvatarComponent } from '../lib/components/avatar';
import { BwBadgeAnchorComponent, BwBadgeComponent } from '../lib/components/badge';
import { BwBreadcrumbComponent } from '../lib/components/breadcrumb';
import { BwCellSelectFieldComponent } from '../lib/components/cell-select-field';
import { BwCellSliderFieldComponent } from '../lib/components/cell-slider-field';
import { BwCellSwitchFieldComponent } from '../lib/components/cell-switch-field';
import { BwLineChartComponent, BwSparklineComponent } from '../lib/components/chart';
import { BwIconComponent } from '../lib/components/icon';
import { BwProgressComponent } from '../lib/components/progress';
import { BwSliderComponent } from '../lib/components/slider';
import { BwSwitchComponent } from '../lib/components/switch';
import { BwTableComponent } from '../lib/components/table';
import {
  BwWidgetComponent,
  BwWidgetDeltaComponent,
  BwWidgetMetricComponent,
  BwWidgetMetricsComponent,
} from '../lib/components/widget';

const meta: Meta = {
  title: 'Foundations/RTL (עברית)',
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwAlertComponent,
        BwAvatarComponent,
        BwBadgeComponent,
        BwBadgeAnchorComponent,
        BwBreadcrumbComponent,
        BwCellSelectFieldComponent,
        BwCellSliderFieldComponent,
        BwCellSwitchFieldComponent,
        BwLineChartComponent,
        BwSparklineComponent,
        BwIconComponent,
        BwProgressComponent,
        BwSliderComponent,
        BwSwitchComponent,
        BwTableComponent,
        BwWidgetComponent,
        BwWidgetDeltaComponent,
        BwWidgetMetricComponent,
        BwWidgetMetricsComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj;

export const HebrewShowcase: Story = {
  render: () => ({
    props: {
      breadcrumbs: [
        { label: 'דף הבית', href: '#' },
        { label: 'ניהול מערכת', href: '#' },
        { label: 'לוח בקרה', current: true },
      ],
      freqOptions: [
        { value: 'instant', label: 'מיידי' },
        { value: 'daily', label: 'סיכום יומי' },
        { value: 'weekly', label: 'סיכום שבועי' },
      ],
      revData: [20, 26, 23, 30, 28, 36, 42],
      usersData: [40, 48, 44, 58, 66, 72, 78],
      apiSpark: [12, 19, 16, 22, 27, 25],
      billSpark: [22, 18, 20, 15, 19, 17],
      chartLabels: ['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יונ'],
      chartSeries: [{ key: 'visits', label: 'ביקורים', data: [1200, 1800, 1650, 2300, 2100, 2900] }],
      fmtPct: (v: number) => `${v}%`,
    },
    template: `
      <div dir="rtl" lang="he" style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 58rem;">
        <bw-breadcrumb [items]="breadcrumbs" />

        <bw-alert tone="info" variant="soft" title="מצב מימין לשמאל (RTL) פעיל">
          כל רכיבי הספרייה, הכפתורים, הטבלאות והשדות מותאמים אוטומטית לשפה העברית.
        </bw-alert>

        <bw-widget title="מדדים מרכזיים" meta="30 הימים האחרונים">
          <bw-widget-metrics [dividers]="true">
            <bw-widget-metric label="הכנסות כוללות" value="₪228,451">
              <ng-container bwMetricMeta>
                <bw-widget-delta direction="up">3.3%</bw-widget-delta>
                <span>מהחודש שעבר</span>
              </ng-container>
              <bw-sparkline bwMetricVisual [data]="revData" variant="area" tone="primary" [width]="88" [height]="36" [showEndDot]="false" />
            </bw-widget-metric>
            <bw-widget-metric label="משתמשים פעילים" value="98K">
              <ng-container bwMetricMeta>
                <bw-widget-delta direction="up">10.9%</bw-widget-delta>
                <span>החודש</span>
              </ng-container>
              <bw-sparkline bwMetricVisual [data]="usersData" variant="area" tone="success" [width]="88" [height]="36" [showEndDot]="false" />
            </bw-widget-metric>
          </bw-widget-metrics>
        </bw-widget>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.75rem;">
          <bw-cell-switch-field label="מצב פרטי" description="דרוש התחברות כדי לצפות בטופס." [checked]="true" />
          <bw-cell-slider-field label="רמת ביטחון" [value]="72" suffix="%" color="primary">
            <bw-icon bwCellIcon name="bolt" />
          </bw-cell-slider-field>
          <bw-cell-select-field label="תדירות התראות" value="daily" [options]="freqOptions">
            <bw-icon bwCellIcon name="settings" />
          </bw-cell-select-field>
        </div>

        <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 1.25rem;">
          <bw-switch label="התראות בדוא״ל" onText="פועל" offText="כבוי" [checked]="true" />
          <bw-badge-anchor [count]="5" color="error" position="top-right">
            <bw-avatar name="נועה כהן" status="online" />
          </bw-badge-anchor>
          <bw-badge color="success" variant="soft">מאושר</bw-badge>
          <bw-badge color="warning" variant="soft">בהמתנה</bw-badge>
        </div>

        <bw-slider label="עוצמת שמע" [value]="60" [formatValue]="fmtPct" />
        <bw-progress [value]="68" label="התקדמות משימה" [showValue]="true" />

        <bw-table>
          <thead>
            <tr>
              <th>שירות</th>
              <th>מגמה</th>
              <th data-align="end">זמינות</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>שער API</td>
              <td><bw-sparkline [data]="apiSpark" variant="area" tone="success" /></td>
              <td data-align="end">99.8%</td>
            </tr>
            <tr>
              <td>שירות חיוב</td>
              <td><bw-sparkline [data]="billSpark" variant="bar" tone="primary" /></td>
              <td data-align="end">98.2%</td>
            </tr>
          </tbody>
        </bw-table>

        <bw-widget title="פעילות חודשית">
          <bw-line-chart
            [labels]="chartLabels"
            [series]="chartSeries"
            [area]="true"
            [showLegend]="false"
            [height]="180"
          />
        </bw-widget>
      </div>
    `,
  }),
};
