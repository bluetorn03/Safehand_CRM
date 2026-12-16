import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Client, Loan, PaymentMode } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatINR } from '../../services/financialUtils';
import { Upload, CheckCircle2, AlertCircle } from 'lucide-react';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedClientId?: string;
  preselectedLoanId?: string;
  onSuccess: () => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  preselectedClientId,
  preselectedLoanId,
  onSuccess
}) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);

  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [allocationStrategy, setAllocationStrategy] = useState<'interest_first' | 'principal_only' | 'custom'>('interest_first');
  const [principalComp, setPrincipalComp] = useState<number>(0);
  const [interestComp, setInterestComp] = useState<number>(0);
  const [penaltyComp, setPenaltyComp] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('NEFT/RTGS');
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  // Load clients & loans on open
  useEffect(() => {
    if (isOpen) {
      const allClients = dataService.getClients().filter((c) => c.status === 'active');
      const allLoans = dataService.getLoans().filter((l) => l.status === 'active' || l.status === 'overdue');
      setClients(allClients);
      setLoans(allLoans);

      const initClient = preselectedClientId || (allClients.length > 0 ? allClients[0].id : '');
      setSelectedClientId(initClient);

      const matchingLoans = allLoans.filter((l) => l.clientId === initClient);
      const initLoan = preselectedLoanId || (matchingLoans.length > 0 ? matchingLoans[0].id : '');
      setSelectedLoanId(initLoan);

      // Pre-fill EMI amount if loan exists
      const activeLoan = allLoans.find((l) => l.id === initLoan);
      if (activeLoan) {
        setAmount(activeLoan.emiAmount);
      }
      setError('');
    }
  }, [isOpen, preselectedClientId, preselectedLoanId]);

  // When client changes, filter available loans
  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    const matchingLoans = loans.filter((l) => l.clientId === clientId);
    if (matchingLoans.length > 0) {
      setSelectedLoanId(matchingLoans[0].id);
      setAmount(matchingLoans[0].emiAmount);
    } else {
      setSelectedLoanId('');
      setAmount(0);
    }
  };

  const selectedLoan = loans.find((l) => l.id === selectedLoanId);

  // Auto-calculate components based on allocation strategy and amount
  useEffect(() => {
    if (!selectedLoan || amount <= 0) {
      setPrincipalComp(0);
      setInterestComp(0);
      return;
    }

    if (allocationStrategy === 'interest_first') {
      const intDue = selectedLoan.interestDue || selectedLoan.monthlyInterestAmount;
      if (amount <= intDue) {
        setInterestComp(amount);
        setPrincipalComp(0);
      } else {
        setInterestComp(intDue);
        setPrincipalComp(amount - intDue);
      }
    } else if (allocationStrategy === 'principal_only') {
      setPrincipalComp(amount);
      setInterestComp(0);
    }
  }, [amount, allocationStrategy, selectedLoan]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) {
      setError('Please select a client.');
      return;
    }
    if (!selectedLoanId) {
      setError('Please select an active loan.');
      return;
    }
    if (!amount || amount <= 0) {
      setError('Please enter a valid payment amount greater than ₹0.');
      return;
    }
    if (paymentMode !== 'Cash' && !utrNumber.trim()) {
      setError('Please provide a UTR number or transaction reference.');
      return;
    }

    const totalSplit = principalComp + interestComp + penaltyComp;
    if (Math.abs(totalSplit - amount) > 1) {
      setError(`Breakdown total (${formatINR(totalSplit)}) does not equal payment amount (${formatINR(amount)}).`);
      return;
    }

    dataService.recordPayment({
      clientId: selectedClientId,
      loanId: selectedLoanId,
      amount,
      principalComponent: principalComp,
      interestComponent: interestComp,
      penaltyComponent: penaltyComp,
      paymentDate,
      paymentMode,
      utrNumber: utrNumber.trim() || 'CASH-REC',
      remarks: remarks.trim() || `${paymentMode} collection received on ${paymentDate}`,
      proofUrl: proofPreviewUrl
    });

    onSuccess();
    onClose();
  };

  const clientLoans = loans.filter((l) => l.clientId === selectedClientId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Financial Collection"
      subtitle="Issue verified collection receipt with principal & interest breakdown"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Client & Loan Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Client <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedClientId}
              onChange={(e) => handleClientChange(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.businessName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Active Loan Account <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedLoanId}
              onChange={(e) => setSelectedLoanId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
              disabled={clientLoans.length === 0}
            >
              {clientLoans.length === 0 ? (
                <option value="">No active loan accounts</option>
              ) : (
                clientLoans.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.loanId} — Outstanding: {formatINR(l.principalOutstanding)}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Current Loan Snapshot */}
        {selectedLoan && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <div className="text-[11px] text-slate-500">Principal Bal</div>
              <div className="font-mono font-bold text-slate-900">
                {formatINR(selectedLoan.principalOutstanding)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Interest Due</div>
              <div className="font-mono font-bold text-amber-700">
                {formatINR(selectedLoan.interestDue)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Monthly EMI</div>
              <div className="font-mono font-bold text-slate-900">
                {formatINR(selectedLoan.emiAmount)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Rate / Model</div>
              <div className="font-medium text-slate-900 capitalize">
                {selectedLoan.interestRateAnnual}% ({selectedLoan.calculationModel})
              </div>
            </div>
          </div>
        )}

        {/* Amount & Strategy */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Payment Amount Received (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. 229200"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Allocation Rule (Configurable)
            </label>
            <select
              value={allocationStrategy}
              onChange={(e) => setAllocationStrategy(e.target.value as any)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="interest_first">Interest First (Demo Rule A)</option>
              <option value="principal_only">Principal Only (Demo Rule B)</option>
              <option value="custom">Custom Split (Manual Breakdown)</option>
            </select>
          </div>
        </div>

        {/* Breakdown details */}
        <div className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-lg space-y-2">
          <div className="text-[11px] font-semibold text-indigo-900 uppercase tracking-wider">
            Ledger Component Allocation
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Principal (₹)</label>
              <input
                type="number"
                disabled={allocationStrategy !== 'custom'}
                value={principalComp}
                onChange={(e) => setPrincipalComp(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-slate-900 font-mono disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Interest (₹)</label>
              <input
                type="number"
                disabled={allocationStrategy !== 'custom'}
                value={interestComp}
                onChange={(e) => setInterestComp(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-slate-900 font-mono disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-0.5">Penalty / Late Fee</label>
              <input
                type="number"
                value={penaltyComp}
                onChange={(e) => setPenaltyComp(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded text-slate-900 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Payment Mode, UTR & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="NEFT/RTGS">NEFT / RTGS</option>
              <option value="UPI">UPI</option>
              <option value="Net Banking">Net Banking (IMPS)</option>
              <option value="Cheque">Cheque</option>
              <option value="Cash">Cash</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              UTR / Cheque No. {paymentMode !== 'Cash' && <span className="text-rose-500">*</span>}
            </label>
            <input
              type="text"
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
              placeholder={paymentMode === 'Cheque' ? 'e.g. CHQ-991204' : 'e.g. HDFCR202410...'}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required={paymentMode !== 'Cash'}
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Payment Date</label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
        </div>

        {/* Remarks & Proof Upload */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Remarks & Notes</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. October installment cleared"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Attach Payment Proof (Optional)
            </label>
            <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
              <Upload className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-slate-600 truncate">
                {proofFileName ? proofFileName : 'Choose receipt/screenshot...'}
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-all shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Generate Official Receipt</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
