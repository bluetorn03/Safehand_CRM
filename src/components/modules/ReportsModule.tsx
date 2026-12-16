import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Calendar,
  Filter,
  Users,
  Coins,
  AlertTriangle,
  TrendingUp,
  FileText
} from 'lucide-react';
import { dataService } from '../../services/dataService';
import { formatDate, formatINR } from '../../services/financialUtils';

type ReportType = 'clients' | 'payments' | 'aging' | 'monthly_collection' | 'investor_yield';

export const ReportsModule: React.FC = () => {
  const [activeReport, setActiveReport] = useState<ReportType>('clients');

  const clients = dataService.getClients();
  const loans = dataService.getLoans();
  const payments = dataService.getPayments();
  const investors = dataService.getInvestors();

  // Helper to trigger real CSV download
  const downloadCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCSV = () => {
    if (activeReport === 'clients') {
      const headers = ['Client ID', 'Client Name', 'Business', 'Phone', 'PAN', 'Status', 'Principal Outstanding (INR)', 'Risk'];
      const rows = clients.map((c) => {
        const l = loans.find((loan) => loan.id === c.activeLoanId);
        return [
          c.clientId,
          c.fullName,
          c.businessName,
          c.phone,
          c.panNumber,
          c.status,
          l ? l.principalOutstanding : 0,
          c.riskRating
        ];
      });
      downloadCSV('finveda_client_summary_report', headers, rows);
    } else if (activeReport === 'payments') {
      const headers = ['Receipt No', 'Date', 'Client Name', 'Loan ID', 'Mode', 'UTR', 'Principal (INR)', 'Interest (INR)', 'Total Amount (INR)'];
      const rows = payments.map((p) => [
        p.receiptNo,
        p.paymentDate,
        p.clientName,
        p.loanReference,
        p.paymentMode,
        p.utrNumber,
        p.principalComponent,
        p.interestComponent,
        p.amount
      ]);
      downloadCSV('finveda_payment_collection_ledger', headers, rows);
    } else if (activeReport === 'aging') {
      const headers = ['Loan ID', 'Client Name', 'Outstanding (INR)', 'Interest Due (INR)', 'Due Date', 'Aging Status'];
      const rows = loans.map((l) => [
        l.loanId,
        l.clientName,
        l.principalOutstanding,
        l.interestDue,
        l.nextPaymentDueDate,
        l.status
      ]);
      downloadCSV('finveda_portfolio_aging_analysis', headers, rows);
    } else if (activeReport === 'monthly_collection') {
      const headers = ['Month', 'Total Projected (INR)', 'Total Collected (INR)', 'Interest Component (INR)', 'Principal Component (INR)'];
      const rows = [
        ['October 2024', 980000, 1162200, 118730, 822470],
        ['September 2024', 1050000, 1025000, 122000, 903000],
        ['August 2024', 950000, 960000, 115000, 845000]
      ];
      downloadCSV('finveda_monthly_collections', headers, rows);
    } else if (activeReport === 'investor_yield') {
      const headers = ['Investor ID', 'Name', 'Capital (INR)', 'Return Rate (% p.a.)', 'Monthly Payout (INR)', 'Total Returns Paid (INR)', 'Status'];
      const rows = investors.map((i) => [
        i.investorId,
        i.name,
        i.capitalDeployed,
        i.returnRatePa,
        i.monthlyReturnAmount,
        i.totalReturnsPaid,
        i.status
      ]);
      downloadCSV('finveda_investor_yield_statement', headers, rows);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar with Report Selector & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200/90 rounded-xl">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveReport('clients')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeReport === 'clients' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Client Summary
          </button>
          <button
            onClick={() => setActiveReport('payments')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeReport === 'payments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Collection Ledger
          </button>
          <button
            onClick={() => setActiveReport('aging')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeReport === 'aging' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Aging & Overdue Analysis
          </button>
          <button
            onClick={() => setActiveReport('monthly_collection')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeReport === 'monthly_collection' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly Collections
          </button>
          <button
            onClick={() => setActiveReport('investor_yield')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeReport === 'investor_yield' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Investor Yield Statement
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print View</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Report 1: Client Summary */}
      {activeReport === 'clients' && (
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Client Portfolio Master Summary ({clients.length} accounts)
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Currency in INR (₹)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Client ID</th>
                  <th className="py-2.5 px-3">Client Name & Business</th>
                  <th className="py-2.5 px-3">PAN</th>
                  <th className="py-2.5 px-3 text-right">Principal Disbursed</th>
                  <th className="py-2.5 px-3 text-right">Outstanding Bal</th>
                  <th className="py-2.5 px-3">Risk Rating</th>
                  <th className="py-2.5 px-3">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((c) => {
                  const loan = loans.find((l) => l.id === c.activeLoanId);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-mono font-semibold text-slate-900">{c.clientId}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{c.fullName}</div>
                        <div className="text-[11px] text-slate-500">{c.businessName}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">{c.panNumber}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {loan ? formatINR(loan.principalAmount) : '₹0'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                        {loan ? formatINR(loan.principalOutstanding) : '₹0'}
                      </td>
                      <td className="py-3 px-3 capitalize text-slate-700">{c.riskRating} Risk</td>
                      <td className="py-3 px-3 capitalize font-medium text-slate-800">{c.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Report 2: Payment Collection Ledger */}
      {activeReport === 'payments' && (
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Statutory Collection Ledger ({payments.length} receipts)
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Double-Entry Cleared Receipts</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Receipt No</th>
                  <th className="py-2.5 px-3">Payment Date</th>
                  <th className="py-2.5 px-3">Client & Loan</th>
                  <th className="py-2.5 px-3">Mode & UTR</th>
                  <th className="py-2.5 px-3 text-right">Principal Component</th>
                  <th className="py-2.5 px-3 text-right">Interest Component</th>
                  <th className="py-2.5 px-3 text-right">Gross Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 font-mono font-semibold text-slate-900">{p.receiptNo}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">{formatDate(p.paymentDate)}</td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{p.clientName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{p.loanReference}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-900">{p.paymentMode}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{p.utrNumber}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatINR(p.principalComponent)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700">
                      {formatINR(p.interestComponent)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                      {formatINR(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Report 3: Outstanding & Aging Analysis */}
      {activeReport === 'aging' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-slate-200/90 rounded-xl">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">Current (On Track)</div>
              <div className="text-xl font-bold text-slate-900 font-mono mt-1">₹78,70,000</div>
              <div className="text-[10px] text-emerald-700 mt-0.5">4 active loans</div>
            </div>
            <div className="p-4 bg-white border border-slate-200/90 rounded-xl">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">1 - 30 Days Overdue</div>
              <div className="text-xl font-bold text-amber-700 font-mono mt-1">₹18,20,000</div>
              <div className="text-[10px] text-amber-700 mt-0.5">1 account follow-up</div>
            </div>
            <div className="p-4 bg-white border border-slate-200/90 rounded-xl">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">31 - 60 Days Overdue</div>
              <div className="text-xl font-bold text-rose-700 font-mono mt-1">₹5,60,000</div>
              <div className="text-[10px] text-rose-700 mt-0.5">1 account in notice phase</div>
            </div>
            <div className="p-4 bg-white border border-slate-200/90 rounded-xl">
              <div className="text-[11px] text-slate-500 font-semibold uppercase">60+ Days (NPA / Legal)</div>
              <div className="text-xl font-bold text-slate-900 font-mono mt-1">₹0</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Zero defaulted accounts</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Loan Account Delinquency & Aging Schedule
              </span>
              <span className="text-[11px] text-slate-400 font-mono">Aging as of 16/10/2024</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                    <th className="py-2.5 px-3">Loan ID</th>
                    <th className="py-2.5 px-3">Client</th>
                    <th className="py-2.5 px-3 text-right">Principal Balance</th>
                    <th className="py-2.5 px-3 text-right">Interest Overdue</th>
                    <th className="py-2.5 px-3">Due Date</th>
                    <th className="py-2.5 px-3">Aging Bracket</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loans.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-mono font-semibold text-slate-900">{l.loanId}</td>
                      <td className="py-3 px-3 font-medium text-slate-900">{l.clientName}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                        {formatINR(l.principalOutstanding)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-rose-700">
                        {formatINR(l.interestDue)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">{formatDate(l.nextPaymentDueDate)}</td>
                      <td className="py-3 px-3 font-medium">
                        {l.status === 'overdue' ? (
                          <span className="text-rose-700 font-semibold">Overdue (15-30 Days)</span>
                        ) : (
                          <span className="text-emerald-700">Current (0 Days)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Report 4: Monthly Collections Forecast vs Actual */}
      {activeReport === 'monthly_collection' && (
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Monthly Financial Collections: Projection vs Cleared
            </span>
            <span className="text-[11px] text-slate-400">Quarterly Recovery Performance</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3 text-right">Target Forecast</th>
                  <th className="py-2.5 px-3 text-right">Actual Cleared</th>
                  <th className="py-2.5 px-3 text-right">Principal Cleared</th>
                  <th className="py-2.5 px-3 text-right">Interest Yield Cleared</th>
                  <th className="py-2.5 px-3 text-right">Recovery Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50/80 font-medium">
                  <td className="py-3 px-3 font-bold text-slate-900">October 2024 (MTD)</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">₹9,80,000</td>
                  <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">₹11,62,200</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">₹10,43,970</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700">₹1,18,230</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">118.6%</td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="py-3 px-3 font-medium text-slate-800">September 2024</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">₹10,50,000</td>
                  <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">₹10,25,000</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">₹9,03,000</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700">₹1,22,000</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-700">97.6%</td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="py-3 px-3 font-medium text-slate-800">August 2024</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">₹9,50,000</td>
                  <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">₹9,60,000</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">₹8,45,000</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700">₹1,15,000</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-700">101.0%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Report 5: Investor Yield Statement */}
      {activeReport === 'investor_yield' && (
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Investor Portfolio Yield & Payout Ledger
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Total Capital: ₹2,80,00,000</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Investor ID</th>
                  <th className="py-2.5 px-3">Investor Name</th>
                  <th className="py-2.5 px-3 text-right">Capital Deployed</th>
                  <th className="py-2.5 px-3 text-right">Annual Return</th>
                  <th className="py-2.5 px-3 text-right">Monthly Payout</th>
                  <th className="py-2.5 px-3 text-right">Total Disbursed</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {investors.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 font-mono font-semibold text-slate-900">{inv.investorId}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{inv.name}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900">
                      {formatINR(inv.capitalDeployed)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-indigo-700 font-semibold">
                      {inv.returnRatePa}% p.a.
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatINR(inv.monthlyReturnAmount)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-emerald-700">
                      {formatINR(inv.totalReturnsPaid)}
                    </td>
                    <td className="py-3 px-3 capitalize font-medium text-slate-800">{inv.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
