/**
 * Comprehensive TypeScript data models for FinVeda Financial CRM.
 * Structured for future 1:1 migration to PHP + MySQL relational schemas.
 */

export type ClientStatus = 'active' | 'closed' | 'archived';
export type RiskLevel = 'low' | 'medium' | 'high';
export type LoanStatus = 'active' | 'closed' | 'overdue' | 'renewed';
export type CalculationModel = 'flat' | 'reducing';
export type PaymentFrequency = 'monthly' | 'weekly' | 'bullet';
export type PaymentMode = 'NEFT/RTGS' | 'UPI' | 'Cash' | 'Cheque' | 'Net Banking';
export type PaymentStatus = 'verified' | 'pending_verification' | 'flagged';
export type InvestorStatus = 'active' | 'matured' | 'withdrawn';
export type DocumentCategory = 'kyc' | 'business' | 'financial' | 'agreement' | 'payment_proof';
export type ConfirmationType = 'payment_confirmation' | 'reminder_ack' | 'renewal_agreement' | 'address_verification';
export type CallDirection = 'inbound' | 'outbound';
export type CallPurpose = 'collection_reminder' | 'terms_discussion' | 'kyc_verification' | 'settlement_negotiation';
export type UserRole = 'admin' | 'staff';

export interface Client {
  id: string;
  clientId: string; // e.g. CLI-2024-001
  fullName: string;
  phone: string;
  email: string;
  panNumber: string;
  aadhaarLast4: string;
  address: string;
  city: string;
  state: string;
  businessName: string;
  businessType: string;
  status: ClientStatus;
  riskRating: RiskLevel;
  creditScore: number;
  totalLoansCount: number;
  activeLoanId?: string;
  createdAt: string; // YYYY-MM-DD
  notes: string;
}

export interface RepaymentScheduleItem {
  installmentNumber: number;
  dueDate: string; // YYYY-MM-DD
  emiAmount: number;
  principalComponent: number;
  interestComponent: number;
  balancePrincipal: number;
  status: 'paid' | 'pending' | 'overdue';
  paidDate?: string;
  receiptNo?: string;
}

export interface Loan {
  id: string;
  loanId: string; // e.g. LN-8841
  clientId: string;
  clientName: string;
  principalAmount: number;
  interestRatePerMonth: number; // e.g. 1.5% per month (18% p.a.)
  interestRateAnnual: number;
  calculationModel: CalculationModel;
  tenureMonths: number;
  startDate: string; // YYYY-MM-DD
  maturityDate: string; // YYYY-MM-DD
  status: LoanStatus;
  principalOutstanding: number;
  interestDue: number;
  totalPrincipalPaid: number;
  totalInterestPaid: number;
  nextPaymentDueDate: string;
  monthlyInterestAmount: number;
  emiAmount: number;
  paymentFrequency: PaymentFrequency;
  renewalCount: number;
  lastRenewalDate?: string;
  schedule: RepaymentScheduleItem[];
  purpose: string;
  collateralDescription?: string;
}

export interface Payment {
  id: string;
  receiptNo: string; // e.g. RCP-2026-1042
  clientId: string;
  clientName: string;
  loanId: string;
  loanReference: string;
  paymentDate: string; // YYYY-MM-DD
  amount: number;
  principalComponent: number;
  interestComponent: number;
  penaltyComponent: number;
  paymentMode: PaymentMode;
  utrNumber: string;
  proofUrl?: string;
  remarks: string;
  recordedBy: string;
  verifiedBy?: string;
  status: PaymentStatus;
  createdAt: string;
}

export interface TermRevision {
  id: string;
  investorId: string;
  effectiveDate: string;
  oldRate: number;
  newRate: number;
  oldCapital: number;
  newCapital: number;
  reason: string;
  approvedBy: string;
  timestamp: string;
}

export interface Investor {
  id: string;
  investorId: string; // e.g. INV-101
  name: string;
  phone: string;
  email: string;
  panNumber: string;
  capitalDeployed: number;
  returnRatePa: number; // e.g. 12%
  monthlyReturnAmount: number;
  investmentDate: string;
  maturityDate: string;
  status: InvestorStatus;
  totalReturnsPaid: number;
  pendingPayout: number;
  bankDetails: {
    bankName: string;
    accountNumber: string;
    ifsc: string;
    accountType: string;
  };
  termRevisions: TermRevision[];
}

export interface DocumentItem {
  id: string;
  entityType: 'client' | 'investor' | 'payment';
  entityId: string;
  entityName: string;
  title: string;
  category: DocumentCategory;
  fileType: 'pdf' | 'png' | 'jpg' | 'doc';
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  verified: boolean;
  previewUrl?: string;
  description?: string;
}

export interface WhatsAppConfirmation {
  id: string;
  clientId: string;
  clientName: string;
  paymentId?: string;
  receiptNo?: string;
  confirmationType: ConfirmationType;
  date: string;
  phone: string;
  remarks: string;
  uploaderName: string;
  screenshotUrl: string;
  verified: boolean;
}

export interface CallAccessLog {
  id: string;
  recordingId: string;
  accessedBy: string;
  accessedAt: string;
  ipAddress: string;
  device: string;
  reason: string;
}

export interface CallRecording {
  id: string;
  recordingId: string;
  clientId: string;
  clientName: string;
  phone: string;
  callDirection: CallDirection;
  durationSeconds: number;
  purpose: CallPurpose;
  timestamp: string; // ISO
  staffAgent: string;
  notes: string;
  audioUrl?: string;
  accessLogs: CallAccessLog[];
}

export interface AuditLog {
  id: string;
  entityType: 'client' | 'loan' | 'payment' | 'investor' | 'settings' | 'document';
  entityId: string;
  entityReference: string;
  field: string;
  oldValue: string;
  newValue: string;
  reason: string;
  remarks: string;
  performedBy: string;
  timestamp: string; // ISO or formatted DD/MM/YYYY HH:mm:ss
}

export interface FinancialConfig {
  companyName: string;
  tradeName: string;
  gstin: string;
  panNumber: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  receiptPrefix: string;
  currencySymbol: string;
  defaultInterestModel: CalculationModel;
  defaultPenaltyRatePerMonth: number;
  gracePeriodDays: number;
  currentRole: UserRole;
  currentUser: {
    name: string;
    email: string;
    role: UserRole;
  };
}

export interface DashboardSummary {
  activeClientsCount: number;
  totalClientsCount: number;
  principalOutstanding: number;
  interestDue: number;
  interestReceivedMonth: number;
  principalReceivedMonth: number;
  todayCollection: number;
  monthlyCollection: number;
  pendingPaymentsCount: number;
  overduePaymentsAmount: number;
  upcomingRenewalsCount: number;
  totalInvestorCapital: number;
  monthlyInvestorObligation: number;
}
