export interface Student {
  id: string;
  name: string;
  class: string;
  parentName: string;
  phone: string;
  feeTotal: number;
  feePaid: number;
  balance: number;
}

export enum PaymentMethod {
  CASH = 'Cash',
  BANK_TRANSFER = 'Bank Transfer',
  CREDIT_CARD = 'Credit Card',
  MOBILE_MONEY = 'Mobile Money',
}

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  description?: string;
  receiptImageUrl?: string;
}

export enum CostCategory {
  TEACHER_PAY = 'Teacher Pay',
  ADVERTISEMENT = 'Advertisement',
  SUBSCRIPTION = 'Subscription',
  OTHER = 'Other',
}

export interface Cost {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: CostCategory;
  description: string;
}

export enum Tab {
  DASHBOARD = 'dashboard',
  PAYMENTS = 'payments',
  STUDENTS = 'students',
  ADD_PAYMENT = 'add_payment',
  AI_SUMMARY = 'ai_summary',
  VALUATION = 'valuation',
  COSTS = 'costs',
}