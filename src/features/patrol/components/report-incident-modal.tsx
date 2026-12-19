import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio'
import * as Haptics from 'expo-haptics'
import { Image } from 'expo-image'
import * as Network from 'expo-network'
import {
  AlertTriangle,
  Camera,
  ImagePlus,
  Mic,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'
import { pickPhoto } from '@/lib/upload-photo'

import {
  createPatrolIncidentApi,
  type UploadedMobilePatrolAudio,
  uploadPatrolAudioFromUri,
  uploadPatrolPhotoFromUri,
} from '../api/patrol-api'
import {
  enqueueOfflineIncident,
  PATROL_CATEGORIES,
  PATROL_SEVERITIES,
} from '../offline-queue'

interface ReportIncidentModalProps {
  visible: boolean
  patrolId: string
  aiEnabled: boolean
  currentCoords: {
    latitude: number
    longitude: number
    accuracy?: number | null
  } | null
  onClose: () => void
  onSubmitted: (queuedOffline: boolean) => void
}

function formatSec(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function ReportIncidentModal({
  visible,
  patrolId,
  aiEnabled,
  currentCoords,
  onClose,
  onSubmitted,
}: ReportIncidentModalProps) {
  const theme = useTheme()
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [locationLabel, setLocationLabel] = useState('')
  const [category, setCategory] = useState<string>('SECURITY')
  const [severity, setSeverity] = useState<string>('MEDIUM')
  const [autoOccurrence, setAutoOccurrence] = useState(false)

  // Local photo URIs
  const [photoUris, setPhotoUris] = useState<string[]>([])

  // Audio recording
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSec, setRecordingSec] = useState(0)
  const recSecRef = useRef(0)
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [recordedAudioUri, setRecordedAudioUri] = useState<string | null>(null)
  const [recordedDuration, setRecordedDuration] = useState<number>(0)
  const [uploadedAudio, setUploadedAudio] =
    useState<UploadedMobilePatrolAudio | null>(null)
  const [processingAudio, setProcessingAudio] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (recTimerRef.current) clearInterval(recTimerRef.current)
    }
  }, [])

  function resetAll() {
    setTitle('')
    setDescription('')
    setLocationLabel('')
    setCategory('SECURITY')
    setSeverity('MEDIUM')
    setAutoOccurrence(false)
    setPhotoUris([])
    setRecordedAudioUri(null)
    setRecordedDuration(0)
    setUploadedAudio(null)
    setRecordingSec(0)
    recSecRef.current = 0
  }

  async function startRecording() {
    try {
      const perm = await requestRecordingPermissionsAsync()
      if (!perm.granted) {
        Alert.alert(
          'Microfone necessário',
          'Permita o acesso ao microfone para gravar o relato da anormalidade.',
        )
        return
      }
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      })
      await recorder.prepareToRecordAsync()
      recorder.record()
      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      }
      recSecRef.current = 0
      setRecordingSec(0)
      setIsRecording(true)
      recTimerRef.current = setInterval(() => {
        recSecRef.current += 1
        setRecordingSec(recSecRef.current)
        if (recSecRef.current >= 120) {
          void stopRecording()
        }
      }, 1000)
    } catch {
      Alert.alert('Erro', 'Não foi possível iniciar a gravação de áudio.')
    }
  }

  async function stopRecording() {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current)
      recTimerRef.current = null
    }
    const elapsed = Math.max(1, recSecRef.current)
    setIsRecording(false)

    try {
      await recorder.stop()
      const uri = recorder.uri ?? recorder.getStatus()?.url ?? null
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      }).catch(() => undefined)

      if (!uri) {
        Alert.alert('Áudio indisponível', 'Tente gravar novamente.')
        return
      }

      setRecordedAudioUri(uri)
      setRecordedDuration(elapsed)

      // If online, immediately upload + transcribe (when SUB AI is enabled)
      const net = await Network.getNetworkStateAsync()
      if (net.isConnected !== false) {
        setProcessingAudio(true)
        try {
          const uploaded = await uploadPatrolAudioFromUri(
            patrolId,
            uri,
            elapsed,
          )
          setUploadedAudio(uploaded)
          if (uploaded.suggestedTitle && !title.trim()) {
            setTitle(uploaded.suggestedTitle)
          }
          if (
            uploaded.suggestedCategory &&
            PATROL_CATEGORIES.some((c) => c.key === uploaded.suggestedCategory)
          ) {
            setCategory(uploaded.suggestedCategory)
          }
          if (
            uploaded.suggestedSeverity &&
            PATROL_SEVERITIES.some((s) => s.key === uploaded.suggestedSeverity)
          ) {
            setSeverity(uploaded.suggestedSeverity)
            if (uploaded.suggestedSeverity === 'CRITICAL') {
              setAutoOccurrence(true)
            }
          }
        } catch {
          // Keep local URI so submit can retry or queue offline
          setUploadedAudio(null)
        } finally {
          setProcessingAudio(false)
        }
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível finalizar a gravação.')
    }
  }

  async function handleAddPhoto(source: 'camera' | 'library') {
    if (photoUris.length >= 4) {
      Alert.alert('Limite atingido', 'Você pode anexar até 4 fotos por relato.')
      return
    }
    try {
      const picked = await pickPhoto(source)
      if (picked?.uri) {
        setPhotoUris((prev) => [...prev, picked.uri])
      }
    } catch (err) {
      Alert.alert(
        'Foto',
        err instanceof Error ? err.message : 'Não foi possível capturar a foto.',
      )
    }
  }

  async function handleSubmit() {
    if (
      !title.trim() &&
      !description.trim() &&
      !recordedAudioUri &&
      photoUris.length === 0
    ) {
      Alert.alert(
        'Relato vazio',
        'Grave um áudio, tire uma foto ou escreva uma descrição da anormalidade.',
      )
      return
    }

    setSubmitting(true)
    const clientEventId = `mob-inc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const recordedAt = new Date().toISOString()

    try {
      const net = await Network.getNetworkStateAsync()
      if (net.isConnected === false) {
        await enqueueOfflineIncident(patrolId, {
          client_event_id: clientEventId,
          title: title.trim() || null,
          description: description.trim() || null,
          category,
          severity,
          latitude: currentCoords?.latitude ?? null,
          longitude: currentCoords?.longitude ?? null,
          accuracy_meters: currentCoords?.accuracy ?? null,
          location_label: locationLabel.trim() || null,
          localPhotoUris: photoUris,
          localAudioUri: recordedAudioUri,
          audioDurationSeconds: recordedDuration || null,
          auto_create_occurrence: autoOccurrence,
          recorded_at: recordedAt,
        })
        resetAll()
        onSubmitted(true)
        onClose()
        return
      }

      // Upload photos
      const uploadedPhotos = []
      for (const uri of photoUris) {
        const up = await uploadPatrolPhotoFromUri(patrolId, uri)
        uploadedPhotos.push({
          canonical_ref: up.canonicalRef,
          file_name: up.fileName,
          mime_type: up.mimeType,
          size_bytes: up.sizeBytes,
        })
      }

      // Upload audio if not yet uploaded
      let finalAudio = uploadedAudio
      if (recordedAudioUri && !finalAudio) {
        finalAudio = await uploadPatrolAudioFromUri(
          patrolId,
          recordedAudioUri,
          recordedDuration,
        )
      }

      await createPatrolIncidentApi({
        patrol_id: patrolId,
        client_event_id: clientEventId,
        title: title.trim() || null,
        description: description.trim() || null,
        category,
        severity,
        latitude: currentCoords?.latitude ?? null,
        longitude: currentCoords?.longitude ?? null,
        accuracy_meters: currentCoords?.accuracy ?? null,
        location_label: locationLabel.trim() || null,
        photos: uploadedPhotos,
        audio_canonical_ref: finalAudio?.canonicalRef ?? null,
        audio_duration_seconds: finalAudio?.durationSeconds ?? null,
        audio_mime_type: finalAudio?.mimeType ?? null,
        audio_transcript: finalAudio?.transcript ?? null,
        transcription_status: finalAudio?.transcriptionStatus ?? 'NONE',
        auto_create_occurrence: autoOccurrence,
        recorded_at: recordedAt,
      })

      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
      }
      resetAll()
      onSubmitted(false)
      onClose()
    } catch {
      // Fallback to offline queue so field evidence is NEVER lost
      await enqueueOfflineIncident(patrolId, {
        client_event_id: clientEventId,
        title: title.trim() || null,
        description: description.trim() || null,
        category,
        severity,
        latitude: currentCoords?.latitude ?? null,
        longitude: currentCoords?.longitude ?? null,
        accuracy_meters: currentCoords?.accuracy ?? null,
        location_label: locationLabel.trim() || null,
        localPhotoUris: photoUris,
        localAudioUri: recordedAudioUri,
        audioDurationSeconds: recordedDuration || null,
        auto_create_occurrence: autoOccurrence,
        recorded_at: recordedAt,
      })
      resetAll()
      onSubmitted(true)
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <View style={styles.headerRow}>
            <AlertTriangle color="#D97706" size={20} />
            <ThemedText type="subtitle">Relatar anormalidade</ThemedText>
          </View>
          <Pressable
            accessibilityLabel="Fechar"
            onPress={onClose}
            style={styles.closeBtn}>
            <X color={theme.text} size={22} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled">
          {/* Audio-first recording block */}
          <View
            style={[
              styles.audioBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={styles.audioHeader}>
              <View style={styles.headerRow}>
                <Mic color={theme.primary} size={18} />
                <ThemedText type="smallBold">Relato por voz</ThemedText>
              </View>
              {aiEnabled ? (
                <View
                  style={[
                    styles.aiPill,
                    { backgroundColor: theme.primaryMuted },
                  ]}>
                  <Sparkles color={theme.primaryText} size={12} />
                  <ThemedText
                    style={{ color: theme.primaryText, fontSize: 11 }}
                    type="smallBold">
                    Transcrição IA
                  </ThemedText>
                </View>
              ) : null}
            </View>

            {isRecording ? (
              <Pressable
                onPress={() => void stopRecording()}
                style={styles.recordingBtn}>
                <Square color="#FFFFFF" fill="#FFFFFF" size={18} />
                <ThemedText style={styles.recordingBtnText} type="smallBold">
                  Parar gravação · {formatSec(recordingSec)}
                </ThemedText>
              </Pressable>
            ) : processingAudio ? (
              <View style={styles.processingRow}>
                <ActivityIndicator color={theme.primary} />
                <ThemedText themeColor="textSecondary" type="small">
                  {aiEnabled
                    ? 'Enviando e transcrevendo áudio…'
                    : 'Enviando áudio…'}
                </ThemedText>
              </View>
            ) : recordedAudioUri ? (
              <View style={styles.recordedCard}>
                <View style={styles.recordedTop}>
                  <ThemedText type="smallBold">
                    Áudio gravado ({formatSec(recordedDuration)})
                  </ThemedText>
                  <Pressable
                    accessibilityLabel="Remover áudio"
                    onPress={() => {
                      setRecordedAudioUri(null)
                      setUploadedAudio(null)
                      setRecordedDuration(0)
                    }}>
                    <Trash2 color={theme.danger} size={18} />
                  </Pressable>
                </View>
                {uploadedAudio?.transcript ? (
                  <ThemedText
                    style={[
                      styles.transcriptBox,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderLeftColor: theme.primary,
                      },
                    ]}
                    type="small">
                    “{uploadedAudio.transcript}”
                  </ThemedText>
                ) : null}
              </View>
            ) : (
              <Pressable
                onPress={() => void startRecording()}
                style={[
                  styles.micStartBtn,
                  { backgroundColor: theme.primaryMuted },
                ]}>
                <Mic color={theme.primaryText} size={22} />
                <ThemedText
                  style={{ color: theme.primaryText }}
                  type="smallBold">
                  Toque para gravar áudio da anormalidade
                </ThemedText>
              </Pressable>
            )}
          </View>

          {/* Photos */}
          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Fotos ({photoUris.length}/4)
            </ThemedText>
            <View style={styles.photoBtnRow}>
              <Pressable
                onPress={() => void handleAddPhoto('camera')}
                style={[
                  styles.photoActionBtn,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <Camera color={theme.primary} size={18} />
                <ThemedText type="smallBold">Câmera</ThemedText>
              </Pressable>
              <Pressable
                onPress={() => void handleAddPhoto('library')}
                style={[
                  styles.photoActionBtn,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <ImagePlus color={theme.primary} size={18} />
                <ThemedText type="smallBold">Galeria</ThemedText>
              </Pressable>
            </View>
            {photoUris.length > 0 ? (
              <View style={styles.photoGrid}>
                {photoUris.map((uri, idx) => (
                  <View key={uri + idx} style={styles.photoThumbWrap}>
                    <Image
                      source={{ uri }}
                      style={styles.photoThumb}
                      contentFit="cover"
                    />
                    <Pressable
                      onPress={() =>
                        setPhotoUris((prev) => prev.filter((_, i) => i !== idx))
                      }
                      style={styles.photoRemove}>
                      <X color="#FFFFFF" size={14} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          {/* Severity chips */}
          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Gravidade
            </ThemedText>
            <View style={styles.chipsRow}>
              {PATROL_SEVERITIES.map((sev) => {
                const active = severity === sev.key
                return (
                  <Pressable
                    key={sev.key}
                    onPress={() => {
                      setSeverity(sev.key)
                      if (sev.key === 'CRITICAL') setAutoOccurrence(true)
                    }}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? sev.color : theme.border,
                        backgroundColor: active ? sev.color : theme.surface,
                      },
                    ]}>
                    <ThemedText
                      style={{
                        color: active ? '#FFFFFF' : theme.text,
                        fontSize: 12,
                      }}
                      type="smallBold">
                      {sev.label}
                    </ThemedText>
                  </Pressable>
                )
              })}
            </View>
          </View>

          {/* Category chips */}
          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Categoria
            </ThemedText>
            <View style={styles.chipsRow}>
              {PATROL_CATEGORIES.map((cat) => {
                const active = category === cat.key
                return (
                  <Pressable
                    key={cat.key}
                    onPress={() => setCategory(cat.key)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? theme.primary : theme.border,
                        backgroundColor: active ? theme.primary : theme.surface,
                      },
                    ]}>
                    <ThemedText
                      style={{
                        color: active ? '#FFFFFF' : theme.text,
                        fontSize: 12,
                      }}
                      type="smallBold">
                      {cat.label}
                    </ThemedText>
                  </Pressable>
                )
              })}
            </View>
          </View>

          {/* Text fields */}
          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Título / Resumo
            </ThemedText>
            <TextInput
              onChangeText={setTitle}
              placeholder="Ex.: Portão da garagem sem travar"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              value={title}
            />
          </View>

          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Local (opcional)
            </ThemedText>
            <TextInput
              onChangeText={setLocationLabel}
              placeholder="Ex.: Subsolo G2, Torre B"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              value={locationLabel}
            />
          </View>

          <View style={styles.section}>
            <ThemedText themeColor="textSecondary" type="smallBold">
              Descrição {recordedAudioUri ? '(opcional)' : ''}
            </ThemedText>
            <TextInput
              multiline
              numberOfLines={3}
              onChangeText={setDescription}
              placeholder="Detalhes do que foi observado..."
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.textarea,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              textAlignVertical="top"
              value={description}
            />
          </View>

          {/* Auto-open Occurrence switch */}
          <View
            style={[
              styles.switchRow,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={{ flex: 1 }}>
              <ThemedText type="smallBold">
                Abrir Ocorrência automaticamente
              </ThemedText>
              <ThemedText themeColor="textSecondary" type="small">
                Encaminha direto para a fila de Ocorrências com fotos e
                transcrição.
              </ThemedText>
            </View>
            <Switch
              onValueChange={setAutoOccurrence}
              thumbColor="#FFFFFF"
              trackColor={{ false: theme.border, true: theme.primary }}
              value={autoOccurrence}
            />
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { borderTopColor: theme.border, backgroundColor: theme.surface },
          ]}>
          <Button
            disabled={isRecording || processingAudio}
            label="Registrar anormalidade"
            loading={submitting}
            onPress={() => void handleSubmit()}
            style={{ backgroundColor: '#D97706' }}
          />
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  closeBtn: { padding: 6 },
  body: { padding: Spacing.three, gap: Spacing.three, paddingBottom: 32 },
  audioBox: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  audioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  micStartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 54,
    borderRadius: Radius.control,
    paddingHorizontal: Spacing.three,
  },
  recordingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 54,
    borderRadius: Radius.control,
    backgroundColor: '#DC2626',
  },
  recordingBtnText: { color: '#FFFFFF' },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 48,
  },
  recordedCard: { gap: 8 },
  recordedTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  transcriptBox: {
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    lineHeight: 18,
  },
  section: { gap: 6 },
  photoBtnRow: { flexDirection: 'row', gap: Spacing.two },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: Radius.control,
    borderWidth: 1,
  },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  photoThumbWrap: {
    width: 72,
    height: 72,
    borderRadius: 10,
    overflow: 'hidden',
  },
  photoThumb: { width: '100%', height: '100%' },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(15,23,42,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
    fontSize: 15,
  },
  textarea: {
    minHeight: 86,
    borderWidth: 1,
    borderRadius: Radius.control,
    padding: 12,
    fontFamily: Fonts.sans,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.three,
  },
  footer: {
    padding: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
})
