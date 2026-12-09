import { useRouter } from 'expo-router'
import {
  ChevronRight,
  ClipboardCheck,
  Clock3,
  MapPin,
  Package,
  Search,
  X,
} from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CondoChipBar } from '@/components/ui/condo-chip-bar'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import {
  INSPECTION_STATUS_LABELS,
  INSPECTION_TYPE_LABELS,
  type InspectionSummary,
  type InventoryPlaceItem,
} from '@/features/inventory/api/inventory-api'
import { useInventoryOverview } from '@/features/inventory/use-inventory'
import { useTheme } from '@/hooks/use-theme'
import { formatDay, formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'

function fold(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function InventoryPlacesScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { user } = useSession()
  const condo = useSelectedCondo()
  const condoId = condo.selected?.id ?? null
  const overview = useInventoryOverview(user?.id ?? null, condoId)
  const [search, setSearch] = useState('')

  const places = useMemo(() => {
    const raw = overview.data?.places ?? []
    const q = fold(search.trim())
    if (!q) return raw
    return raw.filter((place) => fold(`${place.name} ${place.placeTypeName ?? ''}`).includes(q))
  }, [overview.data?.places, search])

  const active = overview.data?.activeInspections ?? []

  return (
    <Screen edges={['left', 'right']}>
      <CondoChipBar />

      {condo.loading || (condo.selected && overview.isPending) ? <StateView loading /> : null}
      {!condo.loading && condo.error ? (
        <StateView error={condo.error} onRetry={condo.retry} />
      ) : null}
      {!condo.loading && !condo.error && !condo.selected ? (
        <StateView empty="Escolha um condomínio para acessar os checklists." />
      ) : null}
      {condo.selected && overview.error ? (
        <StateView error={errorMessage(overview.error)} onRetry={() => void overview.refetch()} />
      ) : null}

      {overview.data ? (
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={overview.isRefetching}
              tintColor={theme.primary}
              onRefresh={() => void overview.refetch()}
            />
          }>
          {active.length > 0 ? (
            <View style={styles.section}>
              <ThemedText themeColor="textSecondary" type="smallBold">
                Retomar vistoria em andamento ({active.length})
              </ThemedText>
              {active.map((inspection) => (
                <ActiveInspectionCard
                  inspection={inspection}
                  key={inspection.id}
                  onPress={() =>
                    router.push({
                      pathname: '/inventory/inspections/[id]',
                      params: { id: inspection.id },
                    })
                  }
                />
              ))}
            </View>
          ) : null}

          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Espaços de Patrimônio para vistoria
            </ThemedText>
            {(overview.data.places.length > 5 || search) ? (
              <View style={styles.searchWrap}>
                <TextField
                  autoCapitalize="none"
                  autoCorrect={false}
                  label="Buscar local"
                  leading={<Search color={theme.textSecondary} size={18} />}
                  onChangeText={setSearch}
                  placeholder="Ex.: Salão de Festas, Churrasqueira…"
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
            ) : null}

            {places.length === 0 ? (
              <StateView
                empty={
                  search.trim()
                    ? 'Nenhuma localização encontrada.'
                    : 'Este condomínio ainda não tem espaços de Patrimônio cadastrados no inventário. Cadastre no painel web para iniciar checklists.'
                }
                emptyIcon={<ClipboardCheck color={theme.textSecondary} size={40} />}
              />
            ) : (
              places.map((place) => (
                <PlaceCard
                  key={place.id}
                  onPress={() =>
                    router.push({
                      pathname: '/inventory/places/[placeId]',
                      params: { placeId: place.id },
                    })
                  }
                  place={place}
                />
              ))
            )}
          </View>

          {(overview.data.consumablePlacesCount ?? 0) > 0 ? (
            <Card style={styles.infoCard}>
              <View style={styles.cardRow}>
                <Package color={theme.textSecondary} size={20} />
                <View style={styles.cardBody}>
                  <ThemedText type="smallBold">Uso e Consumo no painel web</ThemedText>
                  <ThemedText themeColor="textSecondary" type="small">
                    Este condomínio possui {overview.data.consumablePlacesCount ?? 0}{' '}
                    {(overview.data.consumablePlacesCount ?? 0) === 1
                      ? 'local de Uso e Consumo'
                      : 'locais de Uso e Consumo'}
                    . O controle de estoque e pedidos de baixa é gerenciado pelo painel web.
                  </ThemedText>
                </View>
              </View>
            </Card>
          ) : null}
        </ScrollView>
      ) : null}
    </Screen>
  )
}

function ActiveInspectionCard({
  inspection,
  onPress,
}: {
  inspection: InspectionSummary
  onPress: () => void
}) {
  const theme = useTheme()
  const tone: BadgeTone = inspection.status === 'AWAITING_SIGNATURE' ? 'warning' : 'neutral'
  return (
    <Pressable
      accessibilityLabel={`Retomar vistoria em ${inspection.placeName}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
      <Card style={[styles.card, { borderColor: theme.primary, borderWidth: 1 }]}>
        <View style={styles.cardRow}>
          <Clock3 color={theme.primary} size={20} />
          <View style={styles.cardBody}>
            <View style={styles.titleRow}>
              <ThemedText style={styles.flex} type="smallBold">
                {inspection.placeName}
              </ThemedText>
              <Badge label={INSPECTION_STATUS_LABELS[inspection.status]} tone={tone} />
            </View>
            <ThemedText themeColor="textSecondary" type="small">
              {INSPECTION_TYPE_LABELS[inspection.type]} · {inspection.reviewedItems}/
              {inspection.totalItems} conferidos
              {inspection.nonconformingItems > 0
                ? ` · ${inspection.nonconformingItems} não conforme(s)`
                : ''}
            </ThemedText>
            <ThemedText themeColor="textSecondary" type="small">
              Iniciada em {formatWhen(inspection.startedAt) ?? '—'}
              {inspection.recipientName ? ` · ${inspection.recipientName}` : ''}
            </ThemedText>
          </View>
          <ChevronRight color={theme.textSecondary} size={18} />
        </View>
      </Card>
    </Pressable>
  )
}

function PlaceCard({ place, onPress }: { place: InventoryPlaceItem; onPress: () => void }) {
  const theme = useTheme()
  const empty = place.deviceCount === 0
  return (
    <Pressable
      accessibilityLabel={place.name}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
      <Card style={styles.card}>
        <View style={styles.cardRow}>
          <MapPin color={empty ? theme.textSecondary : theme.primary} size={20} />
          <View style={styles.cardBody}>
            <View style={styles.titleRow}>
              <ThemedText style={styles.flex} type="smallBold">
                {place.name}
              </ThemedText>
              {place.inProgressCount > 0 ? (
                <Badge label={`${place.inProgressCount} aberta(s)`} tone="warning" />
              ) : null}
            </View>
            <ThemedText themeColor="textSecondary" type="small">
              {place.placeTypeName ? `${place.placeTypeName} · ` : ''}
              {empty
                ? 'Sem itens cadastrados'
                : `${place.deviceCount} ${place.deviceCount === 1 ? 'item' : 'itens'} no inventário`}
            </ThemedText>
            {place.lastCompletedAt ? (
              <ThemedText themeColor="textSecondary" type="small">
                Última vistoria: {formatDay(place.lastCompletedAt)}
              </ThemedText>
            ) : null}
          </View>
          <ChevronRight color={theme.textSecondary} size={18} />
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    gap: Spacing.four,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },
  section: {
    gap: Spacing.two,
  },
  searchWrap: {
    position: 'relative',
  },
  clearButton: {
    alignItems: 'center',
    bottom: 0,
    height: 52,
    justifyContent: 'center',
    position: 'absolute',
    right: Spacing.two,
    width: 40,
  },
  card: {
    padding: Spacing.three,
  },
  infoCard: {
    padding: Spacing.three,
    borderStyle: 'dashed',
  },
  cardRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  cardBody: {
    flex: 1,
    gap: Spacing.one,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
})
