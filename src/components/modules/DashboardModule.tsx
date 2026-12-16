import React, { useState, useEffect } from 'react';
import {
  Users,
  Wallet,
  Coins,
  ArrowDownRight,
  Clock,
  AlertTriangle,
  RefreshCw,
  PlusCircle,
  FileText,
  UserPlus,
  Receipt,
  ChevronRight,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { StatCard } from '../ui/StatCard';
import { StatusText } from '../ui/StatusText';
import { dataService } from '../../services/dataService';
import { DashboardSummary, Loan, Payment } from '../../types/crm';
import { formatDate, formatINR } from '../../services/financialUtils';
import { ModuleKey } from '../layout/Sidebar';

interface DashboardModuleProps {
  onNavigate: (module: ModuleKey) => void;
  onOpenRecordPayment: () => void;
  onOpenNewClient: () => void;
  onViewReceipt: (payment: Payment) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  onNavigate,
  onOpenRecordPayment,
  onOpenNewClient,
  onViewReceipt
}) => {
  const [summary, setSummary] = useState<DashboardSummary>(dataService.getDashboardSummary());
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [overdueLoans, setOverdueLoans] = useState<Loan[]>([]);

  const loadData = () => {
    setSummary(dataService.getDashboardSummary());
    setRecentPayments(dataService.getPayments().slice(0, 5));
    setOverdueLoans(
      dataService
        .getLoans()
        .filter((l) => l.status === 'overdue' || l.interestDue > 0)
        .slice(0, 4)
    );
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white border border-slate-200/90 rounded-xl">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Portfolio Financial Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time daily collection metrics, overdue commitments, and portfolio performance
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenRecordPayment}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Record Payment</span>
          </button>
          <button
            onClick={onOpenNewClient}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Client</span>
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Reports</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Stat Grid (8 Metrics derived strictly from dataset) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Active Clients */}
        <StatCard
          label="Active Clients"
          value={String(summary.activeClientsCount)}
          subValue={`Out of ${summary.totalClientsCount} total in directory`}
          icon={Users}
          trendText="100% KYC verified"
          trendType="positive"
          onClick={() => onNavigate('clients')}
        />

        {/* Metric 2: Principal Outstanding */}
        <StatCard
          label="Principal Outstanding"
          value={formatINR(summary.principalOutstanding)}
          subValue="Active disbursed capital"
          icon={Wallet}
          trendText="Portfolio book value"
          trendType="neutral"
          onClick={() => onNavigate('clients')}
        />

        {/* Metric 3: Today's Collection */}
        <StatCard
          label="Today's Collection"
          value={formatINR(summary.todayCollection)}
          subValue="Day-close receipts"
          icon={Coins}
          trendText="Cleared today"
          trendType="positive"
          onClick={() => onNavigate('payments')}
        />

        {/* Metric 4: Monthly Collection */}
        <StatCard
          label="Monthly Collection (MTD)"
          value={formatINR(summary.monthlyCollection)}
          subValue={`P: ${formatINR(summary.principalReceivedMonth)} · I: ${formatINR(summary.interestReceivedMonth)}`}
          icon={ArrowDownRight}
          trendText="Oct 2024 to date"
          trendType="positive"
          onClick={() => onNavigate('payments')}
        />

        {/* Metric 5: Interest Due */}
        <StatCard
          label="Interest Accrued & Due"
          value={formatINR(summary.interestDue)}
          subValue="Receivable from active accounts"
          icon={Clock}
          trendText="Due this cycle"
          trendType="neutral"
          onClick={() => onNavigate('payments')}
        />

        {/* Metric 6: Pending & Overdue Payments */}
        <StatCard
          label="Overdue / At-Risk Balance"
          value={formatINR(summary.overduePaymentsAmount)}
          subValue={`${summary.pendingPaymentsCount} accounts requiring follow-up`}
          icon={AlertTriangle}
          trendText={summary.pendingPaymentsCount > 0 ? 'Requires attention' : 'All accounts current'}
          trendType={summary.pendingPaymentsCount > 0 ? 'negative' : 'positive'}
          onClick={() => onNavigate('clients')}
        />

        {/* Metric 7: Upcoming Renewals */}
        <StatCard
          label="Upcoming Renewals (45 Days)"
          value={String(summary.upcomingRenewalsCount)}
          subValue="Loans maturing shortly"
          icon={RefreshCw}
          trendText="Renewal pipeline"
          trendType="neutral"
          onClick={() => onNavigate('clients')}
        />

        {/* Metric 8: Investor Capital Deployed */}
        <StatCard
          label="Investor Capital Deployed"
          value={formatINR(summary.totalInvestorCapital)}
          subValue={`Monthly return obligation: ${formatINR(summary.monthlyInvestorObligation)}`}
          icon={TrendingUp}
          trendText="Active funding base"
          trendType="positive"
          onClick={() => onNavigate('investors')}
        />
      </div>

      {/* Middle Dual Section: Overdue Attention Queue & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overdue & Pending Attention Queue */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Payment Follow-Up & Overdue Queue
              </h2>
              <p className="text-xs text-slate-500">
                Accounts with pending interest or overdue maturity
              </p>
            </div>
            <button
              onClick={() => onNavigate('clients')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View all clients</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {overdueLoans.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                All client accounts are currently paid up and in good standing.
              </div>
            ) : (
              overdueLoans.map((loan) => (
                <div
                  key={loan.id}
                  className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{loan.clientName}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono text-slate-600">{loan.loanId}</span>
                      <StatusText status={loan.status} />
                    </div>
                    <div className="text-slate-500 mt-1 flex items-center gap-2">
                      <span>Due: <span className="font-mono text-slate-700">{formatDate(loan.nextPaymentDueDate)}</span></span>
                      <span>·</span>
                      <span>Interest Due: <span className="font-mono font-semibold text-rose-700 tabular-nums">{formatINR(loan.interestDue)}</span></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={onOpenRecordPayment}
                      className="px-2.5 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                    >
                      Collect Now
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Financial Receipts */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Payment Collections
              </h2>
              <p className="text-xs text-slate-500">
                Latest cleared receipts & bank settlements
              </p>
            </div>
            <button
              onClick={() => onNavigate('payments')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View all payments</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                  <th className="pb-2">Receipt & Date</th>
                  <th className="pb-2">Client</th>
                  <th className="pb-2">Mode / UTR</th>
                  <th className="pb-2 text-right">Amount (INR)</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5">
                      <div className="font-mono font-semibold text-slate-900">{p.receiptNo}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{formatDate(p.paymentDate)}</div>
                    </td>
                    <td className="py-2.5">
                      <div className="font-medium text-slate-900">{p.clientName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{p.loanReference}</div>
                    </td>
                    <td className="py-2.5">
                      <div className="text-slate-700">{p.paymentMode}</div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-[100px]">
                        {p.utrNumber}
                      </div>
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {formatINR(p.amount)}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => onViewReceipt(p)}
                        className="text-xs text-indigo-600 hover:text-indigo-900 font-medium cursor-pointer"
                      >
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
