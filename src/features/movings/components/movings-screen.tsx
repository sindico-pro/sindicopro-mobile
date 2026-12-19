import { useRouter } from 'expo-router'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  QrCode,
  Search,
  Share2,
  Truck,
  Users,
  X,
} from 'lucide-react-native'
import { useDeferredValue, useMemo, useState } from 'react'
import {
  Alert,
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
import {
  movingsApi,
  type MovingListItem,
  type MovingStatusFilter,
  type MovingTypeFilter,
} from '@/features/movings/api/movings-api'
import {
  computeMovingRange,
  formatMovingTimeRange,
  groupMovingsByDay,
  MOVING_BLACKOUT_LABELS,
  type MovingWindow,
} from '@/features/movings/moving-format'
import { useMovings } from '@/features/movings/use-movings'
import { QrScannerModal } from '@/features/patrol/components/qr-scanner-modal'
import { useTheme } from '@/hooks/use-theme'
import { getWebUrl } from '@/lib/env'
import { formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'

const statusBadge: Record<string, { label: string; tone: BadgeTone }> = {
  PENDING_APPROVAL: { label: 'Aguardando aprov.', tone: 'warning' },
  SCHEDULED: { label: 'Agendada', tone: 'warning' },
  IN_PROGRESS: { label: 'Em andamento', tone: 'success' },
  COMPLETED: { label: 'Concluída', tone: 'success' },
  CANCELLED: { label: 'Cancelada', tone: 'neutral' },
  REJECTED: { label: 'Recusada', tone: 'danger' },
  NO_SHOW: { label: 'Não compareceu', tone: 'warning' },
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
  const [qrOpen, setQrOpen] = useState(false)
  const deferredSearch = useDeferredValue(search)

  const range = useMemo(
    () => computeMovingRange(window, monthOffset),
    [window, monthOffset],
  )
  const list = useMovings(user?.id ?? null, condoId, {
    status,
    movingType,
    rangeStart: range.rangeStart,
    rangeEnd: range.rangeEnd,
    search: deferredSearch,
  })

  const sections = useMemo(
    () => groupMovingsByDay(list.data?.items ?? []),
    [list.data?.items],
  )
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

  async function handleQrScanned(code: string) {
    setQrOpen(false)
    try {
      const found = await movingsApi.lookupByCode(code)
      router.push({ pathname: '/movings/[id]', params: { id: found.id } })
    } catch (caught) {
      Alert.alert(
        'Passe não encontrado',
        errorMessage(caught) || 'Verifique o protocolo ou QR Code do morador.',
      )
    }
  }

  const filterOptions = useMemo(() => {
    const base: {
      value: MovingStatusFilter
      label: string
      count?: number
    }[] = [
      {
        value: 'SCHEDULED',
        label: 'Ativas',
        count: counts ? counts.scheduled + counts.inProgress : undefined,
      },
    ]

    if (counts && counts.pendingApproval > 0) {
      base.push({
        value: 'PENDING_APPROVAL',
        label: 'Pendentes',
        count: counts.pendingApproval,
      })
    }

    base.push(
      { value: 'COMPLETED', label: 'Concluídas', count: counts?.completed },
      { value: 'CANCELLED', label: 'Canceladas', count: counts?.cancelled },
      {
        value: 'ALL',
        label: 'Todas',
        count: counts
          ? counts.scheduled +
            counts.inProgress +
            counts.pendingApproval +
            counts.completed +
            counts.cancelled
          : undefined,
      },
    )

    return base
  }, [counts])

  return (
    <Screen edges={['left', 'right']}>
      <CondoChipBar />
      <View style={styles.controls}>
        <View style={styles.windowRow}>
          <View style={styles.windowChips}>
            {(
              [
                { value: 'UPCOMING', label: 'Próximas' },
                {
                  value: 'TODAY',
                  label: counts ? `Hoje (${counts.today})` : 'Hoje',
                },
                { value: 'MONTH', label: 'Mês' },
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
                      backgroundColor: selected
                        ? theme.secondary
                        : theme.surface,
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

          <View style={styles.topActions}>
            <Pressable
              accessibilityLabel="Ler QR Code do passe de mudança"
              accessibilityRole="button"
              onPress={() => setQrOpen(true)}
              style={({ pressed }) => [
                styles.iconActionBtn,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}>
              <QrCode color={theme.primary} size={16} />
            </Pressable>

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
                <Share2 color={theme.primary} size={15} />
                <ThemedText
                  style={{ color: theme.primaryText }}
                  type="smallBold">
                  Link
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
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
            placeholder="Morador, protocolo, placa ou unidade"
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
          options={filterOptions}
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
                    backgroundColor: selected
                      ? theme.primaryMuted
                      : 'transparent',
                    borderColor: selected ? theme.primary : theme.border,
                  },
                ]}>
                <ThemedText
                  style={{
                    color: selected ? theme.primaryText : theme.textSecondary,
                  }}
                  type="smallBold">
                  {option.label}
                </ThemedText>
              </Pressable>
            )
          })}
        </View>
      </View>

      {counts && counts.inProgress > 0 ? (
        <Banner
          message={`${counts.inProgress} ${counts.inProgress === 1 ? 'mudança em andamento agora' : 'mudanças em andamento agora'} — toque no card para vistoria e check-out.`}
          tone="success"
        />
      ) : null}

      {nextBlackout ? (
        <Banner
          message={`Bloqueio próximo: ${MOVING_BLACKOUT_LABELS[nextBlackout.reason] ?? nextBlackout.reason} (${formatWhen(nextBlackout.startsAt) ?? ''})${nextBlackout.note ? ` · ${nextBlackout.note}` : ''}`}
          tone="neutral"
        />
      ) : null}

      {condo.loading || (condo.selected && list.isPending) ? (
        <StateView loading />
      ) : null}
      {!condo.loading && condo.error ? (
        <StateView error={condo.error} onRetry={condo.retry} />
      ) : null}
      {!condo.loading && !condo.error && !condo.selected ? (
        <StateView empty="Escolha um condomínio para acompanhar as mudanças." />
      ) : null}
      {condo.selected && list.error ? (
        <StateView
          error={errorMessage(list.error)}
          onRetry={() => void list.refetch()}
        />
      ) : null}

      {list.data ? (
        <SectionList
          contentContainerStyle={
            sections.length === 0 ? styles.empty : styles.list
          }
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
              onPress={() =>
                router.push({
                  pathname: '/movings/[id]',
                  params: { id: item.id },
                })
              }
            />
          )}
          renderSectionHeader={({ section }) => (
            <ThemedText
              style={styles.sectionTitle}
              themeColor="textSecondary"
              type="smallBold">
              {section.title}
            </ThemedText>
          )}
          sections={sections}
          stickySectionHeadersEnabled={false}
        />
      ) : null}

      <QrScannerModal
        visible={qrOpen}
        onClose={() => setQrOpen(false)}
        onScanned={(code) => void handleQrScanned(code)}
      />
    </Screen>
  )
}

function MovingRow({
  item,
  onPress,
}: {
  item: MovingListItem
  onPress: () => void
}) {
  const theme = useTheme()
  const badge = statusBadge[item.status] ?? {
    label: item.status,
    tone: 'neutral' as const,
  }
  const isEntry = item.movingType === 'IN'
  const TypeIcon = isEntry ? ArrowDownLeft : ArrowUpRight
  const location = [
    item.blockName,
    item.unityName ? `${item.unityLabel} ${item.unityName}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const carrierSummary = [item.carrierName, item.vehiclePlate]
    .filter(Boolean)
    .join(' · ')

  return (
    <Pressable
      accessibilityLabel={`Mudança de ${item.personName}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
      <Card
        style={[
          styles.card,
          item.status === 'IN_PROGRESS'
            ? { borderColor: theme.primary, borderWidth: 1.5 }
            : undefined,
        ]}>
        <View style={styles.cardTop}>
          <View style={styles.timeRow}>
            <Clock3 color={theme.primary} size={16} />
            <ThemedText type="smallBold">
              {formatMovingTimeRange(item.scheduledAt, item.endsAt)}
            </ThemedText>
            {item.protocol ? (
              <ThemedText themeColor="textSecondary" type="small">
                · {item.protocol}
              </ThemedText>
            ) : null}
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
          {carrierSummary ? (
            <ThemedText themeColor="textSecondary" type="small">
              {carrierSummary}
              {item.crewCount > 0 ? ` · ${item.crewCount} ajudante(s)` : ''}
            </ThemedText>
          ) : null}
        </View>

        <View style={styles.cardFooter}>
          <View
            style={[
              styles.typeTag,
              { backgroundColor: theme.backgroundElement },
            ]}>
            <TypeIcon
              color={isEntry ? theme.primary : theme.secondary}
              size={14}
            />
            <ThemedText type="smallBold">
              {isEntry ? 'Entrada' : 'Saída'}
            </ThemedText>
          </View>

          <View style={styles.footerBadges}>
            {item.damageReported ? (
              <View style={styles.notesTag}>
                <AlertTriangle color={theme.danger} size={14} />
                <ThemedText style={{ color: theme.danger }} type="smallBold">
                  Avaria
                </ThemedText>
              </View>
            ) : null}
            {item.crewCount > 0 && !carrierSummary ? (
              <View style={styles.notesTag}>
                <Users color={theme.textSecondary} size={14} />
                <ThemedText themeColor="textSecondary" type="small">
                  {item.crewCount}
                </ThemedText>
              </View>
            ) : null}
            {item.hasNotes ? (
              <View style={styles.notesTag}>
                <FileText color={theme.textSecondary} size={14} />
                <ThemedText themeColor="textSecondary" type="small">
                  Obs.
                </ThemedText>
              </View>
            ) : null}
          </View>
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
  topActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
  },
  iconActionBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 34,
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
    gap: Spacing.one,
  },
  timeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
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
  footerBadges: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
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
    gap: Spacing.half,
  },
})
