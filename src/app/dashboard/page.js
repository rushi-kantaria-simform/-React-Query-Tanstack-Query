'use client';

import { useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Skeleton } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  PlusOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import AppLayout from '@/components/layout/AppLayout';
import ClaimTable from '@/components/claim/ClaimTable';
import PageHeader from '@/components/ui/PageHeader';
import SectionCard from '@/components/ui/SectionCard';
import StatCard from '@/components/ui/StatCard';
import StatusBreakdown from '@/components/charts/StatusBreakdown';
import TrendChart from '@/components/charts/TrendChart';
import { useNavigation } from '@/context';
import { AuthContext } from '@/context';
import { claimQueries } from '@/queries/claims.queries';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/helpers';
import { buildMonthlySeries, countInMonth } from '@/utils/series';
import styles from './Dashboard.module.scss';

const PENDING_STATUSES = new Set(['PENDING_L1', 'PENDING_L2']);
const RECENT_CLAIM_COUNT = 5;

const EMPTY_STATS = {
  counts: { total: 0, pending: 0, approved: 0, rejected: 0, amount: 0 },
  monthlyDelta: 0,
  trend: [],
  recentClaims: [],
};

/**
 * Derives every dashboard figure from the raw claims array, via the
 * query's `select` option (topics 5 and 6).
 *
 * `select` runs only when the cached data changes (or this function's
 * identity changes - which is why it lives at module level, not inline),
 * and its result is structurally shared: if a refetch returns the same
 * claims, this returns an equal object and the dashboard doesn't
 * re-render at all. It replaces the four useMemo calls the page had.
 *
 * The cached data itself stays the raw array; any other component that
 * observes the same key gets the same single request, and can `select` a
 * different slice of it.
 * @param {Array<object>} claims
 */
function selectDashboardStats(claims) {
  return {
    counts: {
      total: claims.length,
      pending: claims.filter((claim) => PENDING_STATUSES.has(claim.status)).length,
      approved: claims.filter((claim) => claim.status === 'APPROVED').length,
      rejected: claims.filter((claim) => claim.status === 'REJECTED').length,
      amount: claims.reduce((sum, claim) => sum + (Number(claim.totalAmount) || 0), 0),
    },
    // Both halves of the delta come from the claims themselves - no
    // month-over-month figures are invented where the API has no history.
    monthlyDelta: countInMonth(claims, 'submittedAt', 0) - countInMonth(claims, 'submittedAt', 1),
    trend: buildMonthlySeries(claims, 'submittedAt', 6),
    recentClaims: claims.slice(0, RECENT_CLAIM_COUNT),
  };
}

/**
 * Claimant dashboard: claim counts, a six-month submission trend, the
 * status mix, and the most recent claims - all derived from the single
 * cached `GET /claims` query.
 */
export default function DashboardPage() {
  // Data hooks live in the child, INSIDE the layout's AuthGuard, so no
  // query fires before the user (and their role) is known.
  return (
    <AppLayout>
      <Dashboard />
    </AppLayout>
  );
}

function Dashboard() {
  const { user } = useContext(AuthContext);
  const { navigate, pendingPath } = useNavigation();
  const {
    data,
    isPending: loading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    ...claimQueries.all(),
    select: selectDashboardStats,
  });

  const { counts, monthlyDelta, trend, recentClaims } = data ?? EMPTY_STATS;

  const statusSegments = [
    { key: 'approved', label: 'Approved', value: counts.approved, tone: 'good' },
    { key: 'pending', label: 'Pending', value: counts.pending, tone: 'warning' },
    { key: 'rejected', label: 'Rejected', value: counts.rejected, tone: 'critical' },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Welcome back, ${user?.name || 'there'} 👋`}
        subtitle="Here's an overview of your expense claims."
        meta={
          <span className={styles.today}>
            <CalendarOutlined />
            <span>
              <span className={styles.todayLabel}>Today</span>
              {dayjs().format('ddd, DD MMM YYYY')}
            </span>
          </span>
        }
        actions={
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            loading={pendingPath === APP_ROUTES.CLAIMS_CREATE}
            onClick={() => navigate(APP_ROUTES.CLAIMS_CREATE)}
          >
            Create New Claim
          </Button>
        }
      />

      {isError && !data && (
        <Alert
          type="error"
          showIcon
          title="Failed to load your claims"
          action={
            <Button size="small" onClick={() => refetch()} loading={isFetching}>
              Try again
            </Button>
          }
        />
      )}

      <div className={styles.statRow}>
        <StatCard
          label="Total claims"
          value={counts.total}
          icon={<FileTextOutlined />}
          tone="blue"
          loading={loading}
          delta={{ value: monthlyDelta, period: 'vs last month' }}
          onClick={() => navigate(APP_ROUTES.CLAIMS)}
        />
        <StatCard
          label="Pending claims"
          value={counts.pending}
          icon={<ClockCircleOutlined />}
          tone="amber"
          loading={loading}
          footnote="Awaiting approval"
          onClick={() => navigate(APP_ROUTES.CLAIMS)}
        />
        <StatCard
          label="Approved claims"
          value={counts.approved}
          icon={<CheckCircleOutlined />}
          tone="green"
          loading={loading}
          footnote="Signed off in full"
          onClick={() => navigate(APP_ROUTES.CLAIMS)}
        />
        <StatCard
          label="Total submitted"
          value={formatCurrency(counts.amount)}
          icon={<WalletOutlined />}
          tone="violet"
          loading={loading}
          footnote="Across all your claims"
        />
      </div>

      <div className={styles.chartRow}>
        <SectionCard
          title="Claims over time"
          subtitle="Claims you submitted in each of the last 6 months"
        >
          {loading ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : (
            <TrendChart
              data={trend}
              seriesLabel="Claims submitted"
              emptyLabel="No claims submitted yet"
            />
          )}
        </SectionCard>

        <SectionCard title="Status mix" subtitle="Where your claims currently stand">
          {loading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <StatusBreakdown segments={statusSegments} emptyLabel="No claims yet" />
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Recent claims"
        subtitle="Your latest expense claims"
        padded={false}
        extra={
          <Button type="link" onClick={() => navigate(APP_ROUTES.CLAIMS)}>
            View all
          </Button>
        }
      >
        <ClaimTable claims={recentClaims} loading={loading} pagination={false} />
      </SectionCard>
    </div>
  );
}
