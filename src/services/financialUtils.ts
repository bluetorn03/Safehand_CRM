/**
 * Financial calculation, formatting, and date utilities for Indian Financial CRM context.
 * Uses INR formatting, DD/MM/YYYY date standards, and exact arithmetic rounding.
 */

import { CalculationModel, RepaymentScheduleItem } from '../types/crm';

/**
 * Format number into Indian Rupee format (e.g. ₹12,50,000 or ₹75,000.00)
 */
export function formatINR(amount: number, showDecimals = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0';
  }
  
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  const options: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: showDecimals ? 2 : 0,
    minimumFractionDigits: showDecimals ? 2 : 0,
  };

  const formatted = new Intl.NumberFormat('en-IN', options).format(absAmount);
  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Format standard date string (YYYY-MM-DD or ISO) into DD/MM/YYYY
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

/**
 * Format standard date string into DD/MM/YYYY HH:mm
 */
export function formatDateTime(dateTimeStr?: string | null): string {
  if (!dateTimeStr) return '—';
  try {
    const d = new Date(dateTimeStr);
    if (isNaN(d.getTime())) return dateTimeStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${mins}`;
  } catch {
    return dateTimeStr;
  }
}

/**
 * Convert number to Indian currency words for financial receipts
 * (e.g. 1250000 -> "Twelve Lakh Fifty Thousand Rupees Only")
 */
export function numberToIndianWords(num: number): string {
  if (!num || isNaN(num) || num === 0) return 'Zero Rupees Only';

  const a = [
    '', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ',
    'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(n: number): string {
    let str = '';
    if (n > 99) {
      str += a[Math.floor(n / 100)] + 'Hundred ';
      n %= 100;
    }
    if (n > 19) {
      str += b[Math.floor(n / 10)] + ' ' + a[n % 10];
    } else if (n > 0) {
      str += a[n];
    }
    return str;
  }

  const rounded = Math.floor(Math.abs(num));
  let result = '';

  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const remainder = rounded % 1000;

  if (crore > 0) {
    result += inWords(crore) + 'Crore ';
  }
  if (lakh > 0) {
    result += inWords(lakh) + 'Lakh ';
  }
  if (thousand > 0) {
    result += inWords(thousand) + 'Thousand ';
  }
  if (remainder > 0) {
    result += inWords(remainder);
  }

  return `${result.trim()} Rupees Only`;
}

/**
 * Calculate Monthly EMI or Interest
 */
export function calculateLoanInstallment(
  principal: number,
  interestRateAnnual: number,
  tenureMonths: number,
  model: CalculationModel
): { emi: number; totalInterest: number; totalPayable: number } {
  if (tenureMonths <= 0 || principal <= 0) {
    return { emi: 0, totalInterest: 0, totalPayable: 0 };
  }

  if (model === 'flat') {
    // Flat rate: Interest = Principal * (Rate / 100) * (tenure / 12)
    const totalInterest = (principal * interestRateAnnual * (tenureMonths / 12)) / 100;
    const totalPayable = principal + totalInterest;
    const emi = Math.round(totalPayable / tenureMonths);
    return { emi, totalInterest: Math.round(totalInterest), totalPayable: Math.round(totalPayable) };
  } else {
    // Reducing balance: EMI = [P x R x (1+R)^N]/[(1+R)^N-1]
    const monthlyRate = interestRateAnnual / (12 * 100);
    if (monthlyRate === 0) {
      return {
        emi: Math.round(principal / tenureMonths),
        totalInterest: 0,
        totalPayable: principal
      };
    }
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    const emi = Math.round((principal * monthlyRate * factor) / (factor - 1));
    const totalPayable = emi * tenureMonths;
    const totalInterest = totalPayable - principal;
    return { emi, totalInterest: Math.round(totalInterest), totalPayable };
  }
}

/**
 * Generate full repayment schedule items
 */
export function generateSchedule(
  principal: number,
  interestRateAnnual: number,
  tenureMonths: number,
  startDateStr: string,
  model: CalculationModel
): RepaymentScheduleItem[] {
  const schedule: RepaymentScheduleItem[] = [];
  const start = new Date(startDateStr);
  const monthlyRate = interestRateAnnual / (12 * 100);

  if (model === 'flat') {
    const totalInterest = (principal * interestRateAnnual * (tenureMonths / 12)) / 100;
    const monthlyPrincipal = Math.round(principal / tenureMonths);
    const monthlyInterest = Math.round(totalInterest / tenureMonths);
    const emi = monthlyPrincipal + monthlyInterest;

    let balance = principal;

    for (let i = 1; i <= tenureMonths; i++) {
      const dueDate = new Date(start);
      dueDate.setMonth(dueDate.getMonth() + i);

      const pComp = (i === tenureMonths) ? balance : monthlyPrincipal;
      balance = Math.max(0, balance - pComp);

      schedule.push({
        installmentNumber: i,
        dueDate: dueDate.toISOString().split('T')[0],
        emiAmount: emi,
        principalComponent: pComp,
        interestComponent: monthlyInterest,
        balancePrincipal: balance,
        status: i <= 2 ? 'paid' : i === 3 ? 'pending' : 'pending'
      });
    }
  } else {
    // Reducing balance schedule
    const { emi } = calculateLoanInstallment(principal, interestRateAnnual, tenureMonths, 'reducing');
    let balance = principal;

    for (let i = 1; i <= tenureMonths; i++) {
      const dueDate = new Date(start);
      dueDate.setMonth(dueDate.getMonth() + i);

      const interestComp = Math.round(balance * monthlyRate);
      let principalComp = emi - interestComp;

      if (i === tenureMonths || principalComp > balance) {
        principalComp = balance;
      }
      balance = Math.max(0, balance - principalComp);

      schedule.push({
        installmentNumber: i,
        dueDate: dueDate.toISOString().split('T')[0],
        emiAmount: emi,
        principalComponent: principalComp,
        interestComponent: interestComp,
        balancePrincipal: balance,
        status: i <= 2 ? 'paid' : i === 3 ? 'pending' : 'pending'
      });
    }
  }

  return schedule;
}

/**
 * Generate automatic sequential receipt number
 */
export function generateReceiptNo(existingCount: number, prefix = 'RCP'): string {
  const currentYear = new Date().getFullYear();
  const sequence = String(existingCount + 101).padStart(4, '0');
  return `${prefix}-${currentYear}-${sequence}`;
}
