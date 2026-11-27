import { useRouter } from 'expo-router'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  Search,
  Share2,
  Truck,
  X,
} from 'lucide-react-native'
import { useDeferredValue, useMemo, useState } from 'react'
import {
  Pressable,
  RefreshControl,
  SectionList,
  Share,
  StyleSheet,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Banner } from '@/components/ui/banner'
import { Card } from '@/components/ui/card'
import { CondoChipBar } from '@/components/ui/condo-chip-bar'
import { FilterChips } from '@/components/ui/filter-chips'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import type {
  MovingListItem,
  MovingStatusFilter,
  MovingTypeFilter,
} from '@/features/movings/api/movings-api'
import {
  computeMovingRange,
  formatMovingTimeRange,
  groupMovingsByDay,
  MOVING_BLACKOUT_LABELS,
  type MovingWindow,
} from '@/features/movings/moving-format'
import { useMovings } from '@/features/movings/use-movings'
import { useTheme } from '@/hooks/use-theme'
import { getWebUrl } from '@/lib/env'
import { formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'

const statusBadge: Record<string, { label: string; tone: BadgeTone }> = {
  SCHEDULED: { label: 'Agendada', tone: 'warning' },
  COMPLETED: { label: 'Concluída', tone: 'success' },
  CANCELLED: { label: 'Cancelada', tone: 'neutral' },
}

export function MovingsScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { user } = useSession()
  const condo = useSelectedCondo()
  const condoId = condo.selected?.id ?? null

  const [window, setWindow] = useState<MovingWindow>('UPCOMING')
  const [monthOffset, setMonthOffset] = useState(0)
  const [status, setStatus] = useState<MovingStatusFilter>('SCHEDULED')
  const [movingType, setMovingType] = useState<MovingTypeFilter>('ALL')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)

  const range = useMemo(() => computeMovingRange(window, monthOffset), [window, monthOffset])
  const list = useMovings(user?.id ?? null, condoId, {
    status,
    movingType,
    rangeStart: range.rangeStart,
    rangeEnd: range.rangeEnd,
    search: deferredSearch,
  })

  const sections = useMemo(() => groupMovingsByDay(list.data?.items ?? []), [list.data?.items])
  const counts = list.data?.counts
  const nextBlackout = list.data?.upcomingBlackouts[0] ?? null

  async function sharePublicLink() {
    if (!condoId) return
    const base = getWebUrl() ?? 'https://sindicopro.adm.br'
    const link = `${base.replace(/\/$/, '')}/movings/schedule/${condoId}`
    await Share.share({
      message: `Link para agendar mudança no ${condo.selected?.name ?? 'condomínio'}: ${link}`,
      url: link,
    })
  }

  return (
    <Screen edges={['left', 'right']}>
      <CondoChipBar />
      <View style={styles.controls}>
        <View style={styles.windowRow}>
          <View style={styles.windowChips}>
            {(
              [
                { value: 'UPCOMING', label: 'Próximas' },
                { value: 'TODAY', label: counts ? `Hoje (${counts.today})` : 'Hoje' },
                { value: 'MONTH', label: 'Por mês' },
              ] as const
            ).map((option) => {
              const selected = window === option.value
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={option.value}
                  onPress={() => setWindow(option.value)}
                  style={[
                    styles.windowChip,
                    {
                      backgroundColor: selected ? theme.secondary : theme.surface,
                      borderColor: selected ? theme.secondary : theme.border,
                    },
                  ]}>
                  <ThemedText
                    style={{ color: selected ? theme.onSecondary : theme.text }}
                    type="smallBold">
                    {option.label}
                  </ThemedText>
                </Pressable>
              )
            })}
          </View>
          {condoId ? (
            <Pressable
              accessibilityLabel="Compartilhar link de agendamento"
              accessibilityRole="button"
              onPress={() => void sharePublicLink()}
              style={({ pressed }) => [
                styles.shareButton,
                {
                  backgroundColor: theme.primaryMuted,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}>
              <Share2 color={theme.primary} size={16} />
              <ThemedText style={{ color: theme.primaryText }} type="smallBold">
                Link
              </ThemedText>
            </Pressable>
          ) : null}
        </View>

        {window === 'MONTH' ? (
          <View
            style={[
              styles.monthBar,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Pressable
              accessibilityLabel="Mês anterior"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setMonthOffset((current) => current - 1)}
              style={styles.monthNav}>
              <ChevronLeft color={theme.text} size={20} />
            </Pressable>
            <ThemedText type="smallBold">{range.monthLabel}</ThemedText>
            <Pressable
              accessibilityLabel="Próximo mês"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setMonthOffset((current) => current + 1)}
              style={styles.monthNav}>
              <ChevronRight color={theme.text} size={20} />
            </Pressable>
          </View>
        ) : null}

        <View style={styles.searchWrap}>
          <TextField
            autoCapitalize="none"
            autoCorrect={false}
            label="Buscar mudança"
            leading={<Search color={theme.textSecondary} size={18} />}
            onChangeText={setSearch}
            placeholder="Morador, bloco ou unidade"
            value={search}
          />
          {search ? (
            <Pressable
              accessibilityLabel="Limpar busca"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setSearch('')}
              style={styles.clearButton}>
              <X color={theme.textSecondary} size={18} />
            </Pressable>
          ) : null}
        </View>

        <FilterChips
          onChange={setStatus}
          options={[
            { value: 'SCHEDULED', label: 'Agendadas', count: counts?.scheduled },
            { value: 'COMPLETED', label: 'Concluídas', count: counts?.completed },
            { value: 'CANCELLED', label: 'Canceladas', count: counts?.cancelled },
            {
              value: 'ALL',
              label: 'Todas',
              count: counts ? counts.scheduled + counts.completed + counts.cancelled : undefined,
            },
          ]}
          value={status}
        />

        <View style={styles.typeRow}>
          {(
            [
              { value: 'ALL', label: 'Entrada e saída' },
              { value: 'IN', label: 'Entrada' },
              { value: 'OUT', label: 'Saída' },
            ] as const
          ).map((option) => {
            const selected = movingType === option.value
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={option.value}
                onPress={() => setMovingType(option.value)}
                style={[
                  styles.typePill,
                  {
                    backgroundColor: selected ? theme.primaryMuted : 'transparent',
                    borderColor: selected ? theme.primary : theme.border,
                  },
                ]}>
                <ThemedText
                  style={{ color: selected ? theme.primaryText : theme.textSecondary }}
                  type="smallBold">
                  {option.label}
                </ThemedText>
              </Pressable>
            )
          })}
        </View>
      </View>

      {nextBlackout ? (
        <Banner
          message={`Bloqueio próximo: ${MOVING_BLACKOUT_LABELS[nextBlackout.reason] ?? nextBlackout.reason} (${formatWhen(nextBlackout.startsAt) ?? ''})${nextBlackout.note ? ` · ${nextBlackout.note}` : ''}`}
          tone="neutral"
        />
      ) : null}

      {condo.loading || (condo.selected && list.isPending) ? <StateView loading /> : null}
      {!condo.loading && condo.error ? <StateView error={condo.error} onRetry={condo.retry} /> : null}
      {!condo.loading && !condo.error && !condo.selected ? (
        <StateView empty="Escolha um condomínio para acompanhar as mudanças." />
      ) : null}
      {condo.selected && list.error ? (
        <StateView error={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : null}

      {list.data ? (
        <SectionList
          contentContainerStyle={sections.length === 0 ? styles.empty : styles.list}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <StateView
              empty="Nenhuma mudança encontrada neste período."
              emptyIcon={<Truck color={theme.textSecondary} size={40} />}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={list.isRefetching}
              tintColor={theme.primary}
              onRefresh={() => void list.refetch()}
            />
          }
          renderItem={({ item }) => (
            <MovingRow
              item={item}
              onPress={() => router.push({ pathname: '/movings/[id]', params: { id: item.id } })}
            />
          )}
          renderSectionHeader={({ section }) => (
            <ThemedText style={styles.sectionTitle} themeColor="textSecondary" type="smallBold">
              {section.title}
            </ThemedText>
          )}
          sections={sections}
          stickySectionHeadersEnabled={false}
        />
      ) : null}
    </Screen>
  )
}

function MovingRow({ item, onPress }: { item: MovingListItem; onPress: () => void }) {
  const theme = useTheme()
  const badge = statusBadge[item.status] ?? { label: item.status, tone: 'neutral' as const }
  const isEntry = item.movingType === 'IN'
  const TypeIcon = isEntry ? ArrowDownLeft : ArrowUpRight
  const location = [item.blockName, item.unityName ? `Unid. ${item.unityName}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <Pressable
      accessibilityLabel={`Mudança de ${item.personName}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
      <Card style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.timeRow}>
            <Clock3 color={theme.primary} size={16} />
            <ThemedText type="smallBold">
              {formatMovingTimeRange(item.scheduledAt, item.endsAt)}
            </ThemedText>
          </View>
          <Badge label={badge.label} tone={badge.tone} />
        </View>
        <View style={styles.cardBody}>
          <ThemedText type="smallBold">{item.personName}</ThemedText>
          {location ? (
            <ThemedText themeColor="textSecondary" type="small">
              {location}
            </ThemedText>
          ) : null}
        </View>
        <View style={styles.cardFooter}>
          <View style={[styles.typeTag, { backgroundColor: theme.backgroundElement }]}>
            <TypeIcon color={isEntry ? theme.primary : theme.secondary} size={14} />
            <ThemedText type="smallBold">{isEntry ? 'Entrada' : 'Saída'}</ThemedText>
          </View>
          {item.hasNotes ? (
            <View style={styles.notesTag}>
              <FileText color={theme.textSecondary} size={14} />
              <ThemedText themeColor="textSecondary" type="small">
                Com observação
              </ThemedText>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  controls: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.one,
  },
  windowRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
  },
  windowChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  windowChip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  shareButton: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  monthBar: {
    alignItems: 'center',
    borderRadius: Radius.control,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: Spacing.three,
    minHeight: 44,
    paddingHorizontal: Spacing.two,
  },
  monthNav: {
    padding: Spacing.one,
  },
  searchWrap: {
    paddingHorizontal: Spacing.three,
    position: 'relative',
  },
  clearButton: {
    alignItems: 'center',
    bottom: 0,
    height: 52,
    justifyContent: 'center',
    position: 'absolute',
    right: Spacing.four,
    width: 40,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  typePill: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  sectionTitle: {
    marginBottom: Spacing.one,
    marginTop: Spacing.three,
  },
  list: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.five,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    gap: Spacing.two,
    marginBottom: Spacing.two,
    padding: Spacing.three,
  },
  cardTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
  },
  cardBody: {
    gap: Spacing.half,
  },
  cardFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  typeTag: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  notesTag: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
  },
})
