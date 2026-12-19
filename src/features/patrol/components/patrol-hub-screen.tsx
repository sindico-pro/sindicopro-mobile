import { useQueryClient } from '@tanstack/react-query'
import { type Href, useRouter } from 'expo-router'
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  Footprints,
  MapPin,
  Play,
  Radio,
  Route,
  ShieldCheck,
} from 'lucide-react-native'
import { useState } from 'react'
import {
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import { useTheme } from '@/hooks/use-theme'
import { errorMessage } from '@/lib/graphql/errors'

import { startPatrolApi } from '../api/patrol-api'
import {
  formatPatrolDistance,
  formatPatrolDuration,
  statusLabelPt,
} from '../offline-queue'
import {
  useMyActivePatrol,
  usePatrolRoutes,
  usePatrolsList,
} from '../use-patrol'

export function PatrolHubScreen() {
  const theme = useTheme()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { selected } = useSelectedCondo()
  const condoId = selected?.id ?? null

  const activeQuery = useMyActivePatrol(condoId)
  const listQuery = usePatrolsList(condoId)
  const routesQuery = usePatrolRoutes(condoId)

  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null)
  const [observations, setObservations] = useState('')
  const [starting, setStarting] = useState(false)

  const activePatrol = activeQuery.data
  const patrols = listQuery.data?.items ?? []
  const routes = (routesQuery.data ?? []).filter((r) => r.is_active)

  async function handleStartPatrol() {
    if (!condoId) return
    setStarting(true)
    try {
      const created = await startPatrolApi({
        condo_id: condoId,
        route_id: selectedRouteId,
        observations: observations.trim() || null,
        started_from: Platform.OS === 'ios' ? 'MOBILE_IOS' : 'MOBILE_ANDROID',
      })
      setObservations('')
      await queryClient.invalidateQueries({ queryKey: ['patrols'] })
      await queryClient.invalidateQueries({ queryKey: ['patrol-active'] })
      router.push(`/patrol/active/${created.id}` as Href)
    } catch (err) {
      Alert.alert(
        'Não foi possível iniciar',
        err instanceof Error
          ? err.message
          : 'Verifique se já existe uma ronda ativa.',
      )
    } finally {
      setStarting(false)
    }
  }

  if (!condoId) {
    return (
      <Screen>
        <View style={styles.emptyWrap}>
          <StateView empty="Selecione um condomínio para iniciar ou acompanhar rondas." />
        </View>
      </Screen>
    )
  }

  return (
    <Screen edges={['left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={listQuery.isRefetching || activeQuery.isRefetching}
            tintColor={theme.primary}
            onRefresh={() => {
              void activeQuery.refetch()
              void listQuery.refetch()
              void routesQuery.refetch()
            }}
          />
        }>
        {/* Resume Active Patrol Card */}
        {activePatrol ? (
          <Pressable
            onPress={() =>
              router.push(`/patrol/active/${activePatrol.id}` as Href)
            }
            style={[
              styles.activeBanner,
              {
                backgroundColor: theme.primaryMuted,
                borderColor: theme.primary,
              },
            ]}>
            <View style={styles.bannerTop}>
              <Radio color={theme.primaryText} size={18} />
              <ThemedText style={{ color: theme.primaryText }} type="smallBold">
                Ronda em andamento
              </ThemedText>
            </View>
            <ThemedText type="subtitle">Retomar ronda ativa</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">
              {activePatrol.manual_checkpoints_count} ponto(s) ·{' '}
              {activePatrol.incidents_count} anormalidade(s)
            </ThemedText>
          </Pressable>
        ) : (
          <Card style={styles.startCard}>
            <View style={styles.cardHeader}>
              <ShieldCheck color={theme.primary} size={22} />
              <ThemedText type="subtitle">Nova ronda</ThemedText>
            </View>

            {routes.length > 0 ? (
              <View style={styles.routeWrap}>
                <ThemedText themeColor="textSecondary" type="smallBold">
                  Rota (opcional)
                </ThemedText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}>
                  <Pressable
                    onPress={() => setSelectedRouteId(null)}
                    style={[
                      styles.chip,
                      {
                        borderColor:
                          selectedRouteId === null
                            ? theme.primary
                            : theme.border,
                        backgroundColor:
                          selectedRouteId === null
                            ? theme.primary
                            : theme.background,
                      },
                    ]}>
                    <ThemedText
                      style={{
                        color:
                          selectedRouteId === null ? '#FFFFFF' : theme.text,
                        fontSize: 12,
                      }}
                      type="smallBold">
                      Ronda livre
                    </ThemedText>
                  </Pressable>
                  {routes.map((route) => {
                    const active = selectedRouteId === route.id
                    return (
                      <Pressable
                        key={route.id}
                        onPress={() => setSelectedRouteId(route.id)}
                        style={[
                          styles.chip,
                          {
                            borderColor: active ? theme.primary : theme.border,
                            backgroundColor: active
                              ? theme.primary
                              : theme.background,
                          },
                        ]}>
                        <ThemedText
                          style={{
                            color: active ? '#FFFFFF' : theme.text,
                            fontSize: 12,
                          }}
                          type="smallBold">
                          {route.name} ({route.points_count})
                        </ThemedText>
                      </Pressable>
                    )
                  })}
                </ScrollView>
              </View>
            ) : null}

            <TextInput
              onChangeText={setObservations}
              placeholder="Observações iniciais (opcional, ex.: turno noturno)"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.input,
                {
                  borderColor: theme.border,
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={observations}
            />

            <Button
              icon={Play}
              label="Iniciar ronda agora"
              loading={starting}
              onPress={() => void handleStartPatrol()}
            />
          </Card>
        )}

        {/* History List */}
        <View style={styles.section}>
          <ThemedText themeColor="textSecondary" type="smallBold">
            HISTÓRICO RECENTE ({patrols.length})
          </ThemedText>

          {listQuery.error ? (
            <StateView
              error={errorMessage(listQuery.error)}
              onRetry={() => void listQuery.refetch()}
            />
          ) : patrols.length === 0 && !listQuery.isPending ? (
            <Card>
              <ThemedText themeColor="textSecondary" type="small">
                Nenhuma ronda registrada ainda neste condomínio.
              </ThemedText>
            </Card>
          ) : (
            patrols.map((p) => {
              const isLive = p.status === 'IN_PROGRESS' || p.status === 'PAUSED'
              return (
                <Pressable
                  key={p.id}
                  onPress={() =>
                    router.push(
                      (isLive && activePatrol?.id === p.id
                        ? `/patrol/active/${p.id}`
                        : `/patrol/${p.id}`) as Href,
                    )
                  }>
                  <Card style={styles.rowCard}>
                    <View style={styles.rowTop}>
                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor:
                              p.status === 'COMPLETED'
                                ? '#D1FAE5'
                                : p.status === 'IN_PROGRESS'
                                  ? '#DBEAFE'
                                  : '#FEF3C7',
                          },
                        ]}>
                        <ThemedText
                          style={{
                            fontSize: 11,
                            color:
                              p.status === 'COMPLETED'
                                ? '#065F46'
                                : p.status === 'IN_PROGRESS'
                                  ? '#1E40AF'
                                  : '#92400E',
                          }}
                          type="smallBold">
                          {statusLabelPt(p.status)}
                        </ThemedText>
                      </View>
                      <ThemedText themeColor="textSecondary" type="small">
                        {new Date(p.started_at).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </ThemedText>
                    </View>

                    <View style={styles.rowMiddle}>
                      <View style={{ flex: 1 }}>
                        <ThemedText type="smallBold">
                          {p.responsible?.name ?? 'Colaborador'}
                        </ThemedText>
                        <View style={styles.metaRow}>
                          <Clock color={theme.textSecondary} size={13} />
                          <ThemedText themeColor="textSecondary" type="small">
                            {formatPatrolDuration(p.net_duration_seconds)}
                          </ThemedText>
                          <Footprints color={theme.textSecondary} size={13} />
                          <ThemedText themeColor="textSecondary" type="small">
                            {formatPatrolDistance(p.total_distance_meters)}
                          </ThemedText>
                          <MapPin color={theme.primary} size={13} />
                          <ThemedText themeColor="textSecondary" type="small">
                            {p.manual_checkpoints_count} pts
                          </ThemedText>
                        </View>
                        {p.route?.name ? (
                          <View style={styles.metaRow}>
                            <Route color={theme.textSecondary} size={12} />
                            <ThemedText themeColor="textSecondary" type="small">
                              {p.route.name}
                            </ThemedText>
                          </View>
                        ) : null}
                      </View>
                      <ChevronRight color={theme.textSecondary} size={18} />
                    </View>

                    {p.incidents_count > 0 ? (
                      <View style={styles.incidentTag}>
                        <AlertTriangle color="#B45309" size={13} />
                        <ThemedText
                          style={{ color: '#92400E', fontSize: 12 }}
                          type="smallBold">
                          {p.incidents_count}{' '}
                          {p.incidents_count === 1
                            ? 'anormalidade'
                            : 'anormalidades'}
                        </ThemedText>
                      </View>
                    ) : null}
                  </Card>
                </Pressable>
              )
            })
          )}
        </View>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  emptyWrap: { flex: 1, justifyContent: 'center', padding: Spacing.four },
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: 32 },
  activeBanner: {
    borderRadius: Radius.card,
    borderWidth: 1.5,
    padding: Spacing.three,
    gap: 6,
  },
  bannerTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  startCard: { gap: Spacing.three },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  routeWrap: { gap: 8 },
  chipsRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: 12,
    fontFamily: Fonts.sans,
    fontSize: 14,
  },
  section: { gap: 10 },
  rowCard: { gap: 8 },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  rowMiddle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  incidentTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
})
