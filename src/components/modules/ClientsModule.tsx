import React, { useState, useEffect } from 'react';
import {
  Search,
  UserPlus,
  Filter,
  Eye,
  FileSpreadsheet,
  AlertCircle,
  PlusCircle,
  Shield,
  Phone,
  Mail,
  MapPin,
  Building,
  CheckCircle2,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';
import { Client, ClientStatus, Loan, Payment, RiskLevel } from '../../types/crm';
import { dataService } from '../../services/dataService';
import { formatDate, formatINR } from '../../services/financialUtils';
import { StatusText } from '../ui/StatusText';
import { Modal } from '../ui/Modal';

interface ClientsModuleProps {
  onOpenRecordPaymentWithClient?: (clientId: string, loanId?: string) => void;
  onViewReceipt?: (payment: Payment) => void;
}

export const ClientsModule: React.FC<ClientsModuleProps> = ({
  onOpenRecordPaymentWithClient,
  onViewReceipt
}) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientStatus | 'risk_high'>('all');

  // Selected client for Profile view
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [profileTab, setProfileTab] = useState<'loan' | 'schedule' | 'history' | 'profile'>('loan');

  // Modals
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [isSanctionLoanModalOpen, setIsSanctionLoanModalOpen] = useState(false);
  const [isLifecycleModalOpen, setIsLifecycleModalOpen] = useState(false);
  const [lifecycleNewStatus, setLifecycleNewStatus] = useState<ClientStatus>('closed');
  const [lifecycleReason, setLifecycleReason] = useState('');

  // Form states for New Client
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPan, setNewClientPan] = useState('');
  const [newClientAadhaar, setNewClientAadhaar] = useState('');
  const [newClientAddress, setNewClientAddress] = useState('');
  const [newClientBusiness, setNewClientBusiness] = useState('');
  const [newClientBusinessType, setNewClientBusinessType] = useState('');
  const [newClientRisk, setNewClientRisk] = useState<RiskLevel>('low');
  const [newClientNotes, setNewClientNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Form states for Sanctioning New Loan
  const [loanPrincipal, setLoanPrincipal] = useState<number>(1000000);
  const [loanTenure, setLoanTenure] = useState<number>(12);
  const [loanAnnualRate, setLoanAnnualRate] = useState<number>(18.0);
  const [loanModel, setLoanModel] = useState<'reducing' | 'flat'>('reducing');
  const [loanPurpose, setLoanPurpose] = useState('');
  const [loanCollateral, setLoanCollateral] = useState('');

  const refreshData = () => {
    const cls = dataService.getClients();
    const lns = dataService.getLoans();
    setClients(cls);
    setLoans(lns);
    if (selectedClient) {
      const refreshed = cls.find((c) => c.id === selectedClient.id);
      if (refreshed) setSelectedClient(refreshed);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Filter clients
  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm) ||
      client.clientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.panNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.businessName.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'all') return true;
    if (statusFilter === 'risk_high') return client.riskRating === 'high';
    return client.status === statusFilter;
  });

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientPhone || !newClientPan) {
      setFormError('Please fill all mandatory fields (Name, Phone, PAN).');
      return;
    }

    const created = dataService.createClient({
      fullName: newClientName,
      phone: newClientPhone,
      email: newClientEmail || `${newClientName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      panNumber: newClientPan.toUpperCase(),
      aadhaarLast4: newClientAadhaar || '0000',
      address: newClientAddress || 'City Office, Commercial District',
      city: 'Mumbai',
      state: 'Maharashtra',
      businessName: newClientBusiness || `${newClientName} Enterprises`,
      businessType: newClientBusinessType || 'General Trading',
      status: 'active',
      riskRating: newClientRisk,
      creditScore: 750,
      notes: newClientNotes
    });

    setIsAddClientModalOpen(false);
    resetNewClientForm();
    refreshData();
    setSelectedClient(created);
  };

  const resetNewClientForm = () => {
    setNewClientName('');
    setNewClientPhone('');
    setNewClientEmail('');
    setNewClientPan('');
    setNewClientAadhaar('');
    setNewClientAddress('');
    setNewClientBusiness('');
    setNewClientBusinessType('');
    setNewClientRisk('low');
    setNewClientNotes('');
    setFormError('');
  };

  const handleSanctionLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    const startDate = new Date().toISOString().split('T')[0];
    const matDate = new Date();
    matDate.setMonth(matDate.getMonth() + loanTenure);
    const maturityDate = matDate.toISOString().split('T')[0];

    const monthlyInterest = Math.round((loanPrincipal * (loanAnnualRate / 100)) / 12);
    const monthlyRate = loanAnnualRate / (12 * 100);
    const factor = Math.pow(1 + monthlyRate, loanTenure);
    const emiAmount =
      loanModel === 'reducing'
        ? Math.round((loanPrincipal * monthlyRate * factor) / (factor - 1))
        : Math.round((loanPrincipal + (loanPrincipal * (loanAnnualRate / 100) * (loanTenure / 12))) / loanTenure);

    dataService.createLoan({
      clientId: selectedClient.id,
      clientName: selectedClient.fullName,
      principalAmount: loanPrincipal,
      principalOutstanding: loanPrincipal,
      interestRateAnnual: loanAnnualRate,
      interestRatePerMonth: Number((loanAnnualRate / 12).toFixed(2)),
      calculationModel: loanModel,
      tenureMonths: loanTenure,
      startDate,
      maturityDate,
      status: 'active',
      interestDue: 0,
      nextPaymentDueDate: startDate,
      monthlyInterestAmount: monthlyInterest,
      emiAmount,
      paymentFrequency: 'monthly',
      purpose: loanPurpose || 'Working capital and seasonal inventory procurement',
      collateralDescription: loanCollateral || 'Personal guarantee and stock hypothecation'
    });

    setIsSanctionLoanModalOpen(false);
    refreshData();
  };

  const handleUpdateLifecycle = () => {
    if (!selectedClient) return;
    dataService.updateClient(
      selectedClient.id,
      { status: lifecycleNewStatus },
      lifecycleReason || `Lifecycle state changed to ${lifecycleNewStatus}`
    );
    setIsLifecycleModalOpen(false);
    setLifecycleReason('');
    refreshData();
  };

  // Active client loan & payments
  const clientLoans = selectedClient ? loans.filter((l) => l.clientId === selectedClient.id) : [];
  const primaryLoan = clientLoans.length > 0 ? clientLoans[0] : null;
  const clientPayments = selectedClient
    ? dataService.getPayments().filter((p) => p.clientId === selectedClient.id)
    : [];

  return (
    <div className="space-y-5">
      {/* Search, Filter Bar, and Header Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-slate-200/90 rounded-xl">
        <div className="flex flex-wrap items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by client name, business, phone, PAN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                statusFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({clients.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                statusFilter === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active ({clients.filter((c) => c.status === 'active').length})
            </button>
            <button
              onClick={() => setStatusFilter('closed')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                statusFilter === 'closed' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Closed
            </button>
            <button
              onClick={() => setStatusFilter('risk_high')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                statusFilter === 'risk_high' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              High Risk
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsAddClientModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>New Client Onboarding</span>
        </button>
      </div>

      {/* Main Grid: Client List on Left, Selected Client Details on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Client Directory Table (7 columns) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Client Accounts ({filteredClients.length})
            </span>
            <span className="text-[11px] text-slate-400">Click row to inspect full profile</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Client</th>
                  <th className="py-2.5 px-3">Business</th>
                  <th className="py-2.5 px-3">Phone / PAN</th>
                  <th className="py-2.5 px-3 text-right">Outstanding (INR)</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                      No client accounts matching current search/filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((client) => {
                    const clientLoan = loans.find((l) => l.id === client.activeLoanId);
                    const isSelected = selectedClient?.id === client.id;
                    return (
                      <tr
                        key={client.id}
                        onClick={() => setSelectedClient(client)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-indigo-50/50 font-medium' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-900">{client.fullName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{client.clientId}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-slate-800 truncate max-w-[140px]">{client.businessName}</div>
                          <div className="text-[10px] text-slate-400">{client.businessType}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-mono text-slate-700">{client.phone}</div>
                          <div className="text-[10px] font-mono text-slate-400">PAN: {client.panNumber}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {clientLoan ? formatINR(clientLoan.principalOutstanding) : '₹0'}
                        </td>
                        <td className="py-3 px-3">
                          <StatusText status={client.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Client Detail Card (5 columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col">
          {selectedClient ? (
            <div className="space-y-4">
              {/* Header Profile Info */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">{selectedClient.fullName}</h2>
                    <StatusText status={selectedClient.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {selectedClient.businessName} · <span className="font-mono">{selectedClient.clientId}</span>
                  </div>
                </div>

                {/* Lifecycle status change dropdown trigger */}
                <button
                  onClick={() => {
                    setLifecycleNewStatus(selectedClient.status === 'active' ? 'closed' : 'active');
                    setIsLifecycleModalOpen(true);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Change Status
                </button>
              </div>

              {/* Sub-tabs for Client Profile */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
                <button
                  onClick={() => setProfileTab('loan')}
                  className={`flex-1 py-1 rounded font-medium transition-colors cursor-pointer ${
                    profileTab === 'loan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Active Loan
                </button>
                <button
                  onClick={() => setProfileTab('schedule')}
                  className={`flex-1 py-1 rounded font-medium transition-colors cursor-pointer ${
                    profileTab === 'schedule' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Schedule
                </button>
                <button
                  onClick={() => setProfileTab('history')}
                  className={`flex-1 py-1 rounded font-medium transition-colors cursor-pointer ${
                    profileTab === 'history' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Payments ({clientPayments.length})
                </button>
                <button
                  onClick={() => setProfileTab('profile')}
                  className={`flex-1 py-1 rounded font-medium transition-colors cursor-pointer ${
                    profileTab === 'profile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  KYC Info
                </button>
              </div>

              {/* Tab 1: Active Loan Details */}
              {profileTab === 'loan' && (
                <div className="space-y-3 text-xs">
                  {primaryLoan ? (
                    <>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">Loan #{primaryLoan.loanId}</span>
                          <StatusText status={primaryLoan.status} />
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div>
                            <span className="text-[11px] text-slate-500">Principal Disbursed</span>
                            <div className="font-mono font-bold text-slate-900">
                              {formatINR(primaryLoan.principalAmount)}
                            </div>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500">Current Outstanding</span>
                            <div className="font-mono font-bold text-indigo-700">
                              {formatINR(primaryLoan.principalOutstanding)}
                            </div>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500">Interest Accrued Due</span>
                            <div className="font-mono font-bold text-rose-700">
                              {formatINR(primaryLoan.interestDue)}
                            </div>
                          </div>
                          <div>
                            <span className="text-[11px] text-slate-500">Monthly EMI</span>
                            <div className="font-mono font-bold text-slate-900">
                              {formatINR(primaryLoan.emiAmount)}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                          <span>Tenure: {primaryLoan.tenureMonths} Mos</span>
                          <span>·</span>
                          <span>Rate: {primaryLoan.interestRateAnnual}% ({primaryLoan.calculationModel})</span>
                          <span>·</span>
                          <span>Maturity: {formatDate(primaryLoan.maturityDate)}</span>
                        </div>
                      </div>

                      {primaryLoan.collateralDescription && (
                        <div className="p-2.5 bg-slate-50/60 rounded border border-slate-200 text-[11px] text-slate-600">
                          <span className="font-semibold text-slate-700">Collateral / Security: </span>
                          {primaryLoan.collateralDescription}
                        </div>
                      )}

                      <div className="pt-2 flex items-center gap-2">
                        <button
                          onClick={() => onOpenRecordPaymentWithClient?.(selectedClient.id, primaryLoan.id)}
                          className="flex-1 py-1.5 px-3 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer text-center"
                        >
                          Collect Payment
                        </button>
                        <button
                          onClick={() => setIsSanctionLoanModalOpen(true)}
                          className="py-1.5 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          + New Facility
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 border border-dashed border-slate-200 rounded-lg">
                      <p className="text-xs text-slate-500 mb-2">No active loan under this client.</p>
                      <button
                        onClick={() => setIsSanctionLoanModalOpen(true)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                      >
                        Sanction New Loan Facility
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Repayment Schedule */}
              {profileTab === 'schedule' && (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 flex items-center justify-between">
                    <span>Installment Schedule ({primaryLoan?.schedule.length || 0} terms)</span>
                    <span className="font-mono text-[11px]">Due Date Standard</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-[11px] text-left">
                      <thead className="bg-slate-50 sticky top-0 text-slate-500 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-2"># Due Date</th>
                          <th className="p-2 text-right">EMI (₹)</th>
                          <th className="p-2 text-right">Principal</th>
                          <th className="p-2 text-right">Balance</th>
                          <th className="p-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {primaryLoan?.schedule.map((item) => (
                          <tr key={item.installmentNumber} className="hover:bg-slate-50">
                            <td className="p-2 font-mono">
                              #{item.installmentNumber} {formatDate(item.dueDate)}
                            </td>
                            <td className="p-2 text-right font-mono tabular-nums">
                              {formatINR(item.emiAmount)}
                            </td>
                            <td className="p-2 text-right font-mono tabular-nums text-slate-600">
                              {formatINR(item.principalComponent)}
                            </td>
                            <td className="p-2 text-right font-mono tabular-nums font-medium text-slate-900">
                              {formatINR(item.balancePrincipal)}
                            </td>
                            <td className="p-2">
                              <StatusText status={item.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 3: Payment History */}
              {profileTab === 'history' && (
                <div className="space-y-2">
                  <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 sticky top-0">
                        <tr>
                          <th className="p-2">Receipt & Date</th>
                          <th className="p-2">Mode</th>
                          <th className="p-2 text-right">Amount (₹)</th>
                          <th className="p-2 text-right">View</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {clientPayments.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-xs text-slate-400">
                              No payment receipts recorded yet.
                            </td>
                          </tr>
                        ) : (
                          clientPayments.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="p-2 font-mono">
                                <div className="font-semibold text-slate-900">{p.receiptNo}</div>
                                <div className="text-[10px] text-slate-400">{formatDate(p.paymentDate)}</div>
                              </td>
                              <td className="p-2 text-slate-600">{p.paymentMode}</td>
                              <td className="p-2 text-right font-mono font-bold text-slate-900 tabular-nums">
                                {formatINR(p.amount)}
                              </td>
                              <td className="p-2 text-right">
                                <button
                                  onClick={() => onViewReceipt?.(p)}
                                  className="text-indigo-600 hover:text-indigo-800 text-[11px] font-medium cursor-pointer"
                                >
                                  Receipt
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 4: KYC & Notes */}
              {profileTab === 'profile' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[11px] text-slate-500">PAN Card Number</span>
                        <div className="font-mono font-semibold text-slate-900">{selectedClient.panNumber}</div>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-500">Aadhaar (Last 4)</span>
                        <div className="font-mono font-semibold text-slate-900">XXXX-XXXX-{selectedClient.aadhaarLast4}</div>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-500">Phone</span>
                        <div className="font-mono text-slate-900">{selectedClient.phone}</div>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-500">Credit Score</span>
                        <div className="font-mono font-semibold text-emerald-700">{selectedClient.creditScore} / 900</div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-[11px] text-slate-500">Business Address</span>
                      <div className="text-slate-800">{selectedClient.address}, {selectedClient.city}, {selectedClient.state}</div>
                    </div>
                  </div>

                  {selectedClient.notes && (
                    <div className="p-2.5 bg-slate-50 rounded border border-slate-200 text-slate-600 text-xs">
                      <span className="font-semibold text-slate-700">Account Notes: </span>
                      {selectedClient.notes}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <Eye className="w-8 h-8 mb-2 text-slate-300" />
              <p className="text-xs font-medium">Select a client from the table to view repayment schedules and profile.</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: Add New Client */}
      <Modal
        isOpen={isAddClientModalOpen}
        onClose={() => setIsAddClientModalOpen(false)}
        title="Onboard New Client"
        subtitle="Register client entity with statutory KYC details"
        maxWidth="2xl"
      >
        <form onSubmit={handleAddClient} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                placeholder="e.g. Ramesh Chandra Patel"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newClientPhone}
                onChange={(e) => setNewClientPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                PAN Card Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={10}
                value={newClientPan}
                onChange={(e) => setNewClientPan(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Aadhaar (Last 4 Digits)</label>
              <input
                type="text"
                maxLength={4}
                value={newClientAadhaar}
                onChange={(e) => setNewClientAadhaar(e.target.value)}
                placeholder="e.g. 8812"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Business Trade Name</label>
              <input
                type="text"
                value={newClientBusiness}
                onChange={(e) => setNewClientBusiness(e.target.value)}
                placeholder="e.g. Patel Hardware & Steel"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Business Category</label>
              <input
                type="text"
                value={newClientBusinessType}
                onChange={(e) => setNewClientBusinessType(e.target.value)}
                placeholder="e.g. Building Materials Wholesale"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Business Address</label>
            <input
              type="text"
              value={newClientAddress}
              onChange={(e) => setNewClientAddress(e.target.value)}
              placeholder="Shop / Unit address, City, State"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Initial Risk Tier</label>
              <select
                value={newClientRisk}
                onChange={(e) => setNewClientRisk(e.target.value as RiskLevel)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="low">Low Risk (Tier 1)</option>
                <option value="medium">Medium Risk (Tier 2)</option>
                <option value="high">High Risk (Tier 3)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email (Optional)</label>
              <input
                type="email"
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                placeholder="client@domain.com"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Underwriting Notes</label>
            <textarea
              rows={2}
              value={newClientNotes}
              onChange={(e) => setNewClientNotes(e.target.value)}
              placeholder="Turnover verification, reference check remarks..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddClientModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Complete Onboarding
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Sanction New Loan Facility */}
      <Modal
        isOpen={isSanctionLoanModalOpen}
        onClose={() => setIsSanctionLoanModalOpen(false)}
        title={`Sanction Loan Facility for ${selectedClient?.fullName}`}
        subtitle="Issue commercial credit terms with repayment amortization"
        maxWidth="lg"
      >
        <form onSubmit={handleSanctionLoan} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Principal Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="10000"
                required
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tenure (Months) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="60"
                required
                value={loanTenure}
                onChange={(e) => setLoanTenure(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Annual Interest Rate (% p.a.) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={loanAnnualRate}
                onChange={(e) => setLoanAnnualRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Interest Calculation Model</label>
              <select
                value={loanModel}
                onChange={(e) => setLoanModel(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="reducing">Reducing Balance EMI</option>
                <option value="flat">Flat Interest Rate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Loan Purpose</label>
            <input
              type="text"
              value={loanPurpose}
              onChange={(e) => setLoanPurpose(e.target.value)}
              placeholder="e.g. Festive seasonal inventory advance"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Collateral & Security</label>
            <input
              type="text"
              value={loanCollateral}
              onChange={(e) => setLoanCollateral(e.target.value)}
              placeholder="e.g. Stock hypothecation & post-dated cheques"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsSanctionLoanModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Sanction & Generate Schedule
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Lifecycle Status Change Dialog */}
      <Modal
        isOpen={isLifecycleModalOpen}
        onClose={() => setIsLifecycleModalOpen(false)}
        title="Update Client Lifecycle Status"
        subtitle={`Mandatory audit reason required to transition ${selectedClient?.fullName}`}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target Status</label>
            <select
              value={lifecycleNewStatus}
              onChange={(e) => setLifecycleNewStatus(e.target.value as ClientStatus)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="active">Active (Normal Operations)</option>
              <option value="closed">Closed (Settled All Balances)</option>
              <option value="archived">Archived (Historical Record Only)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Audit Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={lifecycleReason}
              onChange={(e) => setLifecycleReason(e.target.value)}
              placeholder="Explain justification for state modification..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsLifecycleModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdateLifecycle}
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Commit Status Change
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
