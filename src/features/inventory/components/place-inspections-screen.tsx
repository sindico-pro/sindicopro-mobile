import { useLocalSearchParams, useRouter } from 'expo-router'
import { CheckCircle2, ChevronRight, ClipboardList, Clock3 } from 'lucide-react-native'
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Banner } from '@/components/ui/banner'
import { Card } from '@/components/ui/card'
import { Fab } from '@/components/ui/fab'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import {
  INSPECTION_STATUS_LABELS,
  INSPECTION_TYPE_LABELS,
  type InspectionSummary,
} from '@/features/inventory/api/inventory-api'
import { usePlaceInspections } from '@/features/inventory/use-inventory'
import { useTheme } from '@/hooks/use-theme'
import { formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'

const statusTone: Record<string, BadgeTone> = {
  DRAFT: 'neutral',
  IN_PROGRESS: 'warning',
  AWAITING_SIGNATURE: 'warning',
  COMPLETED: 'success',
  CANCELED: 'neutral',
}

export function PlaceInspectionsScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { placeId } = useLocalSearchParams<{ placeId?: string }>()
  const { user } = useSession()
  const query = usePlaceInspections(user?.id ?? null, placeId ?? null)
  const data = query.data

  if (query.isPending) return <StateView loading />
  if (query.error) {
    return <StateView error={errorMessage(query.error)} onRetry={() => void query.refetch()} />
  }
  if (!data) return <StateView empty="Localização não encontrada." />

  const canStart = data.canCreate && data.deviceCount > 0

  return (
    <Screen edges={['left', 'right']}>
      <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
        <ThemedText type="smallBold">{data.placeName}</ThemedText>
        <ThemedText themeColor="textSecondary" type="small">
          {data.deviceCount}{' '}
          {data.deviceCount === 1 ? 'item cadastrado no inventário' : 'itens cadastrados no inventário'}
        </ThemedText>
      </View>

      {data.deviceCount === 0 ? (
        <Banner
          message="Cadastre ao menos um item no inventário deste local pelo site antes de iniciar uma vistoria."
          tone="neutral"
        />
      ) : null}

      <FlatList
        contentContainerStyle={data.inspections.length === 0 ? styles.empty : styles.list}
        data={data.inspections}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <StateView
            empty={
              canStart
                ? 'Nenhuma vistoria realizada ainda. Toque em "Iniciar vistoria" para começar.'
                : 'Nenhuma vistoria realizada neste local.'
            }
            emptyIcon={<ClipboardList color={theme.textSecondary} size={40} />}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching}
            tintColor={theme.primary}
            onRefresh={() => void query.refetch()}
          />
        }
        renderItem={({ item }) => (
          <InspectionRow
            item={item}
            onPress={() => {
              if (!item.isLegacy) {
                router.push({ pathname: '/inventory/inspections/[id]', params: { id: item.id } })
              }
            }}
          />
        )}
      />

      {canStart ? (
        <Fab
          label="Iniciar vistoria"
          onPress={() =>
            router.push({
              pathname: '/inventory/places/[placeId]/new',
              params: { placeId: data.placeId, placeName: data.placeName },
            })
          }
        />
      ) : null}
    </Screen>
  )
}

function InspectionRow({ item, onPress }: { item: InspectionSummary; onPress: () => void }) {
  const theme = useTheme()
  const completed = item.status === 'COMPLETED'
  const IconComp = completed ? CheckCircle2 : Clock3

  return (
    <Pressable
      accessibilityLabel={`${INSPECTION_TYPE_LABELS[item.type]} ${INSPECTION_STATUS_LABELS[item.status]}`}
      accessibilityRole="button"
      disabled={item.isLegacy}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: item.isLegacy ? 0.65 : pressed ? 0.85 : 1 }]}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.iconCircle, { backgroundColor: theme.primaryMuted }]}>
            <IconComp color={theme.primary} size={20} />
          </View>
          <View style={styles.body}>
            <View style={styles.topRow}>
              <ThemedText type="smallBold">{INSPECTION_TYPE_LABELS[item.type]}</ThemedText>
              <Badge
                label={INSPECTION_STATUS_LABELS[item.status]}
                tone={statusTone[item.status] ?? 'neutral'}
              />
              {item.isLegacy ? <Badge label="Registro anterior" tone="neutral" /> : null}
            </View>
            <ThemedText themeColor="textSecondary" type="small">
              {formatWhen(item.startedAt) ?? '—'}
              {item.residentName || item.recipientName
                ? ` · ${item.residentName ?? item.recipientName}`
                : ''}
            </ThemedText>
            {!item.isLegacy ? (
              <ThemedText themeColor="textSecondary" type="small">
                {item.reviewedItems}/{item.totalItems} conferidos
                {item.nonconformingItems > 0
                  ? ` · ${item.nonconformingItems} não conforme(s)`
                  : ''}
              </ThemedText>
            ) : null}
          </View>
          {!item.isLegacy ? <ChevronRight color={theme.textSecondary} size={18} /> : null}
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.half,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  list: {
    gap: Spacing.two,
    padding: Spacing.three,
    paddingBottom: 140,
  },
  empty: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 140,
  },
  card: {
    padding: Spacing.three,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  iconCircle: {
    alignItems: 'center',
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  body: {
    flex: 1,
    gap: Spacing.one,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
})
