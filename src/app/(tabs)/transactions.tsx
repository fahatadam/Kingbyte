import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardPageTitle, DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { TransactionList } from '@/components/dashboard/TransactionList';
import { DashboardColors, dashboardStyles } from '@/constants/dashboard-theme';
import { Radius, Spacing } from '@/constants/theme';
import { useAccountQuery } from '@/hooks/use-account-query';
import { readTransactions, TRANSACTION_PAGE_SIZE } from '@/lib/account-api';
import type { Enums } from '@/types/database.types';

const filters: { label: string; types?: readonly Enums<'tx_type'>[] }[] = [
  { label: 'All' },
  { label: 'Airtime', types: ['airtime'] },
  { label: 'Data', types: ['data'] },
  { label: 'Bills', types: ['cable', 'electricity'] },
  { label: 'Funding', types: ['wallet_fund'] },
];

export default function TransactionsScreen() {
  const [filter, setFilter] = useState(0);
  const [page, setPage] = useState(0);
  const readPage = useCallback(async (userId: string, signal: AbortSignal) => {
    const rows = await readTransactions(
      userId, signal, TRANSACTION_PAGE_SIZE + 1, page * TRANSACTION_PAGE_SIZE, filters[filter].types,
    );
    return { items: rows.slice(0, TRANSACTION_PAGE_SIZE), hasNext: rows.length > TRANSACTION_PAGE_SIZE };
  }, [filter, page]);
  const { result, refreshing, refresh } = useAccountQuery(readPage);
  const hasNext = result.status === 'ready' && result.data.hasNext;
  const list = result.status === 'ready' ? { ...result, data: result.data.items } : result;

  return (
    <DashboardScreen>
      <DashboardScroll refreshing={refreshing} onRefresh={refresh}>
        <DashboardPageTitle title="Transactions" description="Review your wallet and service activity." />
        <View style={styles.filters}>
          {filters.map(({ label }, index) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: filter === index }}
              key={label}
              onPress={() => { setFilter(index); setPage(0); }}
              style={({ pressed }) => [styles.chip, filter === index && styles.selectedChip, pressed && dashboardStyles.pressed]}>
              <Text style={[styles.chipText, filter === index && styles.selectedText]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <TransactionList key={`${filter}-${page}`} result={list} onRetry={refresh} filtered={filter !== 0 || page > 0} />
        {(page > 0 || hasNext) && (
          <View style={styles.pagination}>
            {page > 0 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => setPage((current) => current - 1)}
                style={({ pressed }) => [styles.chip, pressed && dashboardStyles.pressed]}>
                <ArrowLeft size={16} color={DashboardColors.primary} />
                <Text style={styles.selectedText}>Previous</Text>
              </Pressable>
            )}
            {hasNext && (
              <Pressable
                accessibilityRole="button"
                onPress={() => setPage((current) => current + 1)}
                style={({ pressed }) => [styles.chip, pressed && dashboardStyles.pressed]}>
                <Text style={styles.selectedText}>Next</Text>
                <ArrowRight size={16} color={DashboardColors.primary} />
              </Pressable>
            )}
          </View>
        )}
      </DashboardScroll>
    </DashboardScreen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: {
    ...dashboardStyles.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderRadius: Radius.full,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
  },
  selectedChip: { backgroundColor: DashboardColors.softBlue, borderColor: DashboardColors.pressed },
  chipText: { ...dashboardStyles.label, color: DashboardColors.muted, fontSize: 13 },
  selectedText: { ...dashboardStyles.label, color: DashboardColors.primary, fontSize: 13 },
  pagination: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignSelf: 'flex-end', marginTop: Spacing.md },
});
