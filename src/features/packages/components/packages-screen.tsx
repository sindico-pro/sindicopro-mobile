import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { AlertCircle, Clock3, PackageCheck, Search, X } from 'lucide-react-native'
import { useDeferredValue, useState } from 'react'
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CondoChipBar } from '@/components/ui/condo-chip-bar'
import { Fab } from '@/components/ui/fab'
import { FilterChips } from '@/components/ui/filter-chips'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import type { PackageListItem, PackageStatusFilter } from '@/features/packages/api/packages-api'
import { usePackages } from '@/features/packages/use-packages'
import { formatWaitingMinutes, isLongWait } from '@/features/packages/waiting-label'
import { useTheme } from '@/hooks/use-theme'
import { formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'

const PAGE_SIZE = 30

const statusBadge: Record<string, { label: string; tone: BadgeTone }> = {
  AWAITING_PICKUP: { label: 'Aguardando', tone: 'warning' },
  PICKED_UP: { label: 'Retirada', tone: 'success' },
  CANCELED: { label: 'Cancelada', tone: 'neutral' },
}

export function PackagesScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { user } = useSession()
  const condo = useSelectedCondo()
  const condoId = condo.selected?.id ?? null
  const [status, setStatus] = useState<PackageStatusFilter>('AWAITING_PICKUP')
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const deferredSearch = useDeferredValue(search)

  const list = usePackages(user?.id ?? null, condoId, status, deferredSearch, limit)
  const counts = list.data?.counts
  const items = list.data?.items ?? []
  const totalForFilter = counts
    ? status === 'AWAITING_PICKUP'
      ? counts.awaitingPickup
      : status === 'PICKED_UP'
        ? counts.pickedUp
        : status === 'CANCELED'
          ? counts.canceled
          : counts.awaitingPickup + counts.pickedUp + counts.canceled
    : 0
  const hasMore = !deferredSearch.trim() && items.length < totalForFilter && items.length >= limit

  return (
    <Screen edges={['left', 'right']}>
      <CondoChipBar />
      <View style={styles.controls}>
        <View style={styles.searchWrap}>
          <TextField
            autoCapitalize="none"
            autoCorrect={false}
            label="Buscar encomenda"
            leading={<Search color={theme.textSecondary} size={18} />}
            onChangeText={(value) => {
              setSearch(value)
              setLimit(PAGE_SIZE)
            }}
            placeholder="Código, morador, bloco ou unidade"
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
          onChange={(next) => {
            setStatus(next)
            setLimit(PAGE_SIZE)
          }}
          options={[
            { value: 'AWAITING_PICKUP', label: 'Aguardando', count: counts?.awaitingPickup },
            { value: 'PICKED_UP', label: 'Retiradas', count: counts?.pickedUp },
            { value: 'CANCELED', label: 'Canceladas', count: counts?.canceled },
            {
              value: 'ALL',
              label: 'Todas',
              count: counts
                ? counts.awaitingPickup + counts.pickedUp + counts.canceled
                : undefined,
            },
          ]}
          value={status}
        />
      </View>

      {condo.loading || (condo.selected && list.isPending) ? <StateView loading /> : null}
      {!condo.loading && condo.error ? <StateView error={condo.error} onRetry={condo.retry} /> : null}
      {!condo.loading && !condo.error && !condo.selected ? (
        <StateView empty="Escolha um condomínio para acompanhar as encomendas." />
      ) : null}
      {condo.selected && list.error ? (
        <StateView error={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : null}

      {list.data ? (
        <FlatList
          contentContainerStyle={items.length === 0 ? styles.empty : styles.list}
          data={items}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <StateView
              empty={
                deferredSearch.trim()
                  ? 'Nenhuma encomenda encontrada para esta busca.'
                  : 'Nenhuma encomenda neste filtro.'
              }
              emptyIcon={<PackageCheck color={theme.textSecondary} size={40} />}
            />
          }
          ListFooterComponent={
            hasMore ? (
              <View style={styles.footer}>
                <Button
                  label="Carregar mais"
                  loading={list.isFetching}
                  onPress={() => setLimit((current) => current + PAGE_SIZE)}
                  variant="tonal"
                />
              </View>
            ) : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={list.isRefetching}
              tintColor={theme.primary}
              onRefresh={() => void list.refetch()}
            />
          }
          renderItem={({ item }) => (
            <PackageRow
              item={item}
              onPress={() => router.push({ pathname: '/packages/[id]', params: { id: item.id } })}
            />
          )}
        />
      ) : null}

      {list.data?.canCreate ? (
        <Fab label="Nova encomenda" onPress={() => router.push('/packages/new')} />
      ) : null}
    </Screen>
  )
}

function PackageRow({ item, onPress }: { item: PackageListItem; onPress: () => void }) {
  const theme = useTheme()
  const badge = statusBadge[item.status] ?? { label: item.status, tone: 'neutral' as const }
  const address = [item.blockName, item.unityName ? `Unid. ${item.unityName}` : null]
    .filter(Boolean)
    .join(' · ')
  const longWait = item.status === 'AWAITING_PICKUP' && isLongWait(item.waitingMinutes)

  return (
    <Pressable
      accessibilityLabel={`Encomenda ${item.code}, ${item.recipientName}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
      <Card style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardBody}>
            <View style={styles.codeRow}>
              <ThemedText style={[styles.code, { color: theme.primary }]}>{item.code}</ThemedText>
              <Badge label={badge.label} tone={badge.tone} />
            </View>
            <ThemedText numberOfLines={1} type="smallBold">
              {item.recipientName}
            </ThemedText>
            {address ? (
              <ThemedText numberOfLines={1} themeColor="textSecondary" type="small">
                {address}
              </ThemedText>
            ) : null}
          </View>
          {item.coverPhotoUrl ? (
            <Image contentFit="cover" source={{ uri: item.coverPhotoUrl }} style={styles.thumb} />
          ) : null}
        </View>
        <View style={[styles.metaRow, { borderTopColor: theme.border }]}>
          <View style={styles.metaItem}>
            <Clock3 color={longWait ? theme.danger : theme.textSecondary} size={14} />
            <ThemedText
              style={longWait ? { color: theme.danger } : undefined}
              themeColor={longWait ? undefined : 'textSecondary'}
              type="small">
              {formatWaitingMinutes(item.waitingMinutes)} de espera
            </ThemedText>
          </View>
          <ThemedText themeColor="textSecondary" type="small">
            {formatWhen(item.registeredAt) ?? ''}
          </ThemedText>
        </View>
        {item.emailStatus === 'FAILED' ? (
          <View style={styles.emailAlert}>
            <AlertCircle color={theme.danger} size={14} />
            <ThemedText themeColor="danger" type="small">
              Falha no envio do e-mail
            </ThemedText>
          </View>
        ) : null}
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  controls: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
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
  list: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.one,
    paddingBottom: 140,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 140,
  },
  footer: {
    paddingVertical: Spacing.three,
  },
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  cardTop: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  cardBody: {
    flex: 1,
    gap: Spacing.one,
  },
  codeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 3,
    lineHeight: 26,
  },
  thumb: {
    borderRadius: Radius.control,
    height: 64,
    width: 64,
  },
  metaRow: {
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.two,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
  },
  emailAlert: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
  },
})
