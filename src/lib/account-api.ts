import { supabase } from '@/lib/supabase';
import type { Enums, Tables } from '@/types/database.types';

export type Wallet = Pick<
  Tables<'wallets'>,
  'balance' | 'currency' | 'status' | 'virtual_account_bank' | 'virtual_account_number'
>;

export type Transaction = Pick<
  Tables<'transactions'>,
  'id' | 'reference' | 'amount' | 'currency' | 'type' | 'status' | 'created_at'
> & { direction: 'credit' | 'debit' | null };

export type Notification = Pick<Tables<'notifications'>, 'id' | 'title' | 'body' | 'read_at' | 'created_at'>;

export const TRANSACTION_PAGE_SIZE = 24;

const transactionColumns = 'id,reference,amount,currency,type,status,created_at';
const creditTypes = new Set<Enums<'tx_type'>>(['wallet_fund', 'commission', 'cashback', 'refund']);

function knownDirection(type: Enums<'tx_type'>): Transaction['direction'] {
  if (creditTypes.has(type)) return 'credit';
  if (type === 'transfer' || type === 'adjustment') return null;
  return 'debit';
}

export async function readWallet(userId: string, signal: AbortSignal): Promise<Wallet | null> {
  const { data, error } = await supabase
    .from('wallets')
    .select('balance,currency,status,virtual_account_bank,virtual_account_number')
    .eq('user_id', userId)
    .abortSignal(signal)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function readWalletLimit(userId: string, signal: AbortSignal) {
  const { data, error } = await supabase
    .from('wallets')
    .select('daily_limit,currency')
    .eq('user_id', userId)
    .abortSignal(signal)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function readTransactionSummary(userId: string, signal: AbortSignal) {
  const count = () => supabase
    .from('transactions')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .abortSignal(signal);

  const [total, successful] = await Promise.all([
    count(),
    count().eq('status', 'successful'),
  ]);
  if (total.error || successful.error || total.count === null || successful.count === null) {
    throw new Error('Transaction totals unavailable');
  }
  return { total: total.count, successful: successful.count };
}

export async function readTransactions(
  userId: string,
  signal: AbortSignal,
  limit: number,
  offset = 0,
  types?: readonly Enums<'tx_type'>[],
): Promise<Transaction[]> {
  const query = supabase
    .from('transactions')
    .select(transactionColumns)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + limit - 1)
    .abortSignal(signal);
  if (types?.length) query.in('type', types);

  const { data, error } = await query;
  if (error) throw error;

  const ambiguousIds = data.filter(({ type }) => knownDirection(type) === null).map(({ id }) => id);
  const directions = new Map<string, Transaction['direction']>();

  if (ambiguousIds.length) {
    const { data: entries } = await supabase
      .from('wallet_ledger')
      .select('transaction_id,entry')
      .eq('user_id', userId)
      .in('transaction_id', ambiguousIds)
      .abortSignal(signal);

    for (const { transaction_id: id, entry } of entries ?? []) {
      if (!id) continue;
      directions.set(id, !directions.has(id) || directions.get(id) === entry ? entry : null);
    }
  }

  return data.map((row) => ({ ...row, direction: knownDirection(row.type) ?? directions.get(row.id) ?? null }));
}

export function readRecentTransactions(userId: string, signal: AbortSignal) {
  return readTransactions(userId, signal, 4);
}

export async function readUnreadCount(userId: string, signal: AbortSignal) {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .is('read_at', null)
    .abortSignal(signal);
  if (error) throw error;
  if (count === null) throw new Error('Unread count unavailable');
  return count;
}

export async function readNotifications(userId: string, signal: AbortSignal): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id,title,body,read_at,created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(50)
    .abortSignal(signal);
  if (error) throw error;
  return data;
}

export async function markNotificationRead(userId: string, id: string, signal: AbortSignal) {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('id', id)
    .is('read_at', null)
    .abortSignal(signal);
  if (error) throw error;
}

const supportedCategories = ['airtime', 'data', 'electricity', 'cable'] as const;
export type ServiceId = (typeof supportedCategories)[number];

const billCategories: readonly ServiceId[] = ['electricity', 'cable'];

async function readProducts(category: ServiceId, signal: AbortSignal, limit: number) {
  const products = supabase
    .from('service_products')
    .select('id,service_name')
    .eq('category', category)
    .eq('status', true)
    .order('service_name')
    .limit(limit)
    .abortSignal(signal);

  if (!billCategories.includes(category)) {
    const { data, error } = await products;
    if (error) throw error;
    return data;
  }

  const [productResult, billResult] = await Promise.all([
    products,
    supabase
      .from('bills')
      .select('id,service_name:name')
      .eq('category', category)
      .eq('is_active', true)
      .order('name')
      .limit(limit)
      .abortSignal(signal),
  ]);
  const entries = [...productResult.data ?? [], ...billResult.data ?? []];
  if (!entries.length && (productResult.error || billResult.error)) {
    throw new Error('Service catalog unavailable');
  }
  return [...new Map(entries.map((item) => [item.service_name, item])).values()];
}

export async function readServiceCategories(_userId: string, signal: AbortSignal) {
  const availability = await Promise.allSettled(
    supportedCategories.map(async (category) => (await readProducts(category, signal, 1)).length > 0),
  );
  const available = supportedCategories.filter((_, index) => {
    const result = availability[index];
    return result.status === 'fulfilled' && result.value;
  });
  if (!available.length && availability.some(({ status }) => status === 'rejected')) {
    throw new Error('Service catalog unavailable');
  }
  return available;
}

export function readServiceProducts(category: ServiceId, signal: AbortSignal) {
  return readProducts(category, signal, 40);
}
