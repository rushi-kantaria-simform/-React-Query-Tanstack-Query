'use client';

import { useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Skeleton } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  CreditCardOutlined,
  HourglassOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import ApproverLayout from '@/components/layout/ApproverLayout';
import ApprovalTable from '@/components/approval/ApprovalTable';
import PageHeader from '@/components/ui/PageHeader';
import SectionCard from '@/components/ui/SectionCard';
import StatCard from '@/components/ui/StatCard';
import StatusBreakdown from '@/components/charts/StatusBreakdown';
import TrendChart from '@/components/charts/TrendChart';
import { AuthContext, useNavigation } from '@/context';
import { approvalQueries } from '@/queries/approvals.queries';
import { dashboardQueries } from '@/queries/dashboard.queries';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/helpers';
import { buildMonthlySeries } from '@/utils/series';
import styles from './ApproverDashboard.module.scss';

const QUEUE_PREVIEW_COUNT = 5;

// `select` functions live at module level so their identity is stable -
// an inline arrow would be a new function every render and re-run each time.
const selectRows = (page) => page.data;
const selectApprovalTrend = (history) => buildMonthlySeries(history, 'approvedAt', 6);

/**
 * Approver dashboard: the review queue at this approver's level, their own
 * decision record, and the claims still waiting on them.
 */
export default function ApproverDashboardPage() {
  return (
    <ApproverLayout>
      <ApproverDashboard />
    </ApproverLayout>
  );
}

function ApproverDashboard() {
  const { user } = useContext(AuthContext);
  const { navigate, pendingPath } = useNavigation();

  // Three independent queries, fetched in parallel. Each section shows its
  // own skeleton and fills in as its data lands - no section waits for the
  // slowest one.
  const { data, isPending: loading, isError } = useQuery(dashboardQueries.summary());
  // One small page of the queue (?limit=5), not the whole queue sliced client-side.
  const { data: queuePreview = [], isPending: queueLoading } = useQuery({
    ...approvalQueries.queuePreview(QUEUE_PREVIEW_COUNT),
    select: selectRows,
  });
  // Shares its cache entry with the Approved History page; `select` derives
  // the chart series per observer without changing what's cached.
  const { data: trend = [], isPending: historyLoading } = useQuery({
    ...approvalQueries.history(),
    select: selectApprovalTrend,
  });

  const summary = data?.summary;
  const approvalLevel = data?.approvalLevel;

  const decisionSegments = [
    { key: 'approved', label: 'Approved', value: summary?.approvedByMe ?? 0, tone: 'good' },
    { key: 'rejected', label: 'Rejected', value: summary?.rejectedByMe ?? 0, tone: 'critical' },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Welcome back, ${user?.name || 'there'} 👋`}
        subtitle={
          approvalLevel
            ? `Claims waiting on your level ${approvalLevel} review.`
            : 'Claims waiting on your review.'
        }
        meta={
          <>
            {approvalLevel && (
              <span className={styles.levelBadge}>
                <SafetyCertificateOutlined />
                Level {approvalLevel} approver
              </span>
            )}
            <span className={styles.today}>
              <CalendarOutlined />
              <span>
                <span className={styles.todayLabel}>Today</span>
                {dayjs().format('ddd, DD MMM YYYY')}
              </span>
            </span>
          </>
        }
        actions={
          <Button
            type="primary"
            size="large"
            icon={<HourglassOutlined />}
            loading={pendingPath === APP_ROUTES.APPROVALS}
            onClick={() => navigate(APP_ROUTES.APPROVALS)}
          >
            Review Queue
          </Button>
        }
      />

      {isError && !data && (
        <Alert type="error" showIcon title="Failed to load your dashboard summary" />
      )}

      <div className={styles.statRow}>
        <StatCard
          label="Pending review"
          value={summary?.pendingApprovals ?? 0}
          icon={<HourglassOutlined />}
          tone="amber"
          loading={loading}
          footnote={approvalLevel ? `Waiting at level ${approvalLevel}` : 'Waiting on you'}
          onClick={() => navigate(APP_ROUTES.APPROVALS)}
        />
        <StatCard
          label="Approved today"
          value={summary?.approvedToday ?? 0}
          icon={<CalendarOutlined />}
          tone="green"
          loading={loading}
          footnote="Decisions you made today"
        />
        <StatCard
          label="Approved by you"
          value={summary?.approvedByMe ?? 0}
          icon={<CheckCircleOutlined />}
          tone="blue"
          loading={loading}
          footnote="All time"
          onClick={() => navigate(APP_ROUTES.APPROVED_HISTORY)}
        />
        <StatCard
          label="Amount approved"
          value={formatCurrency(summary?.approvedAmount)}
          icon={<CreditCardOutlined />}
          tone="violet"
          loading={loading}
          footnote="Total value you signed off"
        />
      </div>

      <div className={styles.chartRow}>
        <SectionCard
          title="Approvals over time"
          subtitle="Claims you approved in each of the last 6 months"
        >
          {historyLoading ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : (
            <TrendChart
              data={trend}
              seriesLabel="Claims approved"
              emptyLabel="No approvals recorded yet"
            />
          )}
        </SectionCard>

        <SectionCard title="Your decisions" subtitle="Every claim you have reviewed">
          {loading ? (
            <Skeleton active paragraph={{ rows: 3 }} />
          ) : (
            <StatusBreakdown segments={decisionSegments} emptyLabel="No decisions yet" />
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Waiting on you"
        subtitle="Newest claims at your approval level"
        padded={false}
        extra={
          <Button type="link" onClick={() => navigate(APP_ROUTES.APPROVALS)}>
            View all
          </Button>
        }
      >
        <ApprovalTable approvals={queuePreview} loading={queueLoading} pagination={false} />
      </SectionCard>
    </div>
  );
}
