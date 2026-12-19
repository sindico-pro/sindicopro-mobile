import { useQueryClient } from '@tanstack/react-query'
import * as Haptics from 'expo-haptics'
import { useKeepAwake } from 'expo-keep-awake'
import * as Location from 'expo-location'
import * as Network from 'expo-network'
import { type Href, useLocalSearchParams, useRouter } from 'expo-router'
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  MapPin,
  Moon,
  Pause,
  Play,
  QrCode,
  Radio,
  RefreshCw,
  Square,
  Sun,
  Wifi,
} from 'lucide-react-native'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'

import {
  addPatrolCheckpointApi,
  createPatrolIncidentApi,
  endPatrolApi,
  scanPatrolQrApi,
  syncPatrolEventsApi,
  updatePatrolStatusApi,
  uploadPatrolAudioFromUri,
  uploadPatrolPhotoFromUri,
} from '../api/patrol-api'
import {
  enqueueOfflineCheckpoint,
  formatPatrolDistance,
  formatPatrolTimer,
  haversineMeters,
  loadPatrolOfflineQueue,
  type PatrolOfflineQueue,
  savePatrolOfflineQueue,
} from '../offline-queue'
import { usePatrolAiAccess, usePatrolDetail } from '../use-patrol'
import { QrScannerModal } from './qr-scanner-modal'
import { ReportIncidentModal } from './report-incident-modal'

export function ActivePatrolScreen() {
  useKeepAwake()

  const { id } = useLocalSearchParams<{ id: string }>()
  const patrolId = String(id ?? '')
  const router = useRouter()
  const theme = useTheme()
  const queryClient = useQueryClient()

  const { data: patrol, isPending, refetch } = usePatrolDetail(patrolId)
  const { data: aiAccess } = usePatrolAiAccess()

  const [nightMode, setNightMode] = useState(false)
  const [pointLabel, setPointLabel] = useState('')
  const [recordingPoint, setRecordingPoint] = useState(false)
  const [ending, setEnding] = useState(false)
  const [togglingPause, setTogglingPause] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [incidentOpen, setIncidentOpen] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const [currentCoords, setCurrentCoords] = useState<{
    latitude: number
    longitude: number
    accuracy?: number | null
  } | null>(null)
  const [gpsStatus, setGpsStatus] = useState<string>('Buscando GPS…')
  const [isOnline, setIsOnline] = useState(true)
  const [offlineQueue, setOfflineQueue] = useState<PatrolOfflineQueue>({
    checkpoints: [],
    incidents: [],
  })
  const [syncing, setSyncing] = useState(false)

  const lastBreadcrumbRef = useRef<{ lat: number; lng: number; at: number } | null>(
    null,
  )

  const pendingCount =
    offlineQueue.checkpoints.length + offlineQueue.incidents.length

  const refreshQueue = useCallback(async () => {
    if (!patrolId) return
    const q = await loadPatrolOfflineQueue(patrolId)
    setOfflineQueue(q)
  }, [patrolId])

  useEffect(() => {
    if (!patrolId) return
    let cancelled = false
    void loadPatrolOfflineQueue(patrolId).then((q) => {
      if (!cancelled) setOfflineQueue(q)
    })
    return () => {
      cancelled = true
    }
  }, [patrolId])

  const flushOfflineQueue = useCallback(async () => {
    if (!patrolId || syncing) return
    const q = await loadPatrolOfflineQueue(patrolId)
    if (q.checkpoints.length === 0 && q.incidents.length === 0) return

    const net = await Network.getNetworkStateAsync()
    if (net.isConnected === false) return

    setSyncing(true)
    try {
      if (q.checkpoints.length > 0) {
        await syncPatrolEventsApi({
          patrol_id: patrolId,
          checkpoints: q.checkpoints.map((c) => ({
            patrol_id: patrolId,
            client_event_id: c.client_event_id,
            kind: c.kind,
            latitude: c.latitude,
            longitude: c.longitude,
            accuracy_meters: c.accuracy_meters ?? null,
            speed_mps: c.speed_mps ?? null,
            label: c.label ?? null,
            qr_token: c.qr_token ?? null,
            recorded_at: c.recorded_at,
          })),
        })
      }

      const remainingIncidents = []
      for (const inc of q.incidents) {
        try {
          const uploadedPhotos = []
          for (const uri of inc.localPhotoUris) {
            const up = await uploadPatrolPhotoFromUri(patrolId, uri)
            uploadedPhotos.push({
              canonical_ref: up.canonicalRef,
              file_name: up.fileName,
              mime_type: up.mimeType,
              size_bytes: up.sizeBytes,
            })
          }
          let audioData = null
          if (inc.localAudioUri) {
            audioData = await uploadPatrolAudioFromUri(
              patrolId,
              inc.localAudioUri,
              inc.audioDurationSeconds ?? undefined,
            )
          }
          await createPatrolIncidentApi({
            patrol_id: patrolId,
            client_event_id: inc.client_event_id,
            title: inc.title ?? null,
            description: inc.description ?? null,
            category: inc.category,
            severity: inc.severity,
            latitude: inc.latitude ?? null,
            longitude: inc.longitude ?? null,
            accuracy_meters: inc.accuracy_meters ?? null,
            location_label: inc.location_label ?? null,
            photos: uploadedPhotos,
            audio_canonical_ref: audioData?.canonicalRef ?? null,
            audio_duration_seconds: audioData?.durationSeconds ?? null,
            audio_mime_type: audioData?.mimeType ?? null,
            audio_transcript: audioData?.transcript ?? null,
            transcription_status: audioData?.transcriptionStatus ?? 'NONE',
            auto_create_occurrence: inc.auto_create_occurrence ?? false,
            recorded_at: inc.recorded_at,
          })
        } catch {
          remainingIncidents.push(inc)
        }
      }

      const nextQueue: PatrolOfflineQueue = {
        checkpoints: [],
        incidents: remainingIncidents,
      }
      await savePatrolOfflineQueue(patrolId, nextQueue)
      setOfflineQueue(nextQueue)
      await refetch()
    } catch {
      /* keep queue intact for next retry */
    } finally {
      setSyncing(false)
    }
  }, [patrolId, syncing, refetch])

  // Network listener
  useEffect(() => {
    void Network.getNetworkStateAsync().then((s) =>
      setIsOnline(s.isConnected !== false),
    )
    const sub = Network.addNetworkStateListener((state) => {
      const connected = state.isConnected !== false
      setIsOnline(connected)
      if (connected) void flushOfflineQueue()
    })
    return () => sub.remove()
  }, [flushOfflineQueue])

  // Live timer
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  // Redirect if patrol finished
  useEffect(() => {
    if (!patrol) return
    if (patrol.status !== 'IN_PROGRESS' && patrol.status !== 'PAUSED') {
      router.replace(`/patrol/${patrol.id}` as Href)
    }
  }, [patrol, router])

  // Continuous GPS tracking (AUTO_BREADCRUMB — Decision #4)
  useEffect(() => {
    if (patrol?.status !== 'IN_PROGRESS') return
    let active = true
    let watcher: Location.LocationSubscription | null = null

    void (async () => {
      try {
        const perm = await Location.requestForegroundPermissionsAsync()
        if (!perm.granted) {
          if (active) setGpsStatus('Permissão de GPS negada')
          return
        }
        watcher = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 20_000,
            distanceInterval: 15,
          },
          (loc) => {
            if (!active) return
            const { latitude, longitude, accuracy, speed } = loc.coords
            setCurrentCoords({ latitude, longitude, accuracy })
            setGpsStatus(`GPS ±${Math.round(accuracy ?? 0)}m`)

            if (accuracy != null && accuracy > 65) return

            const now = Date.now()
            const prev = lastBreadcrumbRef.current
            const dist = prev
              ? haversineMeters(prev.lat, prev.lng, latitude, longitude)
              : Infinity
            const dt = prev ? (now - prev.at) / 1000 : Infinity

            if (dist >= 25 || (dt >= 45 && dist >= 8)) {
              lastBreadcrumbRef.current = { lat: latitude, lng: longitude, at: now }
              const clientEventId = `mob-bc-${now}-${Math.random().toString(36).slice(2, 6)}`
              const recordedAt = new Date(now).toISOString()

              void addPatrolCheckpointApi({
                patrol_id: patrolId,
                client_event_id: clientEventId,
                kind: 'AUTO_BREADCRUMB',
                latitude,
                longitude,
                accuracy_meters: accuracy ?? null,
                speed_mps: speed ?? null,
                is_mocked: Boolean((loc as { mocked?: boolean }).mocked),
                recorded_at: recordedAt,
              }).catch(async () => {
                const next = await enqueueOfflineCheckpoint(patrolId, {
                  client_event_id: clientEventId,
                  kind: 'AUTO_BREADCRUMB',
                  latitude,
                  longitude,
                  accuracy_meters: accuracy ?? null,
                  speed_mps: speed ?? null,
                  recorded_at: recordedAt,
                })
                if (active) setOfflineQueue(next)
              })
            }
          },
        )
      } catch {
        if (active) setGpsStatus('GPS indisponível')
      }
    })()

    return () => {
      active = false
      watcher?.remove()
    }
  }, [patrol?.status, patrolId])

  const elapsedSeconds = useMemo(() => {
    if (!patrol?.started_at) return 0
    const startMs = new Date(patrol.started_at).getTime()
    const refMs =
      patrol.status === 'PAUSED' && patrol.paused_at
        ? new Date(patrol.paused_at).getTime()
        : nowMs
    const gross = Math.max(0, Math.floor((refMs - startMs) / 1000))
    return Math.max(0, gross - (patrol.total_paused_seconds ?? 0))
  }, [patrol, nowMs])

  const highlightedPoints = useMemo(
    () =>
      (patrol?.checkpoints ?? []).filter((c) => c.kind !== 'AUTO_BREADCRUMB'),
    [patrol?.checkpoints],
  )
  const incidents = patrol?.incidents ?? []
  const isPaused = patrol?.status === 'PAUSED'

  async function handleRecordPoint() {
    if (!patrol || isPaused) return
    setRecordingPoint(true)
    try {
      let coords = currentCoords
      if (!coords) {
        const perm = await Location.requestForegroundPermissionsAsync()
        if (!perm.granted) {
          Alert.alert(
            'GPS necessário',
            'Ative a permissão de localização para registrar pontos da ronda.',
          )
          return
        }
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        })
        coords = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          accuracy: loc.coords.accuracy,
        }
        setCurrentCoords(coords)
      }

      const clientEventId = `mob-pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const recordedAt = new Date().toISOString()
      const label = pointLabel.trim() || null

      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      }

      try {
        await addPatrolCheckpointApi({
          patrol_id: patrolId,
          client_event_id: clientEventId,
          kind: 'MANUAL',
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy_meters: coords.accuracy ?? null,
          label,
          recorded_at: recordedAt,
        })
        setPointLabel('')
        await refetch()
      } catch {
        const next = await enqueueOfflineCheckpoint(patrolId, {
          client_event_id: clientEventId,
          kind: 'MANUAL',
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy_meters: coords.accuracy ?? null,
          label,
          recorded_at: recordedAt,
        })
        setOfflineQueue(next)
        setPointLabel('')
        Alert.alert(
          'Salvo offline',
          'Sem sinal no momento. O ponto será sincronizado automaticamente.',
        )
      }
    } finally {
      setRecordingPoint(false)
    }
  }

  async function handleQrScanned(qrToken: string) {
    setQrOpen(false)
    const clientEventId = `mob-qr-${Date.now()}`
    const recordedAt = new Date().toISOString()
    try {
      await scanPatrolQrApi({
        patrol_id: patrolId,
        qr_token: qrToken,
        latitude: currentCoords?.latitude ?? null,
        longitude: currentCoords?.longitude ?? null,
        accuracy_meters: currentCoords?.accuracy ?? null,
        client_event_id: clientEventId,
        recorded_at: recordedAt,
      })
      await refetch()
      Alert.alert('QR validado', `Ponto ${qrToken} registrado na ronda!`)
    } catch (err) {
      const net = await Network.getNetworkStateAsync()
      if (net.isConnected === false && currentCoords) {
        const next = await enqueueOfflineCheckpoint(patrolId, {
          client_event_id: clientEventId,
          kind: 'QR_SCAN',
          qr_token: qrToken,
          latitude: currentCoords.latitude,
          longitude: currentCoords.longitude,
          accuracy_meters: currentCoords.accuracy ?? null,
          recorded_at: recordedAt,
        })
        setOfflineQueue(next)
        Alert.alert(
          'QR salvo offline',
          'Será validado assim que a conexão voltar.',
        )
      } else {
        Alert.alert(
          'QR Code inválido',
          err instanceof Error
            ? err.message
            : 'Este código não pertence ao condomínio.',
        )
      }
    }
  }

  async function handleTogglePause() {
    if (!patrol) return
    setTogglingPause(true)
    try {
      const next = patrol.status === 'PAUSED' ? 'IN_PROGRESS' : 'PAUSED'
      await updatePatrolStatusApi({ patrol_id: patrolId, status: next })
      await refetch()
    } catch {
      Alert.alert('Erro', 'Não foi possível alterar o status da ronda.')
    } finally {
      setTogglingPause(false)
    }
  }

  function confirmEndPatrol() {
    Alert.alert(
      'Encerrar ronda?',
      `Você registrou ${highlightedPoints.length} ponto(s) e ${incidents.length} anormalidade(s). Deseja finalizar agora?`,
      [
        { text: 'Continuar', style: 'cancel' },
        {
          text: 'Encerrar',
          style: 'destructive',
          onPress: () => void finishPatrol(),
        },
      ],
    )
  }

  async function finishPatrol() {
    setEnding(true)
    try {
      if (pendingCount > 0) {
        await flushOfflineQueue()
      }
      await endPatrolApi({ patrol_id: patrolId })
      await queryClient.invalidateQueries({ queryKey: ['patrols'] })
      await queryClient.invalidateQueries({ queryKey: ['patrol-active'] })
      router.replace(`/patrol/${patrolId}` as Href)
    } catch {
      Alert.alert(
        'Não foi possível encerrar',
        'Verifique sua conexão e tente novamente.',
      )
      setEnding(false)
    }
  }

  const bg = nightMode ? '#0B1220' : theme.background
  const cardBg = nightMode ? '#141D2F' : theme.surface
  const borderCol = nightMode ? '#243047' : theme.border
  const textCol = nightMode ? '#F8FAFC' : theme.text
  const mutedCol = nightMode ? '#94A3B8' : theme.textSecondary

  if (isPending && !patrol) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator color={theme.primary} size="large" />
          <ThemedText themeColor="textSecondary">Carregando ronda…</ThemedText>
        </View>
      </Screen>
    )
  }

  if (!patrol) {
    return (
      <Screen>
        <View style={styles.center}>
          <ThemedText themeColor="textSecondary">
            Ronda não encontrada.
          </ThemedText>
          <Button label="Voltar" onPress={() => router.back()} />
        </View>
      </Screen>
    )
  }

  return (
    <Screen style={{ backgroundColor: bg }} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        {/* Telemetry Card */}
        <View
          style={[
            styles.telemetryCard,
            { backgroundColor: cardBg, borderColor: borderCol },
          ]}>
          <View style={styles.telemetryTop}>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: isPaused ? '#FEF3C7' : '#DBEAFE' },
              ]}>
              <Radio color={isPaused ? '#B45309' : '#1D4ED8'} size={13} />
              <ThemedText
                style={{
                  color: isPaused ? '#92400E' : '#1E40AF',
                  fontSize: 12,
                }}
                type="smallBold">
                {isPaused ? 'Pausada' : 'Em andamento'}
              </ThemedText>
            </View>

            <Pressable
              accessibilityLabel="Alternar modo noturno"
              onPress={() => setNightMode((n) => !n)}
              style={[
                styles.nightBtn,
                { borderColor: borderCol, backgroundColor: bg },
              ]}>
              {nightMode ? (
                <Sun color="#FBBF24" size={16} />
              ) : (
                <Moon color={mutedCol} size={16} />
              )}
              <ThemedText style={{ color: mutedCol, fontSize: 12 }}>
                {nightMode ? 'Claro' : 'Noturno'}
              </ThemedText>
            </Pressable>
          </View>

          <ThemedText style={{ color: mutedCol, fontSize: 12 }}>
            {patrol.condo?.name ?? 'Condomínio'}
            {patrol.route?.name ? ` · ${patrol.route.name}` : ''}
          </ThemedText>

          <ThemedText style={styles.timer}>
            {formatPatrolTimer(elapsedSeconds)}
          </ThemedText>

          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <ThemedText style={{ color: mutedCol, fontSize: 11 }}>
                Distância
              </ThemedText>
              <ThemedText style={{ color: textCol }} type="smallBold">
                {formatPatrolDistance(patrol.total_distance_meters)}
              </ThemedText>
            </View>
            <View style={styles.metricItem}>
              <ThemedText style={{ color: mutedCol, fontSize: 11 }}>
                Pontos
              </ThemedText>
              <ThemedText style={{ color: textCol }} type="smallBold">
                {highlightedPoints.length}
                {patrol.expected_checkpoints_count
                  ? `/${patrol.expected_checkpoints_count}`
                  : ''}
              </ThemedText>
            </View>
            <View style={styles.metricItem}>
              <ThemedText style={{ color: mutedCol, fontSize: 11 }}>
                Anormalidades
              </ThemedText>
              <ThemedText
                style={{ color: incidents.length > 0 ? '#D97706' : textCol }}
                type="smallBold">
                {incidents.length}
              </ThemedText>
            </View>
          </View>

          <View style={[styles.statusBar, { borderTopColor: borderCol }]}>
            <ThemedText style={{ color: mutedCol, fontSize: 11 }}>
              {gpsStatus}
            </ThemedText>
            <View style={styles.connRow}>
              {pendingCount > 0 ? (
                <Pressable
                  onPress={() => void flushOfflineQueue()}
                  style={styles.syncPill}>
                  <RefreshCw color="#92400E" size={12} />
                  <ThemedText style={{ color: '#92400E', fontSize: 11 }} type="smallBold">
                    {pendingCount} pendente(s)
                  </ThemedText>
                </Pressable>
              ) : null}
              {isOnline ? (
                <Wifi color="#10B981" size={14} />
              ) : (
                <CloudOff color="#F59E0B" size={14} />
              )}
            </View>
          </View>
        </View>

        {/* Route Checklist Progress (if route attached) */}
        {patrol.route && patrol.route.points.length > 0 ? (
          <View style={styles.section}>
            <ThemedText style={{ color: mutedCol, fontSize: 12 }} type="smallBold">
              CHECKLIST DA ROTA ({patrol.route.name})
            </ThemedText>
            {patrol.route.points.map((pt, idx) => {
              const visited = (patrol.checkpoints ?? []).some(
                (c) => c.route_point_id === pt.id,
              )
              return (
                <View
                  key={pt.id}
                  style={[
                    styles.routeRow,
                    {
                      backgroundColor: cardBg,
                      borderColor: visited ? '#10B981' : borderCol,
                    },
                  ]}>
                  {visited ? (
                    <CheckCircle2 color="#10B981" size={18} />
                  ) : (
                    <ThemedText
                      style={{ color: theme.primary, width: 18 }}
                      type="smallBold">
                      {idx + 1}.
                    </ThemedText>
                  )}
                  <ThemedText style={{ color: textCol, flex: 1 }} type="smallBold">
                    {pt.name}
                  </ThemedText>
                  <ThemedText style={{ color: mutedCol, fontSize: 11, fontFamily: Fonts.mono }}>
                    {pt.qr_token}
                  </ThemedText>
                </View>
              )
            })}
          </View>
        ) : null}

        {/* Recent Incidents */}
        {incidents.length > 0 ? (
          <View style={styles.section}>
            <ThemedText style={{ color: '#D97706', fontSize: 12 }} type="smallBold">
              ANORMALIDADES RELATADAS ({incidents.length})
            </ThemedText>
            {incidents.map((inc) => (
              <View
                key={inc.id}
                style={[
                  styles.incidentRow,
                  {
                    backgroundColor: nightMode ? '#291D0F' : '#FFFBEB',
                    borderColor: nightMode ? '#92400E' : '#FDE68A',
                  },
                ]}>
                <ThemedText style={{ color: textCol }} type="smallBold">
                  {inc.title}
                </ThemedText>
                {inc.audio_transcript || inc.description ? (
                  <ThemedText
                    numberOfLines={2}
                    style={{ color: mutedCol, fontSize: 12 }}>
                    {inc.description || inc.audio_transcript}
                  </ThemedText>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Recent Highlighted Points */}
        <View style={styles.section}>
          <ThemedText style={{ color: mutedCol, fontSize: 12 }} type="smallBold">
            PONTOS DESTACADOS ({highlightedPoints.length})
          </ThemedText>
          {highlightedPoints.length === 0 ? (
            <ThemedText style={{ color: mutedCol, fontSize: 13 }}>
              Seu trajeto GPS já está sendo gravado. Toque em Registrar Ponto ou
              Ler QR para marcar pontos de passagem.
            </ThemedText>
          ) : (
            [...highlightedPoints]
              .reverse()
              .slice(0, 6)
              .map((cp, idx) => (
                <View
                  key={cp.id}
                  style={[
                    styles.pointRow,
                    { backgroundColor: cardBg, borderColor: borderCol },
                  ]}>
                  <ThemedText style={{ color: theme.primary }} type="smallBold">
                    #{highlightedPoints.length - idx}
                  </ThemedText>
                  <ThemedText style={{ color: textCol, flex: 1 }} type="small">
                    {cp.label ||
                      cp.route_point_name ||
                      (cp.kind === 'QR_SCAN' ? 'QR Validado' : 'Ponto GPS')}
                  </ThemedText>
                  <ThemedText style={{ color: mutedCol, fontSize: 11 }}>
                    {new Date(cp.recorded_at).toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </ThemedText>
                </View>
              ))
          )}
        </View>
      </ScrollView>

      {/* Bottom Ergonomic Action Deck */}
      <View
        style={[
          styles.deck,
          { backgroundColor: cardBg, borderTopColor: borderCol },
        ]}>
        <View style={styles.labelRow}>
          <TextInput
            editable={!isPaused}
            onChangeText={setPointLabel}
            placeholder="Nome do ponto (opcional, ex.: Portão B)"
            placeholderTextColor={mutedCol}
            style={[
              styles.labelInput,
              { backgroundColor: bg, borderColor: borderCol, color: textCol },
            ]}
            value={pointLabel}
          />
          <Pressable
            disabled={isPaused}
            onPress={() => setQrOpen(true)}
            style={[
              styles.qrBtn,
              {
                backgroundColor: bg,
                borderColor: borderCol,
                opacity: isPaused ? 0.5 : 1,
              },
            ]}>
            <QrCode color={theme.primary} size={20} />
            <ThemedText style={{ color: textCol }} type="smallBold">
              QR
            </ThemedText>
          </Pressable>
        </View>

        <Button
          disabled={isPaused}
          icon={MapPin}
          label={recordingPoint ? 'Registrando ponto…' : 'Registrar ponto'}
          loading={recordingPoint}
          onPress={() => void handleRecordPoint()}
          style={styles.giantBtn}
        />

        <Pressable
          disabled={isPaused}
          onPress={() => setIncidentOpen(true)}
          style={[
            styles.incidentBtn,
            { opacity: isPaused ? 0.5 : 1 },
          ]}>
          <AlertTriangle color="#FFFFFF" size={20} />
          <ThemedText style={styles.incidentBtnText} type="smallBold">
            Relatar anormalidade (Áudio · Foto · Texto)
          </ThemedText>
        </Pressable>

        <View style={styles.bottomRow}>
          <Button
            icon={isPaused ? Play : Pause}
            label={isPaused ? 'Retomar' : 'Pausar'}
            loading={togglingPause}
            onPress={() => void handleTogglePause()}
            style={styles.halfBtn}
            variant="tonal"
          />
          <Button
            icon={Square}
            label="Encerrar"
            loading={ending}
            onPress={confirmEndPatrol}
            style={styles.halfBtn}
            variant="danger"
          />
        </View>
      </View>

      <QrScannerModal
        visible={qrOpen}
        onClose={() => setQrOpen(false)}
        onScanned={(token) => void handleQrScanned(token)}
      />

      <ReportIncidentModal
        visible={incidentOpen}
        patrolId={patrolId}
        aiEnabled={Boolean(aiAccess?.audio_transcription_enabled)}
        currentCoords={currentCoords}
        onClose={() => setIncidentOpen(false)}
        onSubmitted={(queuedOffline) => {
          void refreshQueue()
          if (queuedOffline) {
            Alert.alert(
              'Anormalidade salva offline',
              'Será enviada automaticamente assim que o sinal retornar.',
            )
          } else {
            void refetch()
            Alert.alert(
              'Anormalidade registrada',
              'O relato foi anexado à ronda e marcado no mapa.',
            )
          }
        }}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  scrollContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: 24,
  },
  telemetryCard: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 8,
  },
  telemetryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  nightBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  timer: {
    fontFamily: Fonts.mono,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    color: '#20AD96',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  metricItem: { gap: 2 },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    marginTop: 4,
  },
  connRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  section: { gap: 8 },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  incidentRow: {
    borderWidth: 1,
    borderRadius: Radius.control,
    padding: 12,
    gap: 4,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  deck: {
    borderTopWidth: 1,
    padding: Spacing.three,
    gap: 10,
  },
  labelRow: { flexDirection: 'row', gap: 8 },
  labelInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: 12,
    fontFamily: Fonts.sans,
    fontSize: 14,
  },
  qrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: Radius.control,
  },
  giantBtn: { minHeight: 54 },
  incidentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 50,
    borderRadius: Radius.pill,
    backgroundColor: '#D97706',
    paddingHorizontal: Spacing.three,
  },
  incidentBtnText: { color: '#FFFFFF' },
  bottomRow: { flexDirection: 'row', gap: 10 },
  halfBtn: { flex: 1, minHeight: 44 },
})
