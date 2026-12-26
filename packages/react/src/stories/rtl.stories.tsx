import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconSettings } from '@tabler/icons-react';
import { Alert } from '../components/alert/index.js';
import { Avatar } from '../components/avatar/index.js';
import { Badge, BadgeAnchor } from '../components/badge/index.js';
import { Breadcrumb } from '../components/breadcrumb/index.js';
import { CellSelectField } from '../components/cell-select-field/index.js';
import { CellSliderField } from '../components/cell-slider-field/index.js';
import { CellSwitchField } from '../components/cell-switch-field/index.js';
import { LineChart, Sparkline } from '../components/chart/index.js';
import { Icon } from '../components/icon/index.js';
import { Progress } from '../components/progress/index.js';
import { Slider } from '../components/slider/index.js';
import { Switch } from '../components/switch/index.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/table/index.js';
import { Widget, WidgetDelta, WidgetMetric, WidgetMetrics } from '../components/widget/index.js';

const meta = {
  title: 'Foundations/RTL (עברית)',
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const HebrewShowcase: Story = {
  render: () => (
    <div dir="rtl" lang="he" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '58rem' }}>
      <Breadcrumb
        items={[
          { label: 'דף הבית', href: '#' },
          { label: 'ניהול מערכת', href: '#' },
          { label: 'לוח בקרה', current: true },
        ]}
      />

      <Alert tone="info" variant="soft" title="מצב מימין לשמאל (RTL) פעיל">
        כל רכיבי הספרייה, הכפתורים, הטבלאות והשדות מותאמים אוטומטית לשפה העברית.
      </Alert>

      <Widget title="מדדים מרכזיים" headerEnd="30 הימים האחרונים">
        <WidgetMetrics dividers>
          <WidgetMetric
            label="הכנסות כוללות"
            value="₪228,451"
            meta={
              <>
                <WidgetDelta direction="up">3.3%</WidgetDelta>
                <span>מהחודש שעבר</span>
              </>
            }
            visual={<Sparkline data={[20, 26, 23, 30, 28, 36, 42]} variant="area" tone="primary" width={88} height={36} showEndDot={false} />}
          />
          <WidgetMetric
            label="משתמשים פעילים"
            value="98K"
            meta={
              <>
                <WidgetDelta direction="up">10.9%</WidgetDelta>
                <span>החודש</span>
              </>
            }
            visual={<Sparkline data={[40, 48, 44, 58, 66, 72, 78]} variant="area" tone="success" width={88} height={36} showEndDot={false} />}
          />
        </WidgetMetrics>
      </Widget>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
        <CellSwitchField
          label="מצב פרטי"
          description="דרוש התחברות כדי לצפות בטופס."
          defaultChecked
        />
        <CellSliderField
          label="רמת ביטחון"
          icon={<Icon icon={IconBolt} />}
          defaultValue={72}
          suffix="%"
          color="primary"
        />
        <CellSelectField
          label="תדירות התראות"
          icon={<Icon icon={IconSettings} />}
          defaultValue="daily"
          options={[
            { value: 'instant', label: 'מיידי' },
            { value: 'daily', label: 'סיכום יומי' },
            { value: 'weekly', label: 'סיכום שבועי' },
          ]}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
        <Switch label="התראות בדוא״ל" onText="פועל" offText="כבוי" defaultChecked />
        <BadgeAnchor count={5} color="error" position="top-right">
          <Avatar name="נועה כהן" status="online" />
        </BadgeAnchor>
        <Badge color="success" variant="soft">מאושר</Badge>
        <Badge color="warning" variant="soft">בהמתנה</Badge>
      </div>

      <Slider label="עוצמת שמע" defaultValue={60} formatValue={(v) => `${v}%`} />
      <Progress value={68} label="התקדמות משימה" showValue />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>שירות</TableHead>
            <TableHead>מגמה</TableHead>
            <TableHead align="end">זמינות</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>שער API</TableCell>
            <TableCell><Sparkline data={[12, 19, 16, 22, 27, 25]} variant="area" tone="success" /></TableCell>
            <TableCell align="end">99.8%</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>שירות חיוב</TableCell>
            <TableCell><Sparkline data={[22, 18, 20, 15, 19, 17]} variant="bar" tone="primary" /></TableCell>
            <TableCell align="end">98.2%</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Widget title="פעילות חודשית">
        <LineChart
          labels={['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יונ']}
          series={[{ key: 'visits', label: 'ביקורים', data: [1200, 1800, 1650, 2300, 2100, 2900] }]}
          area
          showLegend={false}
          height={180}
        />
      </Widget>
    </div>
  ),
};
