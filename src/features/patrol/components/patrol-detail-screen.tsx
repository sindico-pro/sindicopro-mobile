import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import { Image } from 'expo-image'
import { useLocalSearchParams } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import {
  AlertTriangle,
  ExternalLink,
  Footprints,
  MapPin,
  Mic,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react-native'
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { Radius, Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'
import { getWebUrl } from '@/lib/env'
import { errorMessage } from '@/lib/graphql/errors'
import { authImageHeaders } from '@/lib/rest-client'

import {
  formatPatrolDistance,
  formatPatrolDuration,
  severityLabelPt,
  statusLabelPt,
} from '../offline-queue'
import { usePatrolDetail } from '../use-patrol'

function IncidentAudioRow({
  uri,
  durationSeconds,
}: {
  uri: string
  durationSeconds?: number | null
}) {
  const theme = useTheme()
  const player = useAudioPlayer({ uri })
  const status = useAudioPlayerStatus(player)

  function togglePlay() {
    if (status.playing) {
      player.pause()
    } else {
      if (status.didJustFinish) {
        void player.seekTo(0)
      }
      player.play()
    }
  }

  return (
    <Pressable
      onPress={togglePlay}
      style={[
        styles.audioPlayBtn,
        { backgroundColor: theme.primaryMuted },
      ]}>
      {status.playing ? (
        <Pause color={theme.primaryText} size={16} />
      ) : (
        <Play color={theme.primaryText} size={16} />
      )}
      <Mic color={theme.primaryText} size={15} />
      <ThemedText style={{ color: theme.primaryText }} type="smallBold">
        {status.playing ? 'Pausar áudio' : 'Ouvir áudio'}
        {durationSeconds ? ` (${durationSeconds}s)` : ''}
      </ThemedText>
    </Pressable>
  )
}

export function PatrolDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const patrolId = String(id ?? '')
  const theme = useTheme()
  const imageHeaders = authImageHeaders()
  const { data: patrol, isPending, error, refetch, isRefetching } =
    usePatrolDetail(patrolId)

  if (isPending && !patrol) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} size="large" />
        </View>
      </Screen>
    )
  }

  if (error || !patrol) {
    return (
      <Screen>
        <View style={styles.center}>
          <StateView
            error={error ? errorMessage(error) : 'Ronda não encontrada.'}
            onRetry={() => void refetch()}
          />
        </View>
      </Screen>
    )
  }

  const highlightedPoints = (patrol.checkpoints ?? []).filter(
    (c) => c.kind !== 'AUTO_BREADCRUMB',
  )
  const incidents = patrol.incidents ?? []
  const webUrl = getWebUrl()

  return (
    <Screen edges={['left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            tintColor={theme.primary}
            onRefresh={() => void refetch()}
          />
        }>
        <Card style={styles.summaryCard}>
          <View style={styles.topRow}>
            <ThemedText type="subtitle">
              {patrol.responsible?.name ?? 'Colaborador'}
            </ThemedText>
            <View style={styles.badge}>
              <ThemedText style={{ fontSize: 11, color: '#065F46' }} type="smallBold">
                {statusLabelPt(patrol.status)}
              </ThemedText>
            </View>
          </View>
          <ThemedText themeColor="textSecondary" type="small">
            {patrol.condo?.name ?? 'Condomínio'}
            {patrol.route?.name ? ` · ${patrol.route.name}` : ' · Ronda livre'}
          </ThemedText>

          <View style={styles.statsGrid}>
            <View style={styles.statCell}>
              <ThemedText themeColor="textSecondary" type="small">
                Duração
              </ThemedText>
              <ThemedText type="smallBold">
                {formatPatrolDuration(patrol.net_duration_seconds)}
              </ThemedText>
            </View>
            <View style={styles.statCell}>
              <ThemedText themeColor="textSecondary" type="small">
                Distância
              </ThemedText>
              <ThemedText type="smallBold">
                {formatPatrolDistance(patrol.total_distance_meters)}
              </ThemedText>
            </View>
            <View style={styles.statCell}>
              <ThemedText themeColor="textSecondary" type="small">
                Pontos
              </ThemedText>
              <ThemedText type="smallBold">
                {highlightedPoints.length}
                {patrol.expected_checkpoints_count
                  ? `/${patrol.expected_checkpoints_count}`
                  : ''}
              </ThemedText>
            </View>
          </View>

          {patrol.observations ? (
            <ThemedText style={styles.obs} themeColor="textSecondary" type="small">
              {patrol.observations}
            </ThemedText>
          ) : null}

          {webUrl ? (
            <Button
              icon={ExternalLink}
              label="Abrir mapa completo no site"
              onPress={() =>
                void WebBrowser.openBrowserAsync(
                  `${webUrl.replace(/\/$/, '')}/patrol/${patrol.id}?condo=${patrol.condo_id}`,
                )
              }
              variant="tonal"
            />
          ) : null}
        </Card>

        {/* Incidents */}
        <View style={styles.section}>
          <ThemedText themeColor="textSecondary" type="smallBold">
            ANORMALIDADES ({incidents.length})
          </ThemedText>
          {incidents.length === 0 ? (
            <Card>
              <ThemedText themeColor="textSecondary" type="small">
                Nenhuma anormalidade relatada nesta ronda.
              </ThemedText>
            </Card>
          ) : (
            incidents.map((inc) => (
              <Card key={inc.id} style={styles.incidentCard}>
                <View style={styles.topRow}>
                  <View style={styles.sevRow}>
                    <AlertTriangle color="#D97706" size={15} />
                    <ThemedText style={{ color: '#B45309', fontSize: 12 }} type="smallBold">
                      {severityLabelPt(inc.severity)}
                    </ThemedText>
                  </View>
                  <ThemedText themeColor="textSecondary" type="small">
                    {new Date(inc.recorded_at).toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </ThemedText>
                </View>

                <ThemedText type="smallBold">{inc.title}</ThemedText>
                {inc.location_label ? (
                  <ThemedText themeColor="textSecondary" type="small">
                    Local: {inc.location_label}
                  </ThemedText>
                ) : null}
                {inc.description ? (
                  <ThemedText type="small">{inc.description}</ThemedText>
                ) : null}

                {inc.audio_url ? (
                  <IncidentAudioRow
                    durationSeconds={inc.audio_duration_seconds}
                    uri={inc.audio_url}
                  />
                ) : null}

                {inc.audio_transcript ? (
                  <View
                    style={[
                      styles.transcriptBox,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderLeftColor: theme.primary,
                      },
                    ]}>
                    <View style={styles.sevRow}>
                      <Sparkles color={theme.primaryText} size={12} />
                      <ThemedText
                        style={{ color: theme.primaryText, fontSize: 11 }}
                        type="smallBold">
                        Transcrição IA
                      </ThemedText>
                    </View>
                    <ThemedText type="small">“{inc.audio_transcript}”</ThemedText>
                  </View>
                ) : null}

                {inc.photos && inc.photos.length > 0 ? (
                  <View style={styles.photoRow}>
                    {inc.photos.map((ph, idx) => (
                      <Image
                        key={ph.canonical_ref + idx}
                        source={{
                          uri: ph.thumb_url || ph.url,
                          headers: imageHeaders,
                        }}
                        style={styles.photoThumb}
                        contentFit="cover"
                      />
                    ))}
                  </View>
                ) : null}
              </Card>
            ))
          )}
        </View>

        {/* Highlighted Checkpoints */}
        <View style={styles.section}>
          <ThemedText themeColor="textSecondary" type="smallBold">
            PONTOS REGISTRADOS ({highlightedPoints.length})
          </ThemedText>
          {highlightedPoints.length === 0 ? (
            <Card>
              <View style={styles.sevRow}>
                <Footprints color={theme.textSecondary} size={16} />
                <ThemedText themeColor="textSecondary" type="small">
                  Apenas trilha GPS automática gravada ({patrol.checkpoints_count}{' '}
                  amostras).
                </ThemedText>
              </View>
            </Card>
          ) : (
            highlightedPoints.map((cp, idx) => (
              <Card key={cp.id} style={styles.cpCard}>
                <View style={styles.topRow}>
                  <View style={styles.sevRow}>
                    <MapPin color={theme.primary} size={15} />
                    <ThemedText type="smallBold">
                      #{idx + 1} ·{' '}
                      {cp.label ||
                        cp.route_point_name ||
                        (cp.kind === 'QR_SCAN' ? 'QR Validado' : 'Ponto GPS')}
                    </ThemedText>
                  </View>
                  <ThemedText themeColor="textSecondary" type="small">
                    {new Date(cp.recorded_at).toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </ThemedText>
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  content: { padding: Spacing.three, gap: Spacing.three, paddingBottom: 32 },
  summaryCard: { gap: Spacing.two },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  statCell: { gap: 2 },
  obs: { paddingTop: 4 },
  section: { gap: 10 },
  incidentCard: { gap: 8 },
  sevRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  audioPlayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 40,
    borderRadius: Radius.control,
    paddingHorizontal: 12,
  },
  transcriptBox: {
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    gap: 4,
  },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoThumb: { width: 84, height: 84, borderRadius: 10 },
  cpCard: { paddingVertical: 12 },
})
