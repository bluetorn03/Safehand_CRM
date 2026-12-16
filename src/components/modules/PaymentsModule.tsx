import React, { useState, useEffect } from 'react';
import {
  Search,
  PlusCircle,
  Printer,
  Download,
  Filter,
  Receipt,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
  Eye
} from 'lucide-react';
import { Payment, PaymentMode, PaymentStatus } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatDate, formatINR } from '../../services/financialUtils';
import { StatusText } from '../ui/StatusText';
import { Modal } from '../ui/Modal';
import { PrintableReceipt } from './PrintableReceipt';

interface PaymentsModuleProps {
  onOpenRecordPayment: () => void;
  onViewReceipt: (payment: Payment) => void;
}

export const PaymentsModule: React.FC<PaymentsModuleProps> = ({
  onOpenRecordPayment,
  onViewReceipt
}) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | PaymentMode>('all');
  const [selectedProofPayment, setSelectedProofPayment] = useState<Payment | null>(null);

  const refreshPayments = () => {
    setPayments(dataService.getPayments());
  };

  useEffect(() => {
    refreshPayments();
  }, []);

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.loanReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.utrNumber.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (modeFilter === 'all') return true;
    return payment.paymentMode === modeFilter;
  });

  // Calculate totals
  const totalAmount = filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalPrincipal = filteredPayments.reduce((acc, p) => acc + p.principalComponent, 0);
  const totalInterest = filteredPayments.reduce((acc, p) => acc + p.interestComponent, 0);

  return (
    <div className="space-y-5">
      {/* Search, Filter Bar and Record Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200/90 rounded-xl">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by receipt no, client name, UTR number, loan ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs overflow-x-auto max-w-full">
            <button
              onClick={() => setModeFilter('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                modeFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Modes
            </button>
            <button
              onClick={() => setModeFilter('NEFT/RTGS')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                modeFilter === 'NEFT/RTGS' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              NEFT / RTGS
            </button>
            <button
              onClick={() => setModeFilter('UPI')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                modeFilter === 'UPI' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              UPI
            </button>
            <button
              onClick={() => setModeFilter('Cheque')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                modeFilter === 'Cheque' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cheque
            </button>
            <button
              onClick={() => setModeFilter('Cash')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                modeFilter === 'Cash' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cash
            </button>
          </div>
        </div>

        <button
          onClick={onOpenRecordPayment}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Record Financial Payment</span>
        </button>
      </div>

      {/* Aggregate Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white border border-slate-200/90 rounded-xl text-xs">
        <div>
          <span className="text-slate-500">Filtered Collection Total:</span>
          <div className="font-mono font-bold text-base text-slate-900 tabular-nums">
            {formatINR(totalAmount)}
          </div>
        </div>
        <div>
          <span className="text-slate-500">Principal Component:</span>
          <div className="font-mono font-bold text-base text-slate-900 tabular-nums">
            {formatINR(totalPrincipal)}
          </div>
        </div>
        <div>
          <span className="text-slate-500">Interest Component:</span>
          <div className="font-mono font-bold text-base text-emerald-700 tabular-nums">
            {formatINR(totalInterest)}
          </div>
        </div>
      </div>

      {/* Payments History Ledger Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800">
            Payment Receipts Ledger ({filteredPayments.length} entries)
          </span>
          <span className="text-[11px] text-slate-400">Strict double-entry ledger allocation</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                <th className="py-2.5 px-3">Receipt No</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Client & Loan</th>
                <th className="py-2.5 px-3">Mode & UTR</th>
                <th className="py-2.5 px-3 text-right">Principal</th>
                <th className="py-2.5 px-3 text-right">Interest</th>
                <th className="py-2.5 px-3 text-right">Total Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-slate-400">
                    No payment receipts found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-semibold text-slate-900">
                      {payment.receiptNo}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-900">{payment.clientName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{payment.loanReference}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-slate-800 font-medium">{payment.paymentMode}</div>
                      <div className="text-[10px] font-mono text-slate-400 truncate max-w-[130px]">
                        {payment.utrNumber}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                      {formatINR(payment.principalComponent)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700">
                      {formatINR(payment.interestComponent)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                      {formatINR(payment.amount)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusText status={payment.status} />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {payment.proofUrl && (
                          <button
                            onClick={() => setSelectedProofPayment(payment)}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                            title="Inspect Proof Attachment"
                          >
                            <FileCheck2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onViewReceipt(payment)}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Receipt</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Proof Lightbox Modal */}
      {selectedProofPayment && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedProofPayment(null)}
          title={`Payment Proof: ${selectedProofPayment.receiptNo}`}
          subtitle={`Uploaded for ${selectedProofPayment.clientName} (${selectedProofPayment.paymentMode})`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center min-h-[260px]">
              {selectedProofPayment.proofUrl ? (
                <img
                  src={selectedProofPayment.proofUrl}
                  alt="Payment receipt proof"
                  className="max-h-[380px] w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-slate-400">No image available</span>
              )}
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200 grid grid-cols-2 gap-2 text-slate-600">
              <div>
                <span className="font-semibold text-slate-700">UTR / Ref: </span>
                <span className="font-mono">{selectedProofPayment.utrNumber}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Amount: </span>
                <span className="font-mono font-bold text-slate-900">{formatINR(selectedProofPayment.amount)}</span>
              </div>
              <div className="col-span-2">
                <span className="font-semibold text-slate-700">Remarks: </span>
                {selectedProofPayment.remarks}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
