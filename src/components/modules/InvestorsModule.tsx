import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  UserPlus,
  Coins,
  History,
  FileText,
  AlertCircle,
  Building2,
  Calendar,
  Lock,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';
import { Investor, TermRevision, UserRole } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatDate, formatINR } from '../../services/financialUtils';
import { StatusText } from '../ui/StatusText';
import { Modal } from '../ui/Modal';

interface InvestorsModuleProps {
  userRole: UserRole;
}

export const InvestorsModule: React.FC<InvestorsModuleProps> = ({ userRole }) => {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);

  // Modals
  const [isAddInvestorOpen, setIsAddInvestorOpen] = useState(false);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [isTermRevisionOpen, setIsTermRevisionOpen] = useState(false);

  // Payout form
  const [payoutAmount, setPayoutAmount] = useState<number>(0);
  const [payoutMode, setPayoutMode] = useState('NEFT/RTGS');
  const [payoutUtr, setPayoutUtr] = useState('');

  // Term Revision form
  const [revisionNewRate, setRevisionNewRate] = useState<number>(12);
  const [revisionNewCapital, setRevisionNewCapital] = useState<number>(10000000);
  const [revisionEffectiveDate, setRevisionEffectiveDate] = useState(new Date().toISOString().split('T')[0]);
  const [revisionReason, setRevisionReason] = useState('');

  // New Investor form
  const [newInvName, setNewInvName] = useState('');
  const [newInvPhone, setNewInvPhone] = useState('');
  const [newInvEmail, setNewInvEmail] = useState('');
  const [newInvPan, setNewInvPan] = useState('');
  const [newInvCapital, setNewInvCapital] = useState<number>(5000000);
  const [newInvRate, setNewInvRate] = useState<number>(12.0);
  const [newInvBank, setNewInvBank] = useState('');
  const [newInvAccount, setNewInvAccount] = useState('');
  const [newInvIfsc, setNewInvIfsc] = useState('');

  const refreshInvestors = () => {
    const list = dataService.getInvestors();
    setInvestors(list);
    if (selectedInvestor) {
      const updated = list.find((i) => i.id === selectedInvestor.id);
      if (updated) setSelectedInvestor(updated);
    } else if (list.length > 0) {
      setSelectedInvestor(list[0]);
    }
  };

  useEffect(() => {
    refreshInvestors();
  }, []);

  // Primary stats
  const totalCapital = investors.reduce((acc, i) => acc + (i.status === 'active' ? i.capitalDeployed : 0), 0);
  const totalMonthlyReturns = investors.reduce((acc, i) => acc + (i.status === 'active' ? i.monthlyReturnAmount : 0), 0);
  const totalReturnsPaid = investors.reduce((acc, i) => acc + i.totalReturnsPaid, 0);

  const handleRecordPayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvestor) return;

    dataService.recordInvestorPayout(
      selectedInvestor.id,
      payoutAmount,
      payoutMode,
      payoutUtr || `NEFT-${Date.now()}`
    );

    setIsPayoutModalOpen(false);
    setPayoutUtr('');
    refreshInvestors();
  };

  const handleTermRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvestor) return;

    dataService.reviseInvestorTerms({
      investorId: selectedInvestor.id,
      newRate: revisionNewRate,
      newCapital: revisionNewCapital,
      effectiveDate: revisionEffectiveDate,
      reason: revisionReason
    });

    setIsTermRevisionOpen(false);
    setRevisionReason('');
    refreshInvestors();
  };

  const handleAddInvestor = (e: React.FormEvent) => {
    e.preventDefault();
    const monthlyReturn = Math.round((newInvCapital * (newInvRate / 100)) / 12);
    const startDate = new Date().toISOString().split('T')[0];
    const matDate = new Date();
    matDate.setFullYear(matDate.getFullYear() + 2);

    dataService.createInvestor({
      name: newInvName,
      phone: newInvPhone,
      email: newInvEmail || `${newInvName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      panNumber: newInvPan.toUpperCase(),
      capitalDeployed: newInvCapital,
      returnRatePa: newInvRate,
      monthlyReturnAmount: monthlyReturn,
      investmentDate: startDate,
      maturityDate: matDate.toISOString().split('T')[0],
      status: 'active',
      bankDetails: {
        bankName: newInvBank || 'HDFC Bank Ltd',
        accountNumber: newInvAccount || '5010029910291',
        ifsc: newInvIfsc || 'HDFC0000120',
        accountType: 'Current'
      }
    });

    setIsAddInvestorOpen(false);
    refreshInvestors();
  };

  return (
    <div className="space-y-5">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200/90 rounded-xl">
          <div className="text-xs text-slate-500 font-medium">Total Investor Capital</div>
          <div className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums mt-1">
            {formatINR(totalCapital)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Active funding portfolio across {investors.length} partners
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200/90 rounded-xl">
          <div className="text-xs text-slate-500 font-medium">Monthly Return Obligation</div>
          <div className="text-2xl font-bold tracking-tight text-indigo-700 tabular-nums mt-1">
            {formatINR(totalMonthlyReturns)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Disbursed monthly directly to partner accounts
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200/90 rounded-xl">
          <div className="text-xs text-slate-500 font-medium">Cumulative Returns Disbursed</div>
          <div className="text-2xl font-bold tracking-tight text-emerald-700 tabular-nums mt-1">
            {formatINR(totalReturnsPaid)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            100% timely statutory payout history
          </div>
        </div>
      </div>

      {/* Main Grid: Investor Directory & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Investor Directory (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Investor Partners ({investors.length})
            </span>
            {userRole === 'admin' ? (
              <button
                onClick={() => setIsAddInvestorOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Onboard Partner</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Admin only onboarding</span>
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Investor</th>
                  <th className="py-2.5 px-3 text-right">Capital (INR)</th>
                  <th className="py-2.5 px-3 text-right">Return Rate</th>
                  <th className="py-2.5 px-3 text-right">Monthly (INR)</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {investors.map((inv) => {
                  const isSelected = selectedInvestor?.id === inv.id;
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvestor(inv)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-indigo-50/50 font-medium' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{inv.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {inv.investorId} · PAN: {inv.panNumber}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                        {formatINR(inv.capitalDeployed)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-indigo-700 font-semibold">
                        {inv.returnRatePa}% p.a.
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700 tabular-nums">
                        {formatINR(inv.monthlyReturnAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <StatusText status={inv.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Selected Investor Detail, Bank Info & Term Revision History (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col space-y-4">
          {selectedInvestor ? (
            <>
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{selectedInvestor.name}</h2>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">
                    {selectedInvestor.investorId} · {selectedInvestor.phone}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setPayoutAmount(selectedInvestor.monthlyReturnAmount);
                      setIsPayoutModalOpen(true);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    Disburse Return
                  </button>

                  {userRole === 'admin' ? (
                    <button
                      onClick={() => {
                        setRevisionNewRate(selectedInvestor.returnRatePa);
                        setRevisionNewCapital(selectedInvestor.capitalDeployed);
                        setIsTermRevisionOpen(true);
                      }}
                      className="px-2.5 py-1 text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                    >
                      Revise Terms
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">Rate locked</span>
                  )}
                </div>
              </div>

              {/* Financial Snapshot */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500">Capital Deployed</span>
                  <div className="font-mono font-bold text-slate-900">
                    {formatINR(selectedInvestor.capitalDeployed)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Contract Rate</span>
                  <div className="font-mono font-bold text-indigo-700">
                    {selectedInvestor.returnRatePa}% per annum
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Monthly Payout</span>
                  <div className="font-mono font-bold text-slate-900">
                    {formatINR(selectedInvestor.monthlyReturnAmount)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Returns Disbursed</span>
                  <div className="font-mono font-bold text-emerald-700">
                    {formatINR(selectedInvestor.totalReturnsPaid)}
                  </div>
                </div>
              </div>

              {/* Bank Mandate Details */}
              <div className="p-3 bg-slate-50/60 border border-slate-200 rounded-lg text-xs space-y-1">
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Settlement Bank Account
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Bank:</span>
                  <span className="font-medium text-slate-900">{selectedInvestor.bankDetails.bankName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Account No:</span>
                  <span className="font-mono font-medium text-slate-900">{selectedInvestor.bankDetails.accountNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">IFSC Code:</span>
                  <span className="font-mono font-medium text-slate-900">{selectedInvestor.bankDetails.ifsc}</span>
                </div>
              </div>

              {/* Term Revision History */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>Term Revision History ({selectedInvestor.termRevisions.length})</span>
                  <span className="text-[10px] text-slate-400 font-mono">Statutory Audit</span>
                </div>

                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                  {selectedInvestor.termRevisions.length === 0 ? (
                    <div className="p-4 text-center text-slate-400">
                      No contractual term modifications recorded. Original terms active.
                    </div>
                  ) : (
                    selectedInvestor.termRevisions.map((rev) => (
                      <div key={rev.id} className="p-2.5 space-y-1 bg-white hover:bg-slate-50">
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="font-semibold text-slate-900">
                            Effective: {formatDate(rev.effectiveDate)}
                          </span>
                          <span className="text-indigo-600">
                            {rev.oldRate}% → {rev.newRate}%
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600">
                          Capital: {formatINR(rev.oldCapital)} → {formatINR(rev.newCapital)}
                        </div>
                        <div className="text-[10px] text-slate-500 italic">
                          "{rev.reason}" · Approved by {rev.approvedBy}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">
              Select an investor to view portfolio details.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Disburse Monthly Return */}
      <Modal
        isOpen={isPayoutModalOpen}
        onClose={() => setIsPayoutModalOpen(false)}
        title={`Disburse Monthly Return to ${selectedInvestor?.name}`}
        subtitle="Process scheduled interest yield payment"
        maxWidth="md"
      >
        <form onSubmit={handleRecordPayout} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Disbursal Amount (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-base font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Transfer Mode</label>
              <select
                value={payoutMode}
                onChange={(e) => setPayoutMode(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="NEFT/RTGS">NEFT / RTGS</option>
                <option value="IMPS">IMPS Immediate Transfer</option>
                <option value="Cheque">Cheque Voucher</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bank UTR Reference</label>
              <input
                type="text"
                value={payoutUtr}
                onChange={(e) => setPayoutUtr(e.target.value)}
                placeholder="e.g. HDFCR2024..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="p-3 bg-indigo-50/50 rounded border border-indigo-100 text-indigo-900">
            Account Destination: {selectedInvestor?.bankDetails.bankName} (A/C: {selectedInvestor?.bankDetails.accountNumber})
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsPayoutModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Confirm Payout
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Revise Investor Terms */}
      <Modal
        isOpen={isTermRevisionOpen}
        onClose={() => setIsTermRevisionOpen(false)}
        title={`Revise Contract Terms: ${selectedInvestor?.name}`}
        subtitle="Mandatory audit trail will be permanently recorded"
        maxWidth="md"
      >
        <form onSubmit={handleTermRevision} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                New Return Rate (% p.a.) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={revisionNewRate}
                onChange={(e) => setRevisionNewRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                New Capital Base (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="50000"
                required
                value={revisionNewCapital}
                onChange={(e) => setRevisionNewCapital(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Effective Date</label>
            <input
              type="date"
              value={revisionEffectiveDate}
              onChange={(e) => setRevisionEffectiveDate(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Revision Justification / Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={revisionReason}
              onChange={(e) => setRevisionReason(e.target.value)}
              placeholder="e.g. Additional tranche infusion of ₹50L with rate adjusted as per supplementary deed"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsTermRevisionOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Commit Term Revision
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Onboard New Investor */}
      <Modal
        isOpen={isAddInvestorOpen}
        onClose={() => setIsAddInvestorOpen(false)}
        title="Onboard New Investor Partner"
        subtitle="Register investor agreement with bank payout mandate"
        maxWidth="lg"
      >
        <form onSubmit={handleAddInvestor} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={newInvName}
                onChange={(e) => setNewInvName(e.target.value)}
                placeholder="e.g. Harshvardhan Goenka"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mobile Number *</label>
              <input
                type="text"
                required
                value={newInvPhone}
                onChange={(e) => setNewInvPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">PAN Number *</label>
              <input
                type="text"
                required
                maxLength={10}
                value={newInvPan}
                onChange={(e) => setNewInvPan(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={newInvEmail}
                onChange={(e) => setNewInvEmail(e.target.value)}
                placeholder="investor@domain.com"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Capital Investment (₹) *</label>
              <input
                type="number"
                required
                step="50000"
                value={newInvCapital}
                onChange={(e) => setNewInvCapital(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Agreed Return Rate (% p.a.) *</label>
              <input
                type="number"
                required
                step="0.1"
                value={newInvRate}
                onChange={(e) => setNewInvRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bank Name</label>
              <input
                type="text"
                value={newInvBank}
                onChange={(e) => setNewInvBank(e.target.value)}
                placeholder="e.g. ICICI Bank"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Account No.</label>
              <input
                type="text"
                value={newInvAccount}
                onChange={(e) => setNewInvAccount(e.target.value)}
                placeholder="e.g. 0012019948"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">IFSC Code</label>
              <input
                type="text"
                value={newInvIfsc}
                onChange={(e) => setNewInvIfsc(e.target.value.toUpperCase())}
                placeholder="ICIC0000012"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddInvestorOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Onboard Investor
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
