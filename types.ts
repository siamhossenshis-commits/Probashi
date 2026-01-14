
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export enum KYCStatus {
  UNSUBMITTED = 'UNSUBMITTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum TransactionType {
  ADD_MONEY = 'ADD_MONEY',
  WITHDRAW = 'WITHDRAW',
  SEND_MONEY = 'SEND_MONEY'
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  balance: number;
  kycStatus: KYCStatus;
  isBlocked: boolean;
  pin?: string;
  nidFront?: string;
  nidBack?: string;
  profilePhoto?: string;
  referralCode: string;
  referredBy?: string;
  referralPercentage: number; // Admin will set this %
  totalReferralEarnings: number;
  firstTxBonusClaimed: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  recipientId?: string;
  recipientName?: string;
  type: TransactionType;
  method: string;
  amount: number;
  status: TransactionStatus;
  accountNumber: string;
  transactionId?: string;
  timestamp: string;
  note?: string;
}

export interface PaymentDetail {
  label: string;
  value: string;
}

export interface AppOffer {
  id: string;
  title: string;
  desc: string;
  tag: string;
  code: string;
  color: string;
}

export interface AppSettings {
  appName: string;
  logoUrl: string;
  fbLink: string;
  tgLink: string;
  waLink: string;
  announcement?: string;
  methodDetails: Record<string, PaymentDetail[]>;
  methodIcons: Record<string, string>;
  serviceIcons: Record<string, string>;
  offers: AppOffer[];
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'email' | 'alert';
}
