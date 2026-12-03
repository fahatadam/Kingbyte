import type { Transaction } from './account-api';
import type { Enums } from '@/types/database.types';

const dateFormat = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' });
const timeFormat = new Intl.DateTimeFormat('en-NG', { hour: 'numeric', minute: '2-digit' });
const nairaFormat = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const transactionTitles: Record<Enums<'tx_type'>, string> = {
  airtime: 'Airtime',
  data: 'Mobile data',
  cable: 'Cable TV',
  electricity: 'Electricity',
  education: 'Exam PINs',
  betting: 'Betting',
  wallet_fund: 'Wallet funding',
  withdrawal: 'Withdrawal',
  transfer: 'Transfer',
  commission: 'Commission',
  cashback: 'Cashback',
  refund: 'Refund',
  adjustment: 'Wallet adjustment',
  bulk: 'Bulk purchase',
};

export const transactionStatuses: Record<Enums<'tx_status'>, string> = {
  pending: 'Pending',
  processing: 'Processing',
  successful: 'Successful',
  failed: 'Failed',
  reversed: 'Reversed',
  refunded: 'Refunded',
};

export function greeting(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatAccountDate(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? dateFormat.format(date) : 'Date unavailable';
}

export function formatAccountTime(value: number) {
  return timeFormat.format(value);
}

export function formatMoney(value: number, currency: string) {
  if (!Number.isFinite(value) || typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) return null;
  if (currency === 'NGN') return nairaFormat.format(value);
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(value);
}

export function transactionAmount(transaction: Transaction) {
  const { amount, currency, direction } = transaction;
  const formatted = formatMoney(direction ? Math.abs(amount) : amount, currency);
  if (!formatted) return 'Amount unavailable';
  if (direction === 'credit') return `+${formatted}`;
  if (direction === 'debit') return `−${formatted}`;
  return formatted;
}

export function maskedAccountNumber(value: string | null) {
  const digits = value?.replace(/\s/g, '');
  return digits && /^\d{10}$/.test(digits) ? `•••• ${digits.slice(-4)}` : null;
}

export function profileInitials(name?: string | null) {
  const parts = name?.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts?.map((part) => Array.from(part)[0]).join('').toLocaleUpperCase() ?? '';
}
