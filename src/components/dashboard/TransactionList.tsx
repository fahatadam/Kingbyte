import { router } from 'expo-router';
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Clock3, GraduationCap, ReceiptText,
  Smartphone, Tv, Wifi, X, Zap, type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDashboardSize } from './DashboardLayout';
import { EmptyPanel, ErrorPanel, RowsSkeleton } from './DashboardStates';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import type { AccountResult } from '@/hooks/use-account-query';
import type { Transaction } from '@/lib/account-api';
import { formatAccountDate, formatAccountTime, transactionAmount, transactionStatuses, transactionTitles } from '@/lib/account-format';

const serviceIcons: Partial<Record<Transaction['type'], LucideIcon>> = {
  airtime: Smartphone,
  data: Wifi,
  cable: Tv,
  electricity: Zap,
  education: GraduationCap,
  transfer: ArrowLeftRight,
};

function TransactionStatusBadge({ status }: { status: Transaction['status'] }) {
  const tone = status === 'successful' ? styles.success
    : status === 'failed' ? styles.failed
    : status === 'pending' || status === 'processing' ? styles.pending
    : styles.neutral;

  return (
    <View style={[styles.status, { backgroundColor: tone.backgroundColor }]}>
      <Text style={[styles.statusLabel, { color: tone.color }]}>{transactionStatuses[status]}</Text>
    </View>
  );
}

function TransactionItem({ transaction, onPress }: { transaction: Transaction; onPress: () => void }) {
  const { width, fontScale } = useDashboardSize();
  const stacked = width < 340 || fontScale > 1.3;
  const { type, status, reference, direction, created_at } = transaction;
  const isCredit = direction === 'credit';
  const Icon = serviceIcons[type] ?? (isCredit ? ArrowDownLeft : direction === 'debit' ? ArrowUpRight : ReceiptText);
  const title = transactionTitles[type];
  const amount = transactionAmount(transaction);
  const date = formatAccountDate(created_at);
  const shortRef = reference.length > 12 ? `…${reference.slice(-10)}` : reference;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${amount}, ${transactionStatuses[status]}, ${date}`}
      accessibilityHint="Opens transaction details"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && dashboardStyles.pressed]}>
      <View style={[dashboardStyles.iconTile, isCredit && styles.creditIcon]}>
        <Icon size={19} color={isCredit ? DashboardColors.success : DashboardColors.primary} strokeWidth={1.8} />
      </View>
      <View style={[styles.rowBody, stacked && styles.stacked]}>
        <View style={[styles.copy, stacked && styles.stackedCopy]}>
          <Text style={dashboardStyles.label}>{title}</Text>
          <Text style={styles.meta}>{date} · {shortRef}</Text>
        </View>
        <View style={[styles.money, stacked && styles.stackedMoney]}>
          <Text style={[styles.amount, isCredit && styles.credit]}>{amount}</Text>
          <TransactionStatusBadge status={status} />
        </View>
      </View>
    </Pressable>
  );
}

function TransactionReceipt({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const date = new Date(transaction.created_at);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.scrim}>
        <View accessibilityViewIsModal style={styles.receipt}>
          <ScrollView contentContainerStyle={styles.receiptContent} bounces={false}>
            <View style={styles.receiptHeader}>
              <Text accessibilityRole="header" style={dashboardStyles.heading}>Transaction Details</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close transaction details"
                onPress={onClose}
                style={({ pressed }) => [styles.close, pressed && dashboardStyles.pressed]}>
                <X size={22} color={DashboardColors.navy} />
              </Pressable>
            </View>
            <View style={styles.receiptAmount}>
              <Text style={dashboardStyles.body}>{transactionTitles[transaction.type]}</Text>
              <Text style={dashboardStyles.title}>{transactionAmount(transaction)}</Text>
              <TransactionStatusBadge status={transaction.status} />
            </View>
            <Text style={dashboardStyles.body}>Reference</Text>
            <Text selectable style={dashboardStyles.label}>{transaction.reference}</Text>
            <Text style={dashboardStyles.body}>Date and time</Text>
            <Text style={dashboardStyles.label}>
              {formatAccountDate(transaction.created_at)}
              {Number.isFinite(date.getTime()) && ` · ${formatAccountTime(date.getTime())}`}
            </Text>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function TransactionList({
  result,
  onRetry,
  filtered = false,
}: {
  result: AccountResult<Transaction[]>;
  onRetry: () => void;
  filtered?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>();

  if (result.status === 'loading') return <RowsSkeleton label="Loading transactions" />;
  if (result.status === 'error') return <ErrorPanel title="Couldn’t load transactions" onRetry={onRetry} />;
  if (!result.data.length) {
    return (
      <EmptyPanel
        icon={Clock3}
        title={filtered ? 'No matching transactions' : 'No transactions yet'}
        description={filtered ? 'Choose another filter to see more activity.' : 'Your wallet and service activity will appear here.'}
      />
    );
  }

  const selected = result.data.find(({ id }) => id === selectedId);

  return (
    <View style={styles.list}>
      {result.data.map((transaction) => (
        <TransactionItem key={transaction.id} transaction={transaction} onPress={() => setSelectedId(transaction.id)} />
      ))}
      {selected && <TransactionReceipt transaction={selected} onClose={() => setSelectedId(undefined)} />}
    </View>
  );
}

export function RecentTransactions({
  result,
  onRetry,
}: {
  result: AccountResult<Transaction[]>;
  onRetry: () => void;
}) {
  return (
    <View style={styles.recent}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={dashboardStyles.heading}>Recent Transactions</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View all transactions"
          onPress={() => router.navigate('/(tabs)/transactions')}
          style={({ pressed }) => [styles.viewAll, pressed && dashboardStyles.pressed]}>
          <Text style={styles.link}>View All</Text>
          <ArrowUpRight size={15} color={DashboardColors.primary} />
        </Pressable>
      </View>
      <TransactionList result={result} onRetry={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  recent: { gap: Spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, minHeight: 48, paddingHorizontal: Spacing.sm, borderRadius: Radius.md },
  link: { ...dashboardStyles.label, color: DashboardColors.primary },
  list: { ...dashboardStyles.surface, overflow: 'hidden', backgroundColor: DashboardColors.border, gap: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, backgroundColor: DashboardColors.white, padding: Spacing.md },
  rowBody: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  stacked: { flexDirection: 'column', gap: Spacing.xs },
  copy: { flex: 1, gap: Spacing.xs },
  stackedCopy: { flex: 0, maxWidth: '100%' },
  meta: { fontSize: 12, color: DashboardColors.muted },
  money: { alignItems: 'flex-end', maxWidth: '53%', gap: Spacing.xs },
  stackedMoney: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', maxWidth: '100%', gap: Spacing.sm },
  amount: { ...dashboardStyles.label, fontVariant: ['tabular-nums'] },
  creditIcon: { backgroundColor: DashboardColors.mintSurface },
  credit: { color: DashboardColors.success },
  status: { borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 3 },
  statusLabel: { fontSize: 11, fontWeight: '600' },
  success: { color: DashboardColors.success, backgroundColor: DashboardColors.mintSurface },
  pending: { color: DashboardColors.warning, backgroundColor: DashboardColors.amberSurface },
  failed: { color: DashboardColors.danger, backgroundColor: DashboardColors.redSurface },
  neutral: { color: DashboardColors.muted, backgroundColor: DashboardColors.field },
  scrim: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg, backgroundColor: 'rgba(2,12,52,0.62)' },
  receipt: { ...dashboardStyles.surface, width: '100%', maxWidth: 440, maxHeight: '100%' },
  receiptContent: { padding: Spacing.lg, gap: Spacing.sm },
  receiptHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm },
  close: { ...dashboardStyles.iconTile, width: 48, height: 48 },
  receiptAmount: { alignItems: 'flex-start', gap: Spacing.xs, borderRadius: Radius.lg, backgroundColor: DashboardColors.field, padding: Spacing.md, marginBottom: Spacing.sm },
});
