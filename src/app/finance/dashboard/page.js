'use client';

import { useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Skeleton } from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ExportOutlined,
  FileDoneOutlined,
  PieChartOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import FinanceLayout from '@/components/layout/FinanceLayout';
import PageHeader from '@/components/ui/PageHeader';
import SectionCard from '@/components/ui/SectionCard';
import StatCard from '@/components/ui/StatCard';
import { AuthContext, useNavigation } from '@/context';
import { dashboardQueries } from '@/queries/dashboard.queries';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/helpers';
import styles from './FinanceDashboard.module.scss';

/**
 * Finance dashboard: the organisation-wide approved total, the counts
 * behind it, and a shortcut into the CSV export that finance actually
 * works from.
 */
export default function FinanceDashboardPage() {
  return (
    <FinanceLayout>
      <FinanceDashboard />
    </FinanceLayout>
  );
}

function FinanceDashboard() {
  const { user } = useContext(AuthContext);
  const { navigate, pendingPath } = useNavigation();
  // Same ['dashboard'] key and options as the other roles' dashboards; the
  // API answers per role, and the cache is cleared on every login.
  const { data, isPending: loading, isError } = useQuery(dashboardQueries.summary());

  const summary = data?.summary;
  const approvedClaims = summary?.approvedClaims ?? 0;
  const approvedAmount = summary?.approvedAmount ?? 0;
  // Plain arithmetic on the two figures above — not a separate metric.
  const averageClaim = approvedClaims ? approvedAmount / approvedClaims : 0;

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Welcome back, ${user?.name || 'there'} 👋`}
        subtitle="Approved expense claims across the organisation."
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
            icon={<ExportOutlined />}
            loading={pendingPath === APP_ROUTES.FINANCE_EXPORT}
            onClick={() => navigate(APP_ROUTES.FINANCE_EXPORT)}
          >
            Export CSV
          </Button>
        }
      />

      {isError && !data && (
        <Alert type="error" showIcon title="Failed to load the finance summary" />
      )}

      <div className={styles.heroRow}>
        <section className={styles.hero}>
          <span className={styles.heroLabel}>Total approved amount</span>
          {loading ? (
            <Skeleton active paragraph={false} title={{ width: 260 }} />
          ) : (
            <>
              <span className={styles.heroValue}>{formatCurrency(approvedAmount)}</span>
              <span className={styles.heroFoot}>
                Across {approvedClaims} approved {approvedClaims === 1 ? 'claim' : 'claims'} ·
                averaging {formatCurrency(averageClaim)} per claim
              </span>
            </>
          )}
        </section>

        <SectionCard title="Export approved claims" subtitle="Pick a date range and download a CSV">
          <p className={styles.exportCopy}>
            The export covers approved claims only, with the claim number, employee, amount, and
            approval date for each row.
          </p>
          <Button
            icon={<ExportOutlined />}
            loading={pendingPath === APP_ROUTES.FINANCE_EXPORT}
            onClick={() => navigate(APP_ROUTES.FINANCE_EXPORT)}
          >
            Open export
          </Button>
        </SectionCard>
      </div>

      <div className={styles.statRow}>
        <StatCard
          label="Approved claims"
          value={approvedClaims}
          icon={<CheckCircleOutlined />}
          tone="green"
          loading={loading}
          footnote="All claimants, all time"
        />
        <StatCard
          label="Approved today"
          value={summary?.todayApproved ?? 0}
          icon={<FileDoneOutlined />}
          tone="blue"
          loading={loading}
          footnote={dayjs().format('DD MMM YYYY')}
        />
        <StatCard
          label="Average claim value"
          value={formatCurrency(averageClaim)}
          icon={<PieChartOutlined />}
          tone="violet"
          loading={loading}
          footnote="Approved amount ÷ approved claims"
        />
      </div>

      <SectionCard
        title="How these figures are counted"
        subtitle="So the totals above can be reconciled"
      >
        <dl className={styles.scope}>
          <div className={styles.scopeRow}>
            <dt>Scope</dt>
            <dd>
              Every claim in the <strong>Approved</strong> state, across all claimants — claims
              still pending a level 1 or level 2 decision are not included.
            </dd>
          </div>
          <div className={styles.scopeRow}>
            <dt>Approved today</dt>
            <dd>Claims whose final approval was recorded between 00:00 and 23:59 today.</dd>
          </div>
          <div className={styles.scopeRow}>
            <dt>Export</dt>
            <dd>
              The CSV is filtered by the approval date range you pick on the export page, so its
              totals will differ from the all-time figures above.
            </dd>
          </div>
        </dl>
      </SectionCard>
    </div>
  );
}
