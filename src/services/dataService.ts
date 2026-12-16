/**
 * Replaceable Data-Service Layer for FinVeda CRM.
 * Decouples all frontend UI views from backend architecture.
 * Designed for immediate drop-in replacement by PHP + MySQL API endpoints.
 */

import {
  AuditLog,
  CallRecording,
  Client,
  DashboardSummary,
  DocumentItem,
  FinancialConfig,
  Investor,
  Loan,
  Payment,
  TermRevision,
  WhatsAppConfirmation
} from '../types/crm';
import { generateReceiptNo, generateSchedule } from './financialUtils';

const STORAGE_KEY = 'finveda_crm_state_v1';

// Initial realistic seed dataset
const INITIAL_CONFIG: FinancialConfig = {
  companyName: 'FinVeda Capital & Financial Services Ltd.',
  tradeName: 'FinVeda Capital',
  gstin: '27AAECF2942F1Z8',
  panNumber: 'AAECF2942F',
  address: 'Suite 402, Trade Center, Bandra Kurla Complex',
  city: 'Mumbai',
  state: 'Maharashtra - 400051',
  phone: '+91 22 4988 7700',
  email: 'compliance@finvedacapital.in',
  receiptPrefix: 'RCP',
  currencySymbol: '₹',
  defaultInterestModel: 'reducing',
  defaultPenaltyRatePerMonth: 2.5,
  gracePeriodDays: 5,
  currentRole: 'admin',
  currentUser: {
    name: 'Vikramaditya Rao',
    email: 'v.rao@finvedacapital.in',
    role: 'admin'
  }
};

const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-001',
    clientId: 'CLI-2024-001',
    fullName: 'Rajesh Sharma',
    phone: '+91 98201 44521',
    email: 'rajesh.sharma@sharmaelec.in',
    panNumber: 'ABCPS4521M',
    aadhaarLast4: '7721',
    address: 'Shop No. 12, Lamington Road, Grant Road East',
    city: 'Mumbai',
    state: 'Maharashtra',
    businessName: 'Sharma Electronics & Electricals',
    businessType: 'Consumer Electronics Wholesale',
    status: 'active',
    riskRating: 'low',
    creditScore: 785,
    totalLoansCount: 2,
    activeLoanId: 'loan-001',
    createdAt: '2024-01-15',
    notes: 'Prompt payer with high turnover. Preferred client for festive stock financing.'
  },
  {
    id: 'cli-002',
    clientId: 'CLI-2024-002',
    fullName: 'Priya Verma',
    phone: '+91 98334 11290',
    email: 'priya@vermatextiles.com',
    panNumber: 'BKRPA9910K',
    aadhaarLast4: '3819',
    address: 'Plot 45, MIDC Industrial Area, Turbhe',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    businessName: 'Verma Handlooms & Textiles',
    businessType: 'Textile Manufacturing & Exports',
    status: 'active',
    riskRating: 'medium',
    creditScore: 712,
    totalLoansCount: 1,
    activeLoanId: 'loan-002',
    createdAt: '2024-03-20',
    notes: 'Seasonal business spikes during Q3/Q4. Has 1 overdue installment being settled.'
  },
  {
    id: 'cli-003',
    clientId: 'CLI-2024-003',
    fullName: 'Anil Deshmukh',
    phone: '+91 94220 88712',
    email: 'anil@omlogistics.co.in',
    panNumber: 'CQWPD3340L',
    aadhaarLast4: '6450',
    address: 'Warehouse Complex 3, Kalamboli Yard',
    city: 'Panvel',
    state: 'Maharashtra',
    businessName: 'Om Logistics & Fleet Carriers',
    businessType: 'Interstate Freight Logistics',
    status: 'active',
    riskRating: 'low',
    creditScore: 810,
    totalLoansCount: 3,
    activeLoanId: 'loan-003',
    createdAt: '2023-11-10',
    notes: 'Very reliable fleet owner with 14 heavy commercial vehicles. Excellent bank record.'
  },
  {
    id: 'cli-004',
    clientId: 'CLI-2024-004',
    fullName: 'Sunita Patil',
    phone: '+91 91672 33491',
    email: 'sunita.patil@krishnajewels.com',
    panNumber: 'DKPPJ8821F',
    aadhaarLast4: '5512',
    address: '22 Zaveri Bazaar, Kalbadevi',
    city: 'Mumbai',
    state: 'Maharashtra',
    businessName: 'Shri Krishna Jewelers',
    businessType: 'Retail Gold & Silver Ornaments',
    status: 'active',
    riskRating: 'low',
    creditScore: 790,
    totalLoansCount: 1,
    activeLoanId: 'loan-004',
    createdAt: '2024-05-12',
    notes: 'Backed by gold bullion collateral verified in locker 14-B.'
  },
  {
    id: 'cli-005',
    clientId: 'CLI-2024-005',
    fullName: 'Vikram Malhotra',
    phone: '+91 98110 56230',
    email: 'vikram@apexprecision.in',
    panNumber: 'AALPM7742R',
    aadhaarLast4: '9041',
    address: 'Sector 8, Bhosari Industrial Area',
    city: 'Pune',
    state: 'Maharashtra',
    businessName: 'Apex Precision Works',
    businessType: 'Automotive CNC Component Tooling',
    status: 'active',
    riskRating: 'medium',
    creditScore: 695,
    totalLoansCount: 2,
    activeLoanId: 'loan-005',
    createdAt: '2024-02-01',
    notes: 'Tier-2 OEM supplier. Subject to 45-day OEM receivable credit cycles.'
  },
  {
    id: 'cli-006',
    clientId: 'CLI-2024-006',
    fullName: 'Kavita Nair',
    phone: '+91 98450 77114',
    email: 'kavita@malabarspices.org',
    panNumber: 'BLCPN6219E',
    aadhaarLast4: '4190',
    address: 'Spice Market Yard, APMC Market 2',
    city: 'Vashi',
    state: 'Maharashtra',
    businessName: 'Malabar Spices & Agro Foods',
    businessType: 'Commodity Trading',
    status: 'active',
    riskRating: 'low',
    creditScore: 760,
    totalLoansCount: 1,
    activeLoanId: 'loan-006',
    createdAt: '2024-06-18',
    notes: 'Short-term seasonal loan for pepper & cardamom procurement.'
  },
  {
    id: 'cli-007',
    clientId: 'CLI-2023-018',
    fullName: 'Manoj Kumar',
    phone: '+91 97654 32188',
    email: 'manoj@saiagro.in',
    panNumber: 'CHSPK1102B',
    aadhaarLast4: '8834',
    address: 'Grampanchayat Road, Junnar',
    city: 'Pune',
    state: 'Maharashtra',
    businessName: 'Sai Agro Cold Chain',
    businessType: 'Cold Storage & Warehousing',
    status: 'closed',
    riskRating: 'low',
    creditScore: 825,
    totalLoansCount: 2,
    createdAt: '2023-04-10',
    notes: 'Previous loan LN-6120 fully repaid with zero overdue. Eligible for pre-approved limit.'
  },
  {
    id: 'cli-008',
    clientId: 'CLI-2022-009',
    fullName: 'Deepak Gupta',
    phone: '+91 93210 44990',
    email: 'deepak@citypharma.net',
    panNumber: 'ADFPG6678D',
    aadhaarLast4: '1288',
    address: 'B-10, Chemist Bhavan, Dawa Bazaar',
    city: 'Mumbai',
    state: 'Maharashtra',
    businessName: 'City Pharma Distributors',
    businessType: 'Pharmaceutical Distribution',
    status: 'archived',
    riskRating: 'high',
    creditScore: 590,
    totalLoansCount: 1,
    createdAt: '2022-09-01',
    notes: 'Business relocated out of state. Historical account preserved for statutory audit records.'
  }
];

const INITIAL_LOANS: Loan[] = [
  {
    id: 'loan-001',
    loanId: 'LN-8841',
    clientId: 'cli-001',
    clientName: 'Rajesh Sharma',
    principalAmount: 2500000,
    interestRatePerMonth: 1.5,
    interestRateAnnual: 18.0,
    calculationModel: 'reducing',
    tenureMonths: 12,
    startDate: '2024-01-15',
    maturityDate: '2025-01-15',
    status: 'active',
    principalOutstanding: 1450000,
    interestDue: 21750,
    totalPrincipalPaid: 1050000,
    totalInterestPaid: 215400,
    nextPaymentDueDate: '2024-11-15',
    monthlyInterestAmount: 21750,
    emiAmount: 229200,
    paymentFrequency: 'monthly',
    renewalCount: 0,
    purpose: 'Commercial inventory purchase for festive electronics expo',
    collateralDescription: 'Hypothecation of stock & post-dated cheques',
    schedule: generateSchedule(2500000, 18.0, 12, '2024-01-15', 'reducing')
  },
  {
    id: 'loan-002',
    loanId: 'LN-8855',
    clientId: 'cli-002',
    clientName: 'Priya Verma',
    principalAmount: 1800000,
    interestRatePerMonth: 1.75,
    interestRateAnnual: 21.0,
    calculationModel: 'flat',
    tenureMonths: 10,
    startDate: '2024-03-20',
    maturityDate: '2025-01-20',
    status: 'overdue',
    principalOutstanding: 1260000,
    interestDue: 63000,
    totalPrincipalPaid: 540000,
    totalInterestPaid: 157500,
    nextPaymentDueDate: '2024-10-20',
    monthlyInterestAmount: 31500,
    emiAmount: 211500,
    paymentFrequency: 'monthly',
    renewalCount: 0,
    purpose: 'Import of high-speed shuttleless weaving looms',
    collateralDescription: 'Loom machinery hypothecation & personal guarantee',
    schedule: generateSchedule(1800000, 21.0, 10, '2024-03-20', 'flat')
  },
  {
    id: 'loan-003',
    loanId: 'LN-8862',
    clientId: 'cli-003',
    clientName: 'Anil Deshmukh',
    principalAmount: 3500000,
    interestRatePerMonth: 1.4,
    interestRateAnnual: 16.8,
    calculationModel: 'reducing',
    tenureMonths: 18,
    startDate: '2023-11-10',
    maturityDate: '2025-05-10',
    status: 'active',
    principalOutstanding: 1820000,
    interestDue: 0,
    totalPrincipalPaid: 1680000,
    totalInterestPaid: 320400,
    nextPaymentDueDate: '2024-11-10',
    monthlyInterestAmount: 25480,
    emiAmount: 221200,
    paymentFrequency: 'monthly',
    renewalCount: 1,
    lastRenewalDate: '2024-05-10',
    purpose: 'Fleet maintenance and working capital for long-haul routes',
    collateralDescription: 'Commercial vehicle RC hypothecation (MH-04-G-4412, MH-04-G-4413)',
    schedule: generateSchedule(3500000, 16.8, 18, '2023-11-10', 'reducing')
  },
  {
    id: 'loan-004',
    loanId: 'LN-8878',
    clientId: 'cli-004',
    clientName: 'Sunita Patil',
    principalAmount: 4000000,
    interestRatePerMonth: 1.25,
    interestRateAnnual: 15.0,
    calculationModel: 'reducing',
    tenureMonths: 12,
    startDate: '2024-05-12',
    maturityDate: '2024-11-12', // Upcoming renewal!
    status: 'active',
    principalOutstanding: 3200000,
    interestDue: 40000,
    totalPrincipalPaid: 800000,
    totalInterestPaid: 210000,
    nextPaymentDueDate: '2024-11-12',
    monthlyInterestAmount: 40000,
    emiAmount: 360800,
    paymentFrequency: 'monthly',
    renewalCount: 0,
    purpose: 'Jewellery showroom seasonal exhibition advance',
    collateralDescription: 'Secured gold ornaments depository certificate in ICICI vault',
    schedule: generateSchedule(4000000, 15.0, 12, '2024-05-12', 'reducing')
  },
  {
    id: 'loan-005',
    loanId: 'LN-8890',
    clientId: 'cli-005',
    clientName: 'Vikram Malhotra',
    principalAmount: 1500000,
    interestRatePerMonth: 1.6,
    interestRateAnnual: 19.2,
    calculationModel: 'flat',
    tenureMonths: 8,
    startDate: '2024-02-01',
    maturityDate: '2024-10-01',
    status: 'overdue',
    principalOutstanding: 560000,
    interestDue: 35840,
    totalPrincipalPaid: 940000,
    totalInterestPaid: 192000,
    nextPaymentDueDate: '2024-10-15',
    monthlyInterestAmount: 24000,
    emiAmount: 211500,
    paymentFrequency: 'monthly',
    renewalCount: 0,
    purpose: 'Raw material procurement (alloy steel bars)',
    collateralDescription: 'Machinery mortgage & promoter personal guarantee',
    schedule: generateSchedule(1500000, 19.2, 8, '2024-02-01', 'flat')
  },
  {
    id: 'loan-006',
    loanId: 'LN-8902',
    clientId: 'cli-006',
    clientName: 'Kavita Nair',
    principalAmount: 2000000,
    interestRatePerMonth: 1.5,
    interestRateAnnual: 18.0,
    calculationModel: 'reducing',
    tenureMonths: 6,
    startDate: '2024-06-18',
    maturityDate: '2024-12-18',
    status: 'active',
    principalOutstanding: 1400000,
    interestDue: 0,
    totalPrincipalPaid: 600000,
    totalInterestPaid: 102000,
    nextPaymentDueDate: '2024-11-18',
    monthlyInterestAmount: 21000,
    emiAmount: 351000,
    paymentFrequency: 'monthly',
    renewalCount: 0,
    purpose: 'Agricultural warehouse receipt pledge financing',
    collateralDescription: 'Warehouse receipts issued by Central Warehousing Corp',
    schedule: generateSchedule(2000000, 18.0, 6, '2024-06-18', 'reducing')
  }
];

const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'pay-001',
    receiptNo: 'RCP-2024-1040',
    clientId: 'cli-001',
    clientName: 'Rajesh Sharma',
    loanId: 'loan-001',
    loanReference: 'LN-8841',
    paymentDate: '2024-10-14',
    amount: 229200,
    principalComponent: 207450,
    interestComponent: 21750,
    penaltyComponent: 0,
    paymentMode: 'NEFT/RTGS',
    utrNumber: 'HDFCR2024101400812901',
    proofUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
    remarks: 'October EMI cleared via HDFC NetBanking. Received on time.',
    recordedBy: 'Vikramaditya Rao (Admin)',
    verifiedBy: 'S. Iyer (Accounts)',
    status: 'verified',
    createdAt: '2024-10-14T11:42:00Z'
  },
  {
    id: 'pay-002',
    receiptNo: 'RCP-2024-1041',
    clientId: 'cli-003',
    clientName: 'Anil Deshmukh',
    loanId: 'loan-003',
    loanReference: 'LN-8862',
    paymentDate: '2024-10-10',
    amount: 221200,
    principalComponent: 195720,
    interestComponent: 25480,
    penaltyComponent: 0,
    paymentMode: 'NEFT/RTGS',
    utrNumber: 'SBIN004102981726',
    remarks: 'Monthly installment credited directly via SBI Corporate Banking.',
    recordedBy: 'Vikramaditya Rao (Admin)',
    verifiedBy: 'S. Iyer (Accounts)',
    status: 'verified',
    createdAt: '2024-10-10T16:15:00Z'
  },
  {
    id: 'pay-003',
    receiptNo: 'RCP-2024-1042',
    clientId: 'cli-004',
    clientName: 'Sunita Patil',
    loanId: 'loan-004',
    loanReference: 'LN-8878',
    paymentDate: '2024-10-12',
    amount: 360800,
    principalComponent: 320800,
    interestComponent: 40000,
    penaltyComponent: 0,
    paymentMode: 'Cheque',
    utrNumber: 'CHQ-881920 (ICICI)',
    remarks: 'Cheque No. 881920 cleared successfully via clearing house.',
    recordedBy: 'Amit Joshi (Staff)',
    verifiedBy: 'Vikramaditya Rao (Admin)',
    status: 'verified',
    createdAt: '2024-10-12T14:30:00Z'
  },
  {
    id: 'pay-004',
    receiptNo: 'RCP-2024-1043',
    clientId: 'cli-006',
    clientName: 'Kavita Nair',
    loanId: 'loan-006',
    loanReference: 'LN-8902',
    paymentDate: '2024-09-18',
    amount: 351000,
    principalComponent: 330000,
    interestComponent: 21000,
    penaltyComponent: 0,
    paymentMode: 'UPI',
    utrNumber: 'UPI/426189912034/AXIS',
    remarks: 'Settled via Axis UPI Business handle.',
    recordedBy: 'Amit Joshi (Staff)',
    verifiedBy: 'S. Iyer (Accounts)',
    status: 'verified',
    createdAt: '2024-09-18T10:05:00Z'
  },
  {
    id: 'pay-005',
    receiptNo: 'RCP-2024-1044',
    clientId: 'cli-002',
    clientName: 'Priya Verma',
    loanId: 'loan-002',
    loanReference: 'LN-8855',
    paymentDate: '2024-10-16',
    amount: 100000,
    principalComponent: 68500,
    interestComponent: 31500,
    penaltyComponent: 0,
    paymentMode: 'NEFT/RTGS',
    utrNumber: 'KKBK2024101600124',
    remarks: 'Partial installment payment. Remaining balance committed by 24th Oct.',
    recordedBy: 'Amit Joshi (Staff)',
    status: 'pending_verification',
    createdAt: '2024-10-16T09:15:00Z'
  }
];

const INITIAL_INVESTORS: Investor[] = [
  {
    id: 'inv-001',
    investorId: 'INV-101',
    name: 'Suresh Chandra Singhania',
    phone: '+91 98210 33910',
    email: 'sc.singhania@singhaniaholdings.in',
    panNumber: 'AASPS8821M',
    capitalDeployed: 15000000, // ₹1.5 Crore
    returnRatePa: 12.0,
    monthlyReturnAmount: 150000,
    investmentDate: '2023-04-01',
    maturityDate: '2026-03-31',
    status: 'active',
    totalReturnsPaid: 2700000,
    pendingPayout: 0,
    bankDetails: {
      bankName: 'HDFC Bank Ltd',
      accountNumber: '50200018992144',
      ifsc: 'HDFC0000060',
      accountType: 'Current'
    },
    termRevisions: [
      {
        id: 'rev-001',
        investorId: 'inv-001',
        effectiveDate: '2024-04-01',
        oldRate: 11.5,
        newRate: 12.0,
        oldCapital: 10000000,
        newCapital: 15000000,
        reason: 'Capital augmentation of ₹50 Lakh with annual return adjusted to 12.0%',
        approvedBy: 'Vikramaditya Rao (Admin)',
        timestamp: '2024-04-01 10:30'
      }
    ]
  },
  {
    id: 'inv-002',
    investorId: 'INV-102',
    name: 'Dr. Alok Nath Kothari',
    phone: '+91 98190 22718',
    email: 'alok.kothari@kothariclinic.com',
    panNumber: 'AAKPK1924L',
    capitalDeployed: 8000000, // ₹80 Lakh
    returnRatePa: 11.5,
    monthlyReturnAmount: 76667,
    investmentDate: '2023-08-15',
    maturityDate: '2025-08-14',
    status: 'active',
    totalReturnsPaid: 1073338,
    pendingPayout: 76667,
    bankDetails: {
      bankName: 'Kotak Mahindra Bank',
      accountNumber: '0981223400192',
      ifsc: 'KKBK0000958',
      accountType: 'Savings'
    },
    termRevisions: []
  },
  {
    id: 'inv-003',
    investorId: 'INV-103',
    name: 'Meenakshi Sundaram',
    phone: '+91 94440 91822',
    email: 'm.sundaram@chennaiventures.in',
    panNumber: 'ABUPS4491E',
    capitalDeployed: 5000000, // ₹50 Lakh
    returnRatePa: 12.5,
    monthlyReturnAmount: 52083,
    investmentDate: '2024-01-10',
    maturityDate: '2026-01-09',
    status: 'active',
    totalReturnsPaid: 468747,
    pendingPayout: 0,
    bankDetails: {
      bankName: 'State Bank of India',
      accountNumber: '32001988271',
      ifsc: 'SBIN0001542',
      accountType: 'Savings'
    },
    termRevisions: []
  }
];

const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-001',
    entityType: 'client',
    entityId: 'cli-001',
    entityName: 'Rajesh Sharma',
    title: 'Aadhaar Card (UIDAI Verified)',
    category: 'kyc',
    fileType: 'pdf',
    fileSize: '1.4 MB',
    uploadDate: '2024-01-15',
    uploadedBy: 'Vikramaditya Rao',
    verified: true,
    description: 'Masked Aadhaar copy verified via OTP'
  },
  {
    id: 'doc-002',
    entityType: 'client',
    entityId: 'cli-001',
    entityName: 'Rajesh Sharma',
    title: 'PAN Card Copy',
    category: 'kyc',
    fileType: 'png',
    fileSize: '820 KB',
    uploadDate: '2024-01-15',
    uploadedBy: 'Vikramaditya Rao',
    verified: true,
    description: 'Income Tax Department PAN verification completed'
  },
  {
    id: 'doc-003',
    entityType: 'client',
    entityId: 'cli-001',
    entityName: 'Rajesh Sharma',
    title: 'GST Registration Certificate (REG-06)',
    category: 'business',
    fileType: 'pdf',
    fileSize: '2.1 MB',
    uploadDate: '2024-01-15',
    uploadedBy: 'Vikramaditya Rao',
    verified: true
  },
  {
    id: 'doc-004',
    entityType: 'client',
    entityId: 'cli-001',
    entityName: 'Rajesh Sharma',
    title: 'Loan Agreement & Demand Promissory Note ₹25L',
    category: 'agreement',
    fileType: 'pdf',
    fileSize: '4.8 MB',
    uploadDate: '2024-01-16',
    uploadedBy: 'Vikramaditya Rao',
    verified: true,
    description: 'Notarized on ₹500 Maharashtra non-judicial stamp paper'
  },
  {
    id: 'doc-005',
    entityType: 'client',
    entityId: 'cli-003',
    entityName: 'Anil Deshmukh',
    title: 'Commercial Vehicle RC Book & Hypothecation Endorsement',
    category: 'business',
    fileType: 'pdf',
    fileSize: '3.2 MB',
    uploadDate: '2023-11-10',
    uploadedBy: 'Vikramaditya Rao',
    verified: true
  },
  {
    id: 'doc-006',
    entityType: 'payment',
    entityId: 'pay-001',
    entityName: 'Rajesh Sharma (RCP-2024-1040)',
    title: 'HDFC Bank RTGS Cyber Receipt UTR HDFCR2024101400812901',
    category: 'payment_proof',
    fileType: 'pdf',
    fileSize: '410 KB',
    uploadDate: '2024-10-14',
    uploadedBy: 'S. Iyer',
    verified: true
  },
  {
    id: 'doc-007',
    entityType: 'client',
    entityId: 'cli-004',
    entityName: 'Sunita Patil',
    title: 'ICICI Safe Deposit Locker Gold Custody Receipt',
    category: 'financial',
    fileType: 'pdf',
    fileSize: '1.9 MB',
    uploadDate: '2024-05-12',
    uploadedBy: 'Vikramaditya Rao',
    verified: true
  }
];

const INITIAL_WHATSAPP_CONFIRMATIONS: WhatsAppConfirmation[] = [
  {
    id: 'wa-001',
    clientId: 'cli-001',
    clientName: 'Rajesh Sharma',
    paymentId: 'pay-001',
    receiptNo: 'RCP-2024-1040',
    confirmationType: 'payment_confirmation',
    date: '2024-10-14',
    phone: '+91 98201 44521',
    remarks: 'Client shared screenshot of RTGS confirmation text and acknowledged receipt RCP-2024-1040.',
    uploaderName: 'Amit Joshi (Staff)',
    screenshotUrl: 'https://images.unsplash.com/photo-1616077168079-7e09a677fb2c?auto=format&fit=crop&w=600&q=80',
    verified: true
  },
  {
    id: 'wa-002',
    clientId: 'cli-002',
    clientName: 'Priya Verma',
    paymentId: 'pay-005',
    receiptNo: 'RCP-2024-1044',
    confirmationType: 'reminder_ack',
    date: '2024-10-15',
    phone: '+91 98334 11290',
    remarks: 'Acknowledged payment reminder. Promised partial transfer of ₹1,00,000 immediately, balance by 24th.',
    uploaderName: 'Amit Joshi (Staff)',
    screenshotUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80',
    verified: true
  },
  {
    id: 'wa-003',
    clientId: 'cli-004',
    clientName: 'Sunita Patil',
    confirmationType: 'renewal_agreement',
    date: '2024-10-10',
    phone: '+91 91672 33491',
    remarks: 'Confirmed interest in 12-month facility renewal upon maturity on 12/11/2024.',
    uploaderName: 'Vikramaditya Rao (Admin)',
    screenshotUrl: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=600&q=80',
    verified: true
  }
];

const INITIAL_CALL_RECORDINGS: CallRecording[] = [
  {
    id: 'call-001',
    recordingId: 'REC-2024-0891',
    clientId: 'cli-002',
    clientName: 'Priya Verma',
    phone: '+91 98334 11290',
    callDirection: 'outbound',
    durationSeconds: 245,
    purpose: 'collection_reminder',
    timestamp: '2024-10-15T15:20:00Z',
    staffAgent: 'Amit Joshi',
    notes: 'Discussed overdue installment for LN-8855. Client explained export payment lag from UK buyer. Agreed to ₹1L deposit now.',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/office_murmur.ogg',
    accessLogs: [
      {
        id: 'acc-001',
        recordingId: 'call-001',
        accessedBy: 'Vikramaditya Rao (Admin)',
        accessedAt: '2024-10-15 16:45',
        ipAddress: '103.24.88.19',
        device: 'Chrome on macOS (Admin Console)',
        reason: 'Supervisory review of overdue repayment commitment'
      }
    ]
  },
  {
    id: 'call-002',
    recordingId: 'REC-2024-0892',
    clientId: 'cli-004',
    clientName: 'Sunita Patil',
    phone: '+91 91672 33491',
    callDirection: 'inbound',
    durationSeconds: 182,
    purpose: 'terms_discussion',
    timestamp: '2024-10-11T11:10:00Z',
    staffAgent: 'Vikramaditya Rao',
    notes: 'Client inquired about reducing interest rate by 25 bps upon renewal for the upcoming Diwali festive season.',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/office_murmur.ogg',
    accessLogs: [
      {
        id: 'acc-002',
        recordingId: 'call-002',
        accessedBy: 'Vikramaditya Rao (Admin)',
        accessedAt: '2024-10-11 11:30',
        ipAddress: '103.24.88.19',
        device: 'Chrome on macOS',
        reason: 'Drafting renewal proposal terms'
      }
    ]
  },
  {
    id: 'call-003',
    recordingId: 'REC-2024-0893',
    clientId: 'cli-005',
    clientName: 'Vikram Malhotra',
    phone: '+91 98110 56230',
    callDirection: 'outbound',
    durationSeconds: 310,
    purpose: 'settlement_negotiation',
    timestamp: '2024-10-14T14:05:00Z',
    staffAgent: 'Amit Joshi',
    notes: 'Reviewed final repayment timeline for LN-8890. Client requested grace period extension until 25th Oct.',
    audioUrl: 'https://actions.google.com/sounds/v1/ambiences/office_murmur.ogg',
    accessLogs: []
  }
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-001',
    entityType: 'payment',
    entityId: 'pay-001',
    entityReference: 'RCP-2024-1040',
    field: 'status',
    oldValue: 'pending_verification',
    newValue: 'verified',
    reason: 'Bank statement counter-checked with HDFC corporate portal',
    remarks: 'UTR HDFCR2024101400812901 matches exact credit of ₹2,29,200',
    performedBy: 'S. Iyer (Accounts)',
    timestamp: '14/10/2024 12:10:00'
  },
  {
    id: 'aud-002',
    entityType: 'investor',
    entityId: 'inv-001',
    entityReference: 'INV-101 (Suresh Chandra Singhania)',
    field: 'capitalDeployed',
    oldValue: '₹1,00,00,000',
    newValue: '₹1,50,00,000',
    reason: 'Capital augmentation approved by Board of Directors',
    remarks: 'Additional investment tranche credited via RTGS',
    performedBy: 'Vikramaditya Rao (Admin)',
    timestamp: '01/04/2024 10:30:00'
  },
  {
    id: 'aud-003',
    entityType: 'client',
    entityId: 'cli-002',
    entityReference: 'CLI-2024-002 (Priya Verma)',
    field: 'riskRating',
    oldValue: 'low',
    newValue: 'medium',
    reason: 'Overdue installment exceeding 15 days',
    remarks: 'Risk tier adjusted following late payment notice dispatch',
    performedBy: 'Amit Joshi (Staff)',
    timestamp: '05/10/2024 17:00:00'
  },
  {
    id: 'aud-004',
    entityType: 'loan',
    entityId: 'loan-003',
    entityReference: 'LN-8862 (Anil Deshmukh)',
    field: 'tenureMonths',
    oldValue: '12 Months',
    newValue: '18 Months',
    reason: 'Facility renewal and term extension approved',
    remarks: 'Client maintained impeccable 100% timely payment record',
    performedBy: 'Vikramaditya Rao (Admin)',
    timestamp: '10/05/2024 11:20:00'
  }
];

class DataService {
  private config: FinancialConfig;
  private clients: Client[];
  private loans: Loan[];
  private payments: Payment[];
  private investors: Investor[];
  private documents: DocumentItem[];
  private whatsappConfirmations: WhatsAppConfirmation[];
  private callRecordings: CallRecording[];
  private auditLogs: AuditLog[];

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.config = parsed.config || INITIAL_CONFIG;
        this.clients = parsed.clients || INITIAL_CLIENTS;
        this.loans = parsed.loans || INITIAL_LOANS;
        this.payments = parsed.payments || INITIAL_PAYMENTS;
        this.investors = parsed.investors || INITIAL_INVESTORS;
        this.documents = parsed.documents || INITIAL_DOCUMENTS;
        this.whatsappConfirmations = parsed.whatsappConfirmations || INITIAL_WHATSAPP_CONFIRMATIONS;
        this.callRecordings = parsed.callRecordings || INITIAL_CALL_RECORDINGS;
        this.auditLogs = parsed.auditLogs || INITIAL_AUDIT_LOGS;
        return;
      } catch (e) {
        console.error('Failed to parse saved state, resetting to initial demo data', e);
      }
    }

    this.config = INITIAL_CONFIG;
    this.clients = INITIAL_CLIENTS;
    this.loans = INITIAL_LOANS;
    this.payments = INITIAL_PAYMENTS;
    this.investors = INITIAL_INVESTORS;
    this.documents = INITIAL_DOCUMENTS;
    this.whatsappConfirmations = INITIAL_WHATSAPP_CONFIRMATIONS;
    this.callRecordings = INITIAL_CALL_RECORDINGS;
    this.auditLogs = INITIAL_AUDIT_LOGS;
    this.persist();
  }

  private persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          config: this.config,
          clients: this.clients,
          loans: this.loans,
          payments: this.payments,
          investors: this.investors,
          documents: this.documents,
          whatsappConfirmations: this.whatsappConfirmations,
          callRecordings: this.callRecordings,
          auditLogs: this.auditLogs
        })
      );
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }

  // --- DASHBOARD SUMMARY DERIVATIONS ---
  public getDashboardSummary(): DashboardSummary {
    const activeClientsCount = this.clients.filter((c) => c.status === 'active').length;
    const totalClientsCount = this.clients.length;

    let principalOutstanding = 0;
    let interestDue = 0;
    let pendingPaymentsCount = 0;
    let overduePaymentsAmount = 0;

    this.loans.forEach((loan) => {
      if (loan.status === 'active' || loan.status === 'overdue') {
        principalOutstanding += loan.principalOutstanding;
        interestDue += loan.interestDue;
        if (loan.status === 'overdue' || loan.interestDue > 0) {
          pendingPaymentsCount++;
          overduePaymentsAmount += loan.interestDue;
        }
      }
    });

    // Today's & monthly collection derived from payments
    const todayStr = '2024-10-16'; // Demo baseline date
    const currentMonth = '2024-10';

    let todayCollection = 0;
    let monthlyCollection = 0;
    let interestReceivedMonth = 0;
    let principalReceivedMonth = 0;

    this.payments.forEach((p) => {
      if (p.paymentDate === todayStr) {
        todayCollection += p.amount;
      }
      if (p.paymentDate.startsWith(currentMonth)) {
        monthlyCollection += p.amount;
        interestReceivedMonth += p.interestComponent;
        principalReceivedMonth += p.principalComponent;
      }
    });

    // Upcoming renewals in next 30 days
    const upcomingRenewalsCount = this.loans.filter((loan) => {
      if (loan.status !== 'active') return false;
      const mat = new Date(loan.maturityDate);
      const now = new Date('2024-10-16');
      const diffDays = Math.ceil((mat.getTime() - now.getTime()) / (1000 * 3600 * 24));
      return diffDays >= 0 && diffDays <= 45;
    }).length;

    // Investor metrics
    let totalInvestorCapital = 0;
    let monthlyInvestorObligation = 0;
    this.investors.forEach((inv) => {
      if (inv.status === 'active') {
        totalInvestorCapital += inv.capitalDeployed;
        monthlyInvestorObligation += inv.monthlyReturnAmount;
      }
    });

    return {
      activeClientsCount,
      totalClientsCount,
      principalOutstanding,
      interestDue,
      interestReceivedMonth,
      principalReceivedMonth,
      todayCollection,
      monthlyCollection,
      pendingPaymentsCount,
      overduePaymentsAmount,
      upcomingRenewalsCount,
      totalInvestorCapital,
      monthlyInvestorObligation
    };
  }

  // --- CLIENTS ---
  public getClients(): Client[] {
    return [...this.clients];
  }

  public getClientById(id: string): Client | undefined {
    return this.clients.find((c) => c.id === id);
  }

  public createClient(clientData: Omit<Client, 'id' | 'clientId' | 'createdAt' | 'totalLoansCount'>): Client {
    const newId = `cli-${String(this.clients.length + 1).padStart(3, '0')}`;
    const year = new Date().getFullYear();
    const clientId = `CLI-${year}-${String(this.clients.length + 1).padStart(3, '0')}`;
    
    const newClient: Client = {
      ...clientData,
      id: newId,
      clientId,
      totalLoansCount: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.clients.unshift(newClient);
    this.logAudit({
      entityType: 'client',
      entityId: newClient.id,
      entityReference: `${newClient.clientId} (${newClient.fullName})`,
      field: 'create',
      oldValue: 'None',
      newValue: 'Active Client Account',
      reason: 'New client onboarding',
      remarks: `Business: ${newClient.businessName}, PAN: ${newClient.panNumber}`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return newClient;
  }

  public updateClient(id: string, updates: Partial<Client>, reason = 'Client details update'): Client | null {
    const idx = this.clients.findIndex((c) => c.id === id);
    if (idx === -1) return null;

    const oldClient = { ...this.clients[idx] };
    this.clients[idx] = { ...oldClient, ...updates };

    // Record audit for significant status change
    if (updates.status && updates.status !== oldClient.status) {
      this.logAudit({
        entityType: 'client',
        entityId: id,
        entityReference: `${oldClient.clientId} (${oldClient.fullName})`,
        field: 'status',
        oldValue: oldClient.status,
        newValue: updates.status,
        reason,
        remarks: `Lifecycle changed from ${oldClient.status} to ${updates.status}`,
        performedBy: this.config.currentUser.name
      });
    }

    this.persist();
    return this.clients[idx];
  }

  // --- LOANS ---
  public getLoans(): Loan[] {
    return [...this.loans];
  }

  public getLoanById(id: string): Loan | undefined {
    return this.loans.find((l) => l.id === id);
  }

  public getLoansByClientId(clientId: string): Loan[] {
    return this.loans.filter((l) => l.clientId === clientId);
  }

  public createLoan(loanData: Omit<Loan, 'id' | 'loanId' | 'schedule' | 'renewalCount' | 'totalPrincipalPaid' | 'totalInterestPaid'>): Loan {
    const count = this.loans.length + 1;
    const loanId = `LN-${8800 + count}`;
    const id = `loan-${String(count).padStart(3, '0')}`;

    const schedule = generateSchedule(
      loanData.principalAmount,
      loanData.interestRateAnnual,
      loanData.tenureMonths,
      loanData.startDate,
      loanData.calculationModel
    );

    const newLoan: Loan = {
      ...loanData,
      id,
      loanId,
      renewalCount: 0,
      totalPrincipalPaid: 0,
      totalInterestPaid: 0,
      schedule
    };

    this.loans.unshift(newLoan);

    // Link active loan to client
    const client = this.clients.find((c) => c.id === loanData.clientId);
    if (client) {
      client.activeLoanId = id;
      client.totalLoansCount += 1;
    }

    this.logAudit({
      entityType: 'loan',
      entityId: id,
      entityReference: `${loanId} (${newLoan.clientName})`,
      field: 'create',
      oldValue: 'None',
      newValue: `₹${newLoan.principalAmount} @ ${newLoan.interestRateAnnual}%`,
      reason: 'Loan disbursement sanctioned',
      remarks: `Model: ${newLoan.calculationModel}, Tenure: ${newLoan.tenureMonths} Months`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return newLoan;
  }

  // --- PAYMENTS ---
  public getPayments(): Payment[] {
    return [...this.payments];
  }

  public recordPayment(paymentInput: {
    clientId: string;
    loanId: string;
    paymentDate: string;
    amount: number;
    principalComponent: number;
    interestComponent: number;
    penaltyComponent: number;
    paymentMode: Payment['paymentMode'];
    utrNumber: string;
    remarks: string;
    proofUrl?: string;
  }): Payment {
    const client = this.clients.find((c) => c.id === paymentInput.clientId);
    const loan = this.loans.find((l) => l.id === paymentInput.loanId);

    const count = this.payments.length;
    const receiptNo = generateReceiptNo(count, this.config.receiptPrefix);
    const id = `pay-${String(count + 1).padStart(3, '0')}`;

    const payment: Payment = {
      id,
      receiptNo,
      clientId: paymentInput.clientId,
      clientName: client ? client.fullName : 'Unknown Client',
      loanId: paymentInput.loanId,
      loanReference: loan ? loan.loanId : 'LN-GEN',
      paymentDate: paymentInput.paymentDate,
      amount: paymentInput.amount,
      principalComponent: paymentInput.principalComponent,
      interestComponent: paymentInput.interestComponent,
      penaltyComponent: paymentInput.penaltyComponent,
      paymentMode: paymentInput.paymentMode,
      utrNumber: paymentInput.utrNumber || 'N/A',
      proofUrl: paymentInput.proofUrl,
      remarks: paymentInput.remarks,
      recordedBy: this.config.currentUser.name,
      status: 'verified',
      createdAt: new Date().toISOString()
    };

    this.payments.unshift(payment);

    // Apply breakdown to loan principal outstanding & interest due
    if (loan) {
      loan.principalOutstanding = Math.max(0, loan.principalOutstanding - paymentInput.principalComponent);
      loan.interestDue = Math.max(0, loan.interestDue - paymentInput.interestComponent);
      loan.totalPrincipalPaid += paymentInput.principalComponent;
      loan.totalInterestPaid += paymentInput.interestComponent;

      if (loan.principalOutstanding <= 0 && loan.interestDue <= 0) {
        loan.status = 'closed';
      } else if (loan.interestDue === 0 && loan.status === 'overdue') {
        loan.status = 'active';
      }
    }

    // Auto-create document record if proof provided
    if (paymentInput.proofUrl) {
      this.documents.unshift({
        id: `doc-${Date.now()}`,
        entityType: 'payment',
        entityId: id,
        entityName: `${payment.clientName} (${receiptNo})`,
        title: `Payment Receipt Proof - ${receiptNo} (${paymentInput.paymentMode})`,
        category: 'payment_proof',
        fileType: 'png',
        fileSize: '650 KB',
        uploadDate: paymentInput.paymentDate,
        uploadedBy: this.config.currentUser.name,
        verified: true,
        previewUrl: paymentInput.proofUrl
      });
    }

    this.logAudit({
      entityType: 'payment',
      entityId: id,
      entityReference: `${receiptNo} - ${payment.clientName}`,
      field: 'record_payment',
      oldValue: '₹0',
      newValue: `₹${payment.amount} (P: ₹${payment.principalComponent}, I: ₹${payment.interestComponent})`,
      reason: 'Payment collected and credited',
      remarks: `Mode: ${payment.paymentMode}, UTR: ${payment.utrNumber}`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return payment;
  }

  // --- INVESTORS ---
  public getInvestors(): Investor[] {
    return [...this.investors];
  }

  public getInvestorById(id: string): Investor | undefined {
    return this.investors.find((i) => i.id === id);
  }

  public createInvestor(investorData: Omit<Investor, 'id' | 'investorId' | 'totalReturnsPaid' | 'pendingPayout' | 'termRevisions'>): Investor {
    const count = this.investors.length + 1;
    const investorId = `INV-${100 + count}`;
    const id = `inv-${String(count).padStart(3, '0')}`;

    const newInvestor: Investor = {
      ...investorData,
      id,
      investorId,
      totalReturnsPaid: 0,
      pendingPayout: 0,
      termRevisions: []
    };

    this.investors.unshift(newInvestor);

    this.logAudit({
      entityType: 'investor',
      entityId: id,
      entityReference: `${investorId} (${newInvestor.name})`,
      field: 'create',
      oldValue: 'None',
      newValue: `Capital: ₹${newInvestor.capitalDeployed} @ ${newInvestor.returnRatePa}%`,
      reason: 'New investor agreement onboarding',
      remarks: `Monthly obligation: ₹${newInvestor.monthlyReturnAmount}`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return newInvestor;
  }

  public recordInvestorPayout(investorId: string, amount: number, paymentMode: string, utr: string): boolean {
    const investor = this.investors.find((i) => i.id === investorId);
    if (!investor) return false;

    investor.totalReturnsPaid += amount;
    investor.pendingPayout = Math.max(0, investor.pendingPayout - amount);

    this.logAudit({
      entityType: 'investor',
      entityId: investor.id,
      entityReference: `${investor.investorId} (${investor.name})`,
      field: 'payout',
      oldValue: `Pending: ₹${investor.pendingPayout + amount}`,
      newValue: `Paid: ₹${amount}`,
      reason: 'Monthly interest return payout disbursed',
      remarks: `Mode: ${paymentMode}, UTR: ${utr}`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return true;
  }

  public reviseInvestorTerms(revisionData: {
    investorId: string;
    newRate: number;
    newCapital: number;
    effectiveDate: string;
    reason: string;
  }): boolean {
    const investor = this.investors.find((i) => i.id === revisionData.investorId);
    if (!investor) return false;

    const revision: TermRevision = {
      id: `rev-${Date.now()}`,
      investorId: investor.id,
      effectiveDate: revisionData.effectiveDate,
      oldRate: investor.returnRatePa,
      newRate: revisionData.newRate,
      oldCapital: investor.capitalDeployed,
      newCapital: revisionData.newCapital,
      reason: revisionData.reason,
      approvedBy: this.config.currentUser.name,
      timestamp: new Date().toISOString()
    };

    investor.termRevisions.unshift(revision);
    investor.returnRatePa = revisionData.newRate;
    investor.capitalDeployed = revisionData.newCapital;
    investor.monthlyReturnAmount = Math.round((revisionData.newCapital * (revisionData.newRate / 100)) / 12);

    this.logAudit({
      entityType: 'investor',
      entityId: investor.id,
      entityReference: `${investor.investorId} (${investor.name})`,
      field: 'term_revision',
      oldValue: `Rate: ${revision.oldRate}%, Capital: ₹${revision.oldCapital}`,
      newValue: `Rate: ${revision.newRate}%, Capital: ₹${revision.newCapital}`,
      reason: revisionData.reason,
      remarks: `Revised monthly return obligation: ₹${investor.monthlyReturnAmount}`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return true;
  }

  // --- DOCUMENTS ---
  public getDocuments(): DocumentItem[] {
    return [...this.documents];
  }

  public uploadDocument(docData: Omit<DocumentItem, 'id' | 'uploadDate' | 'uploadedBy' | 'verified'>): DocumentItem {
    const newDoc: DocumentItem = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
      uploadedBy: this.config.currentUser.name,
      verified: true
    };

    this.documents.unshift(newDoc);

    this.logAudit({
      entityType: 'document',
      entityId: newDoc.id,
      entityReference: `${newDoc.category.toUpperCase()} - ${newDoc.title}`,
      field: 'upload',
      oldValue: 'None',
      newValue: newDoc.title,
      reason: 'Document stored in categorized vault',
      remarks: `Entity: ${newDoc.entityName}, Size: ${newDoc.fileSize}`,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return newDoc;
  }

  // --- WHATSAPP CONFIRMATIONS ---
  public getWhatsAppConfirmations(): WhatsAppConfirmation[] {
    return [...this.whatsappConfirmations];
  }

  public addWhatsAppConfirmation(data: Omit<WhatsAppConfirmation, 'id' | 'uploaderName' | 'verified'>): WhatsAppConfirmation {
    const confirmation: WhatsAppConfirmation = {
      ...data,
      id: `wa-${Date.now()}`,
      uploaderName: this.config.currentUser.name,
      verified: true
    };

    this.whatsappConfirmations.unshift(confirmation);

    this.logAudit({
      entityType: 'client',
      entityId: data.clientId,
      entityReference: `${data.clientName} (${data.confirmationType})`,
      field: 'whatsapp_confirmation',
      oldValue: 'None',
      newValue: `Confirmation on ${data.date}`,
      reason: 'WhatsApp screenshot audit proof attached',
      remarks: data.remarks,
      performedBy: this.config.currentUser.name
    });

    this.persist();
    return confirmation;
  }

  // --- CALL RECORDINGS ---
  public getCallRecordings(): CallRecording[] {
    return [...this.callRecordings];
  }

  public addCallRecording(data: Omit<CallRecording, 'id' | 'recordingId' | 'staffAgent' | 'accessLogs'>): CallRecording {
    const count = this.callRecordings.length + 1;
    const rec: CallRecording = {
      ...data,
      id: `call-${Date.now()}`,
      recordingId: `REC-2024-${String(890 + count)}`,
      staffAgent: this.config.currentUser.name,
      accessLogs: []
    };

    this.callRecordings.unshift(rec);
    this.persist();
    return rec;
  }

  public logCallAccess(recordingId: string, reason: string): boolean {
    const rec = this.callRecordings.find((r) => r.id === recordingId);
    if (!rec) return false;

    const accessLog = {
      id: `acc-${Date.now()}`,
      recordingId,
      accessedBy: `${this.config.currentUser.name} (${this.config.currentUser.role.toUpperCase()})`,
      accessedAt: new Date().toLocaleString('en-IN'),
      ipAddress: '103.24.88.19',
      device: 'Secure Web Console',
      reason
    };

    rec.accessLogs.unshift(accessLog);
    this.persist();
    return true;
  }

  // --- AUDIT LOGS ---
  public getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  public logAudit(log: Omit<AuditLog, 'id' | 'timestamp'>) {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    const timestamp = `${day}/${month}/${year} ${hours}:${mins}:${secs}`;

    const newLog: AuditLog = {
      ...log,
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp
    };

    this.auditLogs.unshift(newLog);
    this.persist();
  }

  // --- CONFIG & USERS ---
  public getFinancialConfig(): FinancialConfig {
    return { ...this.config };
  }

  public updateFinancialConfig(updates: Partial<FinancialConfig>) {
    this.config = { ...this.config, ...updates };
    this.persist();
  }

  public switchUserRole(role: 'admin' | 'staff') {
    this.config.currentRole = role;
    this.config.currentUser.role = role;
    this.config.currentUser.name = role === 'admin' ? 'Vikramaditya Rao' : 'Amit Joshi';
    this.config.currentUser.email = role === 'admin' ? 'v.rao@finvedacapital.in' : 'a.joshi@finvedacapital.in';
    this.persist();
  }

  // --- RESET & EXPORT ---
  public resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    this.config = INITIAL_CONFIG;
    this.clients = INITIAL_CLIENTS;
    this.loans = INITIAL_LOANS;
    this.payments = INITIAL_PAYMENTS;
    this.investors = INITIAL_INVESTORS;
    this.documents = INITIAL_DOCUMENTS;
    this.whatsappConfirmations = INITIAL_WHATSAPP_CONFIRMATIONS;
    this.callRecordings = INITIAL_CALL_RECORDINGS;
    this.auditLogs = INITIAL_AUDIT_LOGS;
    this.persist();
  }

  public exportFullBackupJson(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        version: '1.0-php-mysql-ready',
        config: this.config,
        clients: this.clients,
        loans: this.loans,
        payments: this.payments,
        investors: this.investors,
        documents: this.documents,
        whatsappConfirmations: this.whatsappConfirmations,
        callRecordings: this.callRecordings,
        auditLogs: this.auditLogs
      },
      null,
      2
    );
  }
}

// Singleton export
export const dataService = new DataService();
