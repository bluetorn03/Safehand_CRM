import React from 'react';
import { Printer, Download, CheckCircle2, Building, ShieldCheck } from 'lucide-react';
import { FinancialConfig, Payment } from '../../types/crm';
import { formatDate, formatINR, numberToIndianWords } from '../../services/financialUtils';

interface PrintableReceiptProps {
  payment: Payment;
  config: FinancialConfig;
  onClose?: () => void;
}

export const PrintableReceipt: React.FC<PrintableReceiptProps> = ({
  payment,
  config,
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  const words = numberToIndianWords(payment.amount);

  return (
    <div className="bg-white p-6 sm:p-8 max-w-2xl mx-auto rounded-xl border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0">
      {/* Action buttons (hidden on print) */}
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100 no-print">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Digitally Verified Receipt</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt (A4 / Thermal)</span>
          </button>
        </div>
      </div>

      {/* Official Receipt Paper Container */}
      <div className="border border-slate-300 rounded-lg p-6 sm:p-8 bg-white relative overflow-hidden">
        {/* Subtle Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none text-6xl font-black text-slate-900 rotate-[-25deg]">
          FINVEDA VOUCHER
        </div>

        {/* Company Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                FV
              </div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                {config.companyName}
              </h1>
            </div>
            <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
              {config.address}, {config.city}, {config.state}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-mono">
              <span>GSTIN: {config.gstin}</span>
              <span>·</span>
              <span>PAN: {config.panNumber}</span>
              <span>·</span>
              <span>Phone: {config.phone}</span>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="inline-block px-2.5 py-1 text-[11px] font-bold text-slate-900 uppercase tracking-wider bg-slate-100 rounded">
              Payment Receipt
            </div>
            <div className="mt-2 text-xs text-slate-500">Receipt Number</div>
            <div className="font-mono text-sm font-bold text-slate-900">
              {payment.receiptNo}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Date: <span className="font-medium text-slate-900 font-mono">{formatDate(payment.paymentDate)}</span>
            </div>
          </div>
        </div>

        {/* Client & Loan Details Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-slate-100 text-xs">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Received From (Client)
            </div>
            <div className="font-bold text-slate-900 text-sm">{payment.clientName}</div>
            <div className="text-slate-600 mt-0.5">Loan Reference: <span className="font-mono font-medium">{payment.loanReference}</span></div>
          </div>
          <div className="sm:text-right">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Transaction Mode & Reference
            </div>
            <div className="font-medium text-slate-900">{payment.paymentMode}</div>
            <div className="font-mono text-slate-600 text-[11px] mt-0.5">
              UTR / Ref: <span className="text-slate-900 font-semibold">{payment.utrNumber || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="py-5">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Financial Allocation Breakdown
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-left">
                <th className="pb-2 font-semibold">Component</th>
                <th className="pb-2 font-semibold">Description</th>
                <th className="pb-2 font-semibold text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 font-medium text-slate-900">Principal Repayment</td>
                <td className="py-2.5 text-slate-500">Credit towards loan principal balance</td>
                <td className="py-2.5 font-mono text-right font-medium text-slate-900 tabular-nums">
                  {formatINR(payment.principalComponent, true)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-medium text-slate-900">Interest Component</td>
                <td className="py-2.5 text-slate-500">Accrued period interest settled</td>
                <td className="py-2.5 font-mono text-right font-medium text-slate-900 tabular-nums">
                  {formatINR(payment.interestComponent, true)}
                </td>
              </tr>
              {payment.penaltyComponent > 0 && (
                <tr>
                  <td className="py-2.5 font-medium text-rose-700">Late Fee / Penalty</td>
                  <td className="py-2.5 text-slate-500">Overdue delay charges</td>
                  <td className="py-2.5 font-mono text-right font-medium text-rose-700 tabular-nums">
                    {formatINR(payment.penaltyComponent, true)}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 font-bold text-slate-900">
                <td colSpan={2} className="pt-3 text-right text-xs uppercase tracking-wider">
                  Total Amount Received:
                </td>
                <td className="pt-3 text-right font-mono text-base tabular-nums">
                  {formatINR(payment.amount, true)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Amount in Words */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs text-slate-800 mb-6">
          <span className="font-semibold text-slate-600">Amount in Words: </span>
          <span className="font-medium italic">{words}</span>
        </div>

        {/* Remarks if any */}
        {payment.remarks && (
          <div className="mb-6 text-xs text-slate-600">
            <span className="font-semibold text-slate-700">Remarks: </span>
            {payment.remarks}
          </div>
        )}

        {/* Signatures & Footer Stamp */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-end justify-between gap-6 text-xs">
          <div className="text-slate-500 space-y-0.5">
            <div>Recorded by: <span className="text-slate-900 font-medium">{payment.recordedBy}</span></div>
            <div>Status: <span className="text-emerald-700 font-semibold">Verified & Ledger-Posted</span></div>
            <div className="text-[10px] text-slate-400 mt-1">This is a system-generated financial acknowledgment voucher.</div>
          </div>

          <div className="text-center sm:text-right">
            <div className="w-36 border-b border-slate-400 mb-1.5 pb-8 sm:ml-auto">
              {/* Authorized stamp representation */}
              <span className="text-[10px] text-slate-400 font-mono tracking-tight block">DIGITALLY SIGNED</span>
            </div>
            <div className="text-xs font-semibold text-slate-900">Authorized Signatory</div>
            <div className="text-[10px] text-slate-500">{config.tradeName}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
