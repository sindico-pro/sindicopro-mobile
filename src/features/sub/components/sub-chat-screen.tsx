import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio'
import { File } from 'expo-file-system'
import { Image } from 'expo-image'
import {
  ArrowLeftRight,
  BookOpen,
  Camera,
  Check,
  Clock,
  History,
  ImagePlus,
  Mic,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { ThemedText } from '@/components/themed-text'
import { Screen } from '@/components/ui/screen'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import {
  archiveSubConversation,
  cancelSubAction,
  confirmSubAction,
  createSubConversation,
  getSubAccess,
  getSubConversation,
  listSubConversations,
  sendSubMessage,
  type SubAccessStatus,
  type SubConversationSummary,
  type SubMessage,
  type SubMessageAttachment,
  uploadSubPhotoFromUri,
} from '@/features/sub/api/sub-client'
import { RealizationDraftCard } from '@/features/sub/components/realization-draft-card'
import { useKeyboardInset } from '@/features/sub/use-keyboard-inset'
import { useTheme } from '@/hooks/use-theme'
import { authImageHeaders } from '@/lib/rest-client'
import { pickPhoto } from '@/lib/upload-photo'

const SUB_MASCOT = require('../../../../assets/images/sub.png')

const QUICK_PROMPTS = [
  'Quero lançar uma realização',
  'Qual o horário permitido para obras no regimento?',
  'Como criar uma tarefa recorrente no app?',
]

function formatSeconds(total: number) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function cleanMarkdownText(raw: string): string {
  return raw
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/^#{1,3}\s+/gm, '')
}

function createOptimisticUserMessage(
  conversationId: string,
  content: string,
  attachments: SubMessageAttachment[],
): SubMessage {
  return {
    id: `temp_${Date.now()}`,
    conversationId,
    role: 'USER',
    content,
    attachments,
    createdAt: new Date().toISOString(),
  }
}

export function SubChatScreen() {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { keyboardInset, onContainerLayout } = useKeyboardInset()
  const selectedCondoCtx = useSelectedCondo()
  const selectedCondoId = selectedCondoCtx.selected?.id ?? null
  const imageHeaders = authImageHeaders()

  const [access, setAccess] = useState<SubAccessStatus | null>(null)
  const [conversations, setConversations] = useState<SubConversationSummary[]>(
    [],
  )
  const [activeConvId, setActiveConvId] = useState<string | null>(null)
  const [condoId, setCondoId] = useState<string | null>(selectedCondoId)
  const [messages, setMessages] = useState<SubMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const [text, setText] = useState('')
  const [pendingPhotos, setPendingPhotos] = useState<SubMessageAttachment[]>([])
  const [stagedPhoto, setStagedPhoto] = useState<{
    uri: string
    source: 'camera' | 'library'
    role: 'after' | 'before'
  } | null>(null)

  // Audio recording
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSec, setRecordingSec] = useState(0)
  const recordingSecRef = useRef(0)
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [recordedAudio, setRecordedAudio] = useState<{
    uri: string
    durationSeconds: number
  } | null>(null)

  const listRef = useRef<FlatList<SubMessage>>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const [acc, convs] = await Promise.all([
          getSubAccess(),
          listSubConversations(),
        ])
        if (cancelled) return
        setAccess(acc)
        setConversations(convs)

        if (convs.length > 0) {
          const latest = convs[0]
          const detail = await getSubConversation(latest.id)
          if (cancelled) return
          setActiveConvId(detail.conversation.id)
          setCondoId(
            detail.conversation.condoId ??
              selectedCondoId ??
              (acc.condos.length === 1 ? acc.condos[0].id : null),
          )
          setMessages(detail.messages)
        } else {
          setCondoId(
            selectedCondoId ??
              (acc.condos.length === 1 ? acc.condos[0].id : null),
          )
          setMessages([])
        }
      } catch (err) {
        if (cancelled) return
        Alert.alert(
          'SUB indisponível',
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar o assistente SUB.',
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [selectedCondoId])

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (keyboardInset <= 0) return
    const frame = requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [keyboardInset])

  const openConversation = async (id: string) => {
    setLoading(true)
    setShowHistory(false)
    try {
      const detail = await getSubConversation(id)
      setActiveConvId(detail.conversation.id)
      setCondoId(detail.conversation.condoId ?? condoId)
      setMessages(detail.messages)
    } catch (err) {
      Alert.alert(
        'Erro',
        err instanceof Error ? err.message : 'Erro ao abrir conversa.',
      )
    } finally {
      setLoading(false)
    }
  }

  const startNewConversation = async () => {
    try {
      const created = await createSubConversation(condoId)
      setConversations((prev) => [created, ...prev])
      setActiveConvId(created.id)
      setMessages([])
      setPendingPhotos([])
      setRecordedAudio(null)
      setShowHistory(false)
    } catch (err) {
      Alert.alert(
        'Erro',
        err instanceof Error ? err.message : 'Erro ao criar conversa.',
      )
    }
  }

  const handleDeleteConversation = async (id: string) => {
    try {
      await archiveSubConversation(id)
      const rest = conversations.filter((c) => c.id !== id)
      setConversations(rest)
      if (activeConvId === id) {
        if (rest.length > 0) {
          void openConversation(rest[0].id)
        } else {
          setActiveConvId(null)
          setMessages([])
        }
      }
    } catch (err) {
      Alert.alert(
        'Erro',
        err instanceof Error ? err.message : 'Erro ao excluir conversa.',
      )
    }
  }

  const handleAttachPhoto = async (
    source: 'camera' | 'library',
    defaultRole: 'after' | 'before' = 'after',
  ) => {
    if (pendingPhotos.length >= 5) {
      Alert.alert('Limite atingido', 'Envie até 5 fotos por mensagem.')
      return
    }
    try {
      const picked = await pickPhoto(source)
      if (!picked) return
      setStagedPhoto({
        uri: picked.uri,
        source,
        role: defaultRole,
      })
    } catch (err) {
      Alert.alert(
        'Erro na foto',
        err instanceof Error
          ? err.message
          : 'Não foi possível selecionar a foto.',
      )
    }
  }

  const handleConfirmStagedPhoto = async (options?: {
    thenPickBefore?: boolean
  }) => {
    if (!stagedPhoto || uploadingPhoto) return
    const current = stagedPhoto
    setUploadingPhoto(true)
    try {
      const uploaded = await uploadSubPhotoFromUri({
        uri: current.uri,
        condoId,
        photoRole: current.role,
      })
      setPendingPhotos((prev) => [...prev, uploaded])
      setStagedPhoto(null)
      if (options?.thenPickBefore) {
        setTimeout(() => {
          void handleAttachPhoto(current.source, 'before')
        }, 260)
      }
    } catch (err) {
      Alert.alert(
        'Erro ao enviar foto',
        err instanceof Error ? err.message : 'Não foi possível anexar a foto.',
      )
    } finally {
      setUploadingPhoto(false)
    }
  }

  const promptAddBeforePhoto = () => {
    Alert.alert(
      'Adicionar foto do Antes',
      'De onde você quer pegar a foto de como estava antes?',
      [
        {
          text: 'Câmera',
          onPress: () => void handleAttachPhoto('camera', 'before'),
        },
        {
          text: 'Galeria de Fotos',
          onPress: () => void handleAttachPhoto('library', 'before'),
        },
        { text: 'Cancelar', style: 'cancel' },
      ],
    )
  }

  const togglePhotoRole = (photoId: string) => {
    setPendingPhotos((prev) =>
      prev.map((p) =>
        p.id === photoId
          ? { ...p, photoRole: p.photoRole === 'before' ? 'after' : 'before' }
          : p,
      ),
    )
  }

  const removePendingPhoto = (photoId: string) => {
    setPendingPhotos((prev) => prev.filter((p) => p.id !== photoId))
  }

  const startRecording = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync()
      if (!perm.granted) {
        Alert.alert(
          'Permissão necessária',
          'Permita o acesso ao microfone para enviar áudios ao SUB.',
        )
        return
      }
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      })
      await recorder.prepareToRecordAsync()
      recorder.record()
      recordingSecRef.current = 0
      setRecordingSec(0)
      setIsRecording(true)
      recordTimerRef.current = setInterval(() => {
        const nextSec = recordingSecRef.current + 1
        recordingSecRef.current = nextSec
        setRecordingSec(nextSec)
        if (nextSec >= 120) {
          void finishRecording({ sendImmediately: false })
        }
      }, 1000)
    } catch {
      Alert.alert('Erro', 'Não foi possível iniciar a gravação de áudio.')
    }
  }

  const cancelRecording = async () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current)
      recordTimerRef.current = null
    }
    setIsRecording(false)
    recordingSecRef.current = 0
    setRecordingSec(0)
    try {
      await recorder.stop()
    } catch {
      // Ignore stop error if already stopped
    } finally {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      }).catch(() => undefined)
    }
  }

  const finishRecording = async (options?: { sendImmediately?: boolean }) => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current)
      recordTimerRef.current = null
    }
    const elapsedSeconds = Math.max(1, recordingSecRef.current)
    setIsRecording(false)
    try {
      await recorder.stop()
      const uri = recorder.uri ?? recorder.getStatus()?.url ?? null
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      }).catch(() => undefined)

      if (!uri) {
        Alert.alert(
          'Áudio indisponível',
          'Não foi possível capturar o áudio. Tente gravar novamente.',
        )
        return
      }

      if (Platform.OS !== 'web') {
        const file = new File(uri)
        if (!file.exists || file.size <= 0) {
          Alert.alert(
            'Áudio vazio',
            'O áudio não foi gravado corretamente. Verifique o microfone e tente novamente.',
          )
          return
        }
      }

      const captured = {
        uri,
        durationSeconds: elapsedSeconds,
      }

      if (options?.sendImmediately) {
        await handleSend(undefined, captured)
      } else {
        setRecordedAudio(captured)
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível finalizar a gravação de áudio.')
    }
  }

  const handleSend = async (
    overrideText?: string,
    overrideAudio?: { uri: string; durationSeconds: number } | null,
  ) => {
    const trimmed = (overrideText ?? text).trim()
    const audioToSend = overrideAudio ?? recordedAudio
    if (
      (!trimmed && pendingPhotos.length === 0 && !audioToSend) ||
      sending ||
      uploadingPhoto
    ) {
      return
    }

    setSending(true)
    const previousText = text
    const photosToSend = [...pendingPhotos]
    setText('')
    setPendingPhotos([])
    setRecordedAudio(null)

    let optimisticId: string | null = null

    try {
      let convId = activeConvId
      if (!convId) {
        const created = await createSubConversation(condoId)
        convId = created.id
        setActiveConvId(created.id)
        setConversations((prev) => [created, ...prev])
      }

      const optimistic = createOptimisticUserMessage(
        convId,
        trimmed ||
          (audioToSend
            ? `Áudio (${formatSeconds(audioToSend.durationSeconds)})`
            : 'Foto(s) enviada(s)'),
        photosToSend,
      )
      optimisticId = optimistic.id
      setMessages((prev) => [...prev, optimistic])

      const res = await sendSubMessage(convId, {
        text: trimmed || undefined,
        condoId,
        attachments: photosToSend,
        audio: audioToSend
          ? {
              uri: audioToSend.uri,
              mimeType: 'audio/mp4',
              durationSeconds: audioToSend.durationSeconds,
            }
          : null,
      })

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimistic.id),
        res.userMessage,
        res.assistantMessage,
      ])

      if (res.conversation) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === res.conversation.id
              ? {
                  ...c,
                  title: res.conversation.title,
                  condoId: res.conversation.condoId,
                  lastMessageAt: new Date().toISOString(),
                }
              : c,
          ),
        )
        if (res.conversation.condoId) {
          setCondoId(res.conversation.condoId)
        }
      }

      getSubAccess()
        .then(setAccess)
        .catch(() => undefined)
    } catch (err) {
      // Remove failed optimistic bubble and restore user's draft so nothing is lost
      if (optimisticId) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId))
      }
      if (!overrideText && previousText) setText(previousText)
      if (photosToSend.length > 0) setPendingPhotos(photosToSend)
      if (audioToSend) setRecordedAudio(audioToSend)
      Alert.alert(
        'Não foi possível enviar',
        err instanceof Error ? err.message : 'Tente novamente em instantes.',
      )
    } finally {
      setSending(false)
    }
  }

  const handleConfirm = async (messageId: string) => {
    if (!activeConvId) return
    try {
      await confirmSubAction(activeConvId, messageId)
      const detail = await getSubConversation(activeConvId)
      setMessages(detail.messages)
    } catch (err) {
      Alert.alert(
        'Erro ao publicar',
        err instanceof Error ? err.message : 'Tente novamente.',
      )
    }
  }

  const handleCancel = async (messageId: string) => {
    if (!activeConvId) return
    try {
      await cancelSubAction(activeConvId, messageId)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, actionStatus: 'CANCELLED' } : m,
        ),
      )
    } catch (err) {
      Alert.alert(
        'Erro',
        err instanceof Error ? err.message : 'Não foi possível descartar.',
      )
    }
  }

  return (
    <Screen edges={['left', 'right']}>
      <View
        onLayout={onContainerLayout}
        style={[styles.flex, { paddingBottom: keyboardInset }]}>
        {/* Top Toolbar */}
        <View
          style={[
            styles.toolbar,
            {
              borderBottomColor: theme.border,
              backgroundColor: theme.surface,
            },
          ]}>
          <View style={styles.toolbarLeft}>
            <Image
              source={SUB_MASCOT}
              style={styles.miniAvatar}
              contentFit="cover"
            />
            <View style={styles.toolbarTextWrap}>
              <ThemedText style={styles.toolbarTitle} numberOfLines={1}>
                {access?.condos.find((c) => c.id === condoId)?.name ??
                  'Todos os condomínios'}
              </ThemedText>
              {access ? (
                <ThemedText
                  style={[styles.toolbarSub, { color: theme.textSecondary }]}>
                  Cota: {access.quota.monthlyMessagesUsed}/
                  {access.quota.monthlyMessagesLimit} msgs
                </ThemedText>
              ) : null}
            </View>
          </View>

          <View style={styles.toolbarActions}>
            <Pressable
              accessibilityLabel="Histórico de conversas"
              onPress={() => setShowHistory(true)}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.backgroundElement },
              ]}>
              <History color={theme.text} size={20} />
            </Pressable>
            <Pressable
              accessibilityLabel="Nova conversa"
              onPress={() => void startNewConversation()}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.primaryMuted },
              ]}>
              <Plus color={theme.primaryText} size={21} />
            </Pressable>
          </View>
        </View>

        {/* Condo Quick Selector */}
        {access && access.condos.length > 1 ? (
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            style={[
              styles.condoBar,
              {
                borderBottomColor: theme.border,
                backgroundColor: theme.background,
              },
            ]}
            contentContainerStyle={styles.condoBarContent}>
            {access.condos.map((c) => {
              const selected = c.id === condoId
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setCondoId(selected ? null : c.id)}
                  style={[
                    styles.condoChip,
                    {
                      backgroundColor: selected
                        ? theme.primary
                        : theme.surface,
                      borderColor: selected ? theme.primary : theme.border,
                    },
                  ]}>
                  <ThemedText
                    style={[
                      styles.condoChipText,
                      { color: selected ? '#FFFFFF' : theme.text },
                    ]}>
                    {c.name}
                  </ThemedText>
                </Pressable>
              )
            })}
          </ScrollView>
        ) : null}

        {/* Messages */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={theme.primary} size="large" />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.messagesContent}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: true })
            }
            ListEmptyComponent={
              <View style={styles.welcomeWrap}>
                <Image
                  source={SUB_MASCOT}
                  style={styles.welcomeAvatar}
                  contentFit="cover"
                />
                <ThemedText style={styles.welcomeTitle}>
                  Oi! Eu sou o Sub!
                </ThemedText>
                <ThemedText
                  style={[
                    styles.welcomeDesc,
                    { color: theme.textSecondary },
                  ]}>
                  Consulte o Regimento Interno e a Convenção Coletiva do seu
                  condomínio ou mande um áudio e fotos para eu montar sua
                  Realização!
                </ThemedText>
                <View style={styles.quickList}>
                  {QUICK_PROMPTS.map((q) => (
                    <Pressable
                      key={q}
                      onPress={() => void handleSend(q)}
                      style={[
                        styles.quickChip,
                        {
                          borderColor: theme.primary,
                          backgroundColor: theme.primaryMuted,
                        },
                      ]}>
                      <ThemedText
                        style={[
                          styles.quickChipText,
                          { color: theme.primaryText },
                        ]}>
                        {q}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>
            }
            renderItem={({ item }) => {
              const isUser = item.role === 'USER'
              const imgs = (item.attachments ?? []).filter(
                (a) => a.kind === 'image' && a.url,
              )
              const hasAudio = (item.attachments ?? []).some(
                (a) => a.kind === 'audio',
              )

              return (
                <View
                  style={[
                    styles.msgRow,
                    isUser ? styles.msgRowUser : styles.msgRowSub,
                  ]}>
                  {!isUser ? (
                    <Image
                      source={SUB_MASCOT}
                      style={styles.msgAvatar}
                      contentFit="cover"
                    />
                  ) : null}

                  <View style={styles.msgCol}>
                    <View
                      style={[
                        styles.bubble,
                        isUser
                          ? { backgroundColor: theme.primary }
                          : {
                              backgroundColor: theme.surface,
                              borderColor: theme.border,
                              borderWidth: 1,
                            },
                      ]}>
                      {imgs.length > 0 ? (
                        <View style={styles.bubblePhotos}>
                          {imgs.map((img) => (
                            <Image
                              key={img.id}
                              source={{ uri: img.url, headers: imageHeaders }}
                              style={styles.bubbleThumb}
                              contentFit="cover"
                            />
                          ))}
                        </View>
                      ) : null}

                      {hasAudio ? (
                        <View style={styles.audioPill}>
                          <Volume2
                            color={isUser ? '#FFFFFF' : theme.primaryText}
                            size={12}
                          />
                          <ThemedText
                            style={{
                              color: isUser ? '#FFFFFF' : theme.primaryText,
                              fontSize: 11,
                              lineHeight: 15,
                            }}>
                            Áudio transcrito
                          </ThemedText>
                        </View>
                      ) : null}

                      <ThemedText
                        style={[
                          styles.bubbleText,
                          { color: isUser ? '#FFFFFF' : theme.text },
                        ]}>
                        {cleanMarkdownText(item.content)}
                      </ThemedText>

                      {!isUser && item.citations && item.citations.length > 0 ? (
                        <View
                          style={[
                            styles.citationList,
                            { borderTopColor: theme.border },
                          ]}>
                          {item.citations.map((cit, idx) => (
                            <View
                              key={`${cit.documentTitle}-${idx}`}
                              style={[
                                styles.citationChip,
                                { backgroundColor: theme.backgroundElement },
                              ]}>
                              <BookOpen color={theme.primary} size={13} />
                              <ThemedText style={styles.citationText}>
                                {cit.documentTitle}
                                {cit.pageNumber ? ` · p.${cit.pageNumber}` : ''}
                              </ThemedText>
                            </View>
                          ))}
                        </View>
                      ) : null}
                    </View>

                    {!isUser &&
                    item.actionCard?.type === 'CREATE_REALIZATION' ? (
                      <RealizationDraftCard
                        actionCard={item.actionCard}
                        actionStatus={item.actionStatus}
                        onConfirm={() => handleConfirm(item.id)}
                        onCancel={() => handleCancel(item.id)}
                      />
                    ) : null}
                  </View>
                </View>
              )
            }}
            ListFooterComponent={
              sending ? (
                <View style={[styles.msgRow, styles.msgRowSub]}>
                  <Image
                    source={SUB_MASCOT}
                    style={styles.msgAvatar}
                    contentFit="cover"
                  />
                  <View
                    style={[
                      styles.bubble,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        borderWidth: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                      },
                    ]}>
                    <ActivityIndicator color={theme.primary} size="small" />
                    <ThemedText
                      style={{
                        color: theme.textSecondary,
                        fontSize: 13,
                        lineHeight: 18,
                      }}>
                      Sub está analisando...
                    </ThemedText>
                  </View>
                </View>
              ) : undefined
            }
          />
        )}

        {/* Composer */}
        <View
          style={[
            styles.composerWrap,
            {
              borderTopColor: theme.border,
              backgroundColor: theme.surface,
              paddingBottom:
                keyboardInset > 0
                  ? Spacing.three
                  : Math.max(insets.bottom + 4, Spacing.three),
            },
          ]}>
          {pendingPhotos.length > 0 ? (
            <ScrollView
              horizontal
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pendingPhotosRow}>
              {pendingPhotos.map((p) => {
                const isBefore = p.photoRole === 'before'
                return (
                  <View key={p.id} style={styles.pendingPhotoCard}>
                    <View style={styles.pendingPhotoWrap}>
                      <Image
                        source={{ uri: p.url, headers: imageHeaders }}
                        style={styles.pendingPhoto}
                        contentFit="cover"
                      />
                      <Pressable
                        accessibilityLabel="Remover foto"
                        hitSlop={8}
                        onPress={() => removePendingPhoto(p.id)}
                        style={styles.removePhotoBtn}>
                        <X color="#FFFFFF" size={14} />
                      </Pressable>
                    </View>
                    <Pressable
                      accessibilityLabel="Alternar foto entre Depois e Antes"
                      onPress={() => togglePhotoRole(p.id)}
                      style={[
                        styles.roleSwitchPill,
                        {
                          backgroundColor: isBefore ? '#FEF3C7' : '#D1FAE5',
                          borderColor: isBefore ? '#F59E0B' : '#10B981',
                        },
                      ]}>
                      <ThemedText
                        style={[
                          styles.roleSwitchText,
                          { color: isBefore ? '#B45309' : '#047857' },
                        ]}>
                        {isBefore ? 'Antes' : 'Depois'}
                      </ThemedText>
                      <ArrowLeftRight
                        color={isBefore ? '#B45309' : '#047857'}
                        size={11}
                      />
                    </Pressable>
                  </View>
                )
              })}

              {!pendingPhotos.some((p) => p.photoRole === 'before') &&
              pendingPhotos.length < 5 ? (
                <Pressable
                  accessibilityLabel="Adicionar foto do Antes"
                  disabled={sending || uploadingPhoto}
                  onPress={promptAddBeforePhoto}
                  style={[
                    styles.addBeforeCard,
                    {
                      borderColor: '#F59E0B',
                      backgroundColor: '#FFFBEB',
                    },
                  ]}>
                  <Clock color="#D97706" size={20} />
                  <ThemedText style={styles.addBeforeText}>
                    + Foto do{'\n'}Antes
                  </ThemedText>
                </Pressable>
              ) : null}
            </ScrollView>
          ) : null}

          {recordedAudio && !isRecording ? (
            <View
              style={[
                styles.audioBanner,
                { backgroundColor: theme.primaryMuted },
              ]}>
              <View style={styles.inlineRow}>
                <Volume2 color={theme.primaryText} size={18} />
                <ThemedText
                  style={{
                    color: theme.primaryText,
                    fontFamily: Fonts.semibold,
                    fontSize: 14,
                    lineHeight: 19,
                  }}>
                  Áudio pronto ({formatSeconds(recordedAudio.durationSeconds)})
                </ThemedText>
              </View>
              <Pressable
                accessibilityLabel="Remover áudio"
                hitSlop={10}
                onPress={() => setRecordedAudio(null)}
                style={styles.audioRemoveBtn}>
                <X color={theme.primaryText} size={18} />
              </Pressable>
            </View>
          ) : null}

          {isRecording ? (
            <View style={styles.recordingCard}>
              <View style={styles.recordingHeader}>
                <View style={styles.recordingDot} />
                <ThemedText style={styles.recordingTitle}>
                  Gravando áudio · {formatSeconds(recordingSec)}
                </ThemedText>
              </View>
              <View style={styles.recordingActions}>
                <Pressable
                  accessibilityLabel="Cancelar gravação"
                  onPress={() => void cancelRecording()}
                  style={[
                    styles.recordingCancelBtn,
                    {
                      backgroundColor: theme.background,
                      borderColor: theme.border,
                    },
                  ]}>
                  <X color={theme.text} size={18} />
                  <ThemedText style={styles.recordingCancelText}>
                    Cancelar
                  </ThemedText>
                </Pressable>
                <Pressable
                  accessibilityLabel="Enviar áudio gravado"
                  onPress={() =>
                    void finishRecording({ sendImmediately: true })
                  }
                  style={[
                    styles.recordingSendBtn,
                    { backgroundColor: theme.primary },
                  ]}>
                  <Send color="#FFFFFF" size={18} />
                  <ThemedText style={styles.recordingSendText}>
                    Enviar áudio
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.composerCard,
                {
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                },
              ]}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="Pergunte ao Sub ou conte a realização..."
                placeholderTextColor={theme.textSecondary}
                editable={!sending}
                multiline
                style={[
                  styles.textInput,
                  {
                    color: theme.text,
                  },
                ]}
              />

              <View style={styles.composerActionsRow}>
                <View style={styles.mediaActionsGroup}>
                  <Pressable
                    accessibilityLabel="Tirar foto com a câmera"
                    disabled={sending || uploadingPhoto}
                    onPress={() => void handleAttachPhoto('camera')}
                    style={[
                      styles.mediaPillBtn,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}>
                    {uploadingPhoto ? (
                      <ActivityIndicator color={theme.primary} size="small" />
                    ) : (
                      <Camera color={theme.text} size={19} />
                    )}
                    <ThemedText style={styles.mediaPillText}>Câmera</ThemedText>
                  </Pressable>

                  <Pressable
                    accessibilityLabel="Escolher foto da galeria"
                    disabled={sending || uploadingPhoto}
                    onPress={() => void handleAttachPhoto('library')}
                    style={[
                      styles.mediaPillBtn,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}>
                    <ImagePlus color={theme.text} size={19} />
                    <ThemedText style={styles.mediaPillText}>Fotos</ThemedText>
                  </Pressable>
                </View>

                <View style={styles.primaryActionsGroup}>
                  {text.trim() || pendingPhotos.length > 0 || recordedAudio ? (
                    <>
                      {!recordedAudio ? (
                        <Pressable
                          accessibilityLabel="Gravar áudio"
                          disabled={sending || uploadingPhoto}
                          onPress={() => void startRecording()}
                          style={[
                            styles.micIconBtn,
                            {
                              backgroundColor: theme.surface,
                              borderColor: theme.border,
                            },
                          ]}>
                          <Mic color={theme.text} size={20} />
                        </Pressable>
                      ) : null}

                      <Pressable
                        accessibilityLabel="Enviar mensagem"
                        disabled={sending || uploadingPhoto}
                        onPress={() => void handleSend()}
                        style={[
                          styles.primaryPillBtn,
                          {
                            backgroundColor: theme.primary,
                            opacity: sending || uploadingPhoto ? 0.55 : 1,
                          },
                        ]}>
                        <Send color="#FFFFFF" size={18} />
                        <ThemedText style={styles.primaryPillText}>
                          Enviar
                        </ThemedText>
                      </Pressable>
                    </>
                  ) : (
                    <Pressable
                      accessibilityLabel="Gravar áudio para o Sub"
                      disabled={sending || uploadingPhoto}
                      onPress={() => void startRecording()}
                      style={[
                        styles.primaryPillBtn,
                        {
                          backgroundColor: theme.primary,
                          opacity: sending || uploadingPhoto ? 0.55 : 1,
                        },
                      ]}>
                      <Mic color="#FFFFFF" size={20} />
                      <ThemedText style={styles.primaryPillText}>
                        Áudio
                      </ThemedText>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Photo Role Classification Modal */}
      <Modal
        visible={stagedPhoto !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!uploadingPhoto) setStagedPhoto(null)
        }}>
        <View style={styles.photoModalBackdrop}>
          <View
            style={[
              styles.photoModalSheet,
              {
                backgroundColor: theme.surface,
                paddingBottom: Math.max(insets.bottom + 12, 24),
              },
            ]}>
            <View style={styles.photoModalHeader}>
              <ThemedText style={styles.photoModalTitle}>
                Esta foto é de qual momento?
              </ThemedText>
              <Pressable
                accessibilityLabel="Fechar"
                disabled={uploadingPhoto}
                hitSlop={10}
                onPress={() => setStagedPhoto(null)}
                style={[
                  styles.photoModalCloseBtn,
                  { backgroundColor: theme.backgroundElement },
                ]}>
                <X color={theme.text} size={20} />
              </Pressable>
            </View>

            {stagedPhoto ? (
              <View style={styles.photoModalPreviewWrap}>
                <Image
                  source={{ uri: stagedPhoto.uri }}
                  style={styles.photoModalPreview}
                  contentFit="cover"
                />
                <View
                  style={[
                    styles.photoModalBadge,
                    {
                      backgroundColor:
                        stagedPhoto.role === 'before' ? '#D97706' : '#059669',
                    },
                  ]}>
                  <ThemedText style={styles.photoModalBadgeText}>
                    {stagedPhoto.role === 'before'
                      ? 'FOTO DO ANTES'
                      : 'FOTO DA REALIZAÇÃO (DEPOIS)'}
                  </ThemedText>
                </View>
              </View>
            ) : null}

            <View style={styles.photoRoleOptions}>
              <Pressable
                disabled={uploadingPhoto}
                onPress={() =>
                  setStagedPhoto((prev) =>
                    prev ? { ...prev, role: 'after' } : prev,
                  )
                }
                style={[
                  styles.photoRoleOption,
                  {
                    borderColor:
                      stagedPhoto?.role === 'after'
                        ? theme.primary
                        : theme.border,
                    backgroundColor:
                      stagedPhoto?.role === 'after'
                        ? theme.primaryMuted
                        : theme.background,
                  },
                ]}>
                <View
                  style={[
                    styles.photoRoleIconWrap,
                    {
                      backgroundColor:
                        stagedPhoto?.role === 'after'
                          ? theme.primary
                          : theme.backgroundElement,
                    },
                  ]}>
                  <Sparkles
                    color={
                      stagedPhoto?.role === 'after' ? '#FFFFFF' : theme.text
                    }
                    size={20}
                  />
                </View>
                <View style={styles.flex}>
                  <ThemedText style={styles.photoRoleOptionTitle}>
                    Foto da Realização (Depois)
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.photoRoleOptionDesc,
                      { color: theme.textSecondary },
                    ]}>
                    Serviço concluído ou foto principal da melhoria
                  </ThemedText>
                </View>
                {stagedPhoto?.role === 'after' ? (
                  <View
                    style={[
                      styles.photoRoleCheck,
                      { backgroundColor: theme.primary },
                    ]}>
                    <Check color="#FFFFFF" size={14} />
                  </View>
                ) : null}
              </Pressable>

              <Pressable
                disabled={uploadingPhoto}
                onPress={() =>
                  setStagedPhoto((prev) =>
                    prev ? { ...prev, role: 'before' } : prev,
                  )
                }
                style={[
                  styles.photoRoleOption,
                  {
                    borderColor:
                      stagedPhoto?.role === 'before' ? '#D97706' : theme.border,
                    backgroundColor:
                      stagedPhoto?.role === 'before'
                        ? '#FFFBEB'
                        : theme.background,
                  },
                ]}>
                <View
                  style={[
                    styles.photoRoleIconWrap,
                    {
                      backgroundColor:
                        stagedPhoto?.role === 'before'
                          ? '#D97706'
                          : theme.backgroundElement,
                    },
                  ]}>
                  <Clock
                    color={
                      stagedPhoto?.role === 'before' ? '#FFFFFF' : theme.text
                    }
                    size={20}
                  />
                </View>
                <View style={styles.flex}>
                  <ThemedText style={styles.photoRoleOptionTitle}>
                    Foto do Antes
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.photoRoleOptionDesc,
                      { color: theme.textSecondary },
                    ]}>
                    Como o local estava antes do serviço
                  </ThemedText>
                </View>
                {stagedPhoto?.role === 'before' ? (
                  <View
                    style={[
                      styles.photoRoleCheck,
                      { backgroundColor: '#D97706' },
                    ]}>
                    <Check color="#FFFFFF" size={14} />
                  </View>
                ) : null}
              </Pressable>
            </View>

            <View style={styles.photoModalActions}>
              <Pressable
                disabled={uploadingPhoto}
                onPress={() => void handleConfirmStagedPhoto()}
                style={[
                  styles.photoModalConfirmBtn,
                  {
                    backgroundColor:
                      stagedPhoto?.role === 'before'
                        ? '#D97706'
                        : theme.primary,
                    opacity: uploadingPhoto ? 0.65 : 1,
                  },
                ]}>
                {uploadingPhoto ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Check color="#FFFFFF" size={19} />
                )}
                <ThemedText style={styles.photoModalConfirmText}>
                  {uploadingPhoto
                    ? 'Enviando foto...'
                    : stagedPhoto?.role === 'before'
                      ? 'Adicionar como Foto do Antes'
                      : 'Adicionar como Foto do Depois'}
                </ThemedText>
              </Pressable>

              {stagedPhoto?.role === 'after' &&
              !pendingPhotos.some((p) => p.photoRole === 'before') &&
              pendingPhotos.length < 4 ? (
                <Pressable
                  disabled={uploadingPhoto}
                  onPress={() =>
                    void handleConfirmStagedPhoto({ thenPickBefore: true })
                  }
                  style={[
                    styles.photoModalSecondaryBtn,
                    {
                      borderColor: '#D97706',
                      backgroundColor: '#FFFBEB',
                      opacity: uploadingPhoto ? 0.6 : 1,
                    },
                  ]}>
                  <Clock color="#B45309" size={18} />
                  <ThemedText style={styles.photoModalSecondaryText}>
                    Salvar e também enviar foto do Antes
                  </ThemedText>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>

      {/* Conversations History Modal */}
      <Modal
        visible={showHistory}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowHistory(false)}>
        <View style={[styles.modalRoot, { backgroundColor: theme.background }]}>
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: theme.border, backgroundColor: theme.surface },
            ]}>
            <ThemedText style={styles.modalTitle}>
              Conversas com o Sub
            </ThemedText>
            <Pressable onPress={() => setShowHistory(false)}>
              <X color={theme.text} size={22} />
            </Pressable>
          </View>
          <FlatList
            data={conversations}
            keyExtractor={(c) => c.id}
            contentContainerStyle={[
              styles.modalList,
              { paddingBottom: Math.max(insets.bottom, Spacing.four) },
            ]}
            ListEmptyComponent={
              <ThemedText
                style={{
                  color: theme.textSecondary,
                  textAlign: 'center',
                  marginTop: 40,
                }}>
                Nenhuma conversa anterior.
              </ThemedText>
            }
            renderItem={({ item }) => (
              <Pressable
                onPress={() => void openConversation(item.id)}
                style={[
                  styles.convRow,
                  {
                    backgroundColor: theme.surface,
                    borderColor:
                      item.id === activeConvId ? theme.primary : theme.border,
                  },
                ]}>
                <View style={styles.flex}>
                  <ThemedText style={styles.convTitle} numberOfLines={1}>
                    {item.title}
                  </ThemedText>
                  <ThemedText
                    style={{
                      color: theme.textSecondary,
                      fontSize: 12,
                      lineHeight: 16,
                    }}>
                    {item.condoName ? `${item.condoName} · ` : ''}
                    {new Date(item.lastMessageAt).toLocaleDateString('pt-BR')}
                  </ThemedText>
                </View>
                <Pressable
                  onPress={() => void handleDeleteConversation(item.id)}
                  hitSlop={10}>
                  <Trash2 color={theme.textSecondary} size={16} />
                </Pressable>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  toolbar: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  toolbarLeft: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  miniAvatar: {
    borderRadius: Radius.pill,
    height: 42,
    width: 42,
  },
  toolbarTextWrap: { flex: 1 },
  toolbarTitle: { fontFamily: Fonts.bold, fontSize: 16, lineHeight: 21 },
  toolbarSub: { fontFamily: Fonts.sans, fontSize: 13, lineHeight: 17 },
  toolbarActions: { flexDirection: 'row', gap: 10 },
  iconBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  condoBar: { borderBottomWidth: 1, flexGrow: 0, flexShrink: 0 },
  condoBarContent: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
  },
  condoChip: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  condoChipText: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 18 },
  messagesContent: {
    flexGrow: 1,
    gap: 14,
    padding: Spacing.three,
  },
  welcomeWrap: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 28,
  },
  welcomeAvatar: { borderRadius: Radius.pill, height: 92, width: 92 },
  welcomeTitle: { fontFamily: Fonts.bold, fontSize: 21, lineHeight: 27 },
  welcomeDesc: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  quickList: { gap: 10, marginTop: 12, width: '100%' },
  quickChip: {
    borderRadius: Radius.card,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  quickChipText: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 20 },
  msgRow: { flexDirection: 'row', gap: 10 },
  msgRowUser: { justifyContent: 'flex-end' },
  msgRowSub: { justifyContent: 'flex-start' },
  msgAvatar: {
    borderRadius: Radius.pill,
    height: 34,
    marginTop: 2,
    width: 34,
  },
  msgCol: { maxWidth: '84%' },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  bubblePhotos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  bubbleThumb: { borderRadius: 10, height: 76, width: 76 },
  audioPill: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  bubbleText: { fontFamily: Fonts.sans, fontSize: 15, lineHeight: 22 },
  citationList: {
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
  },
  citationChip: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  citationText: { fontFamily: Fonts.medium, fontSize: 12, lineHeight: 16 },
  composerWrap: {
    borderTopWidth: 1,
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingTop: 10,
  },
  pendingPhotosRow: {
    alignItems: 'flex-start',
    gap: 10,
    paddingBottom: 4,
    paddingTop: 4,
  },
  pendingPhotoCard: {
    alignItems: 'center',
    gap: 5,
    width: 78,
  },
  pendingPhotoWrap: { position: 'relative' },
  pendingPhoto: { borderRadius: 12, height: 74, width: 74 },
  removePhotoBtn: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.78)',
    borderRadius: Radius.pill,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: -6,
    top: -6,
    width: 24,
  },
  roleSwitchPill: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    width: '100%',
  },
  roleSwitchText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 14,
  },
  addBeforeCard: {
    alignItems: 'center',
    borderRadius: 12,
    borderStyle: 'dashed',
    borderWidth: 1.5,
    gap: 4,
    height: 74,
    justifyContent: 'center',
    paddingHorizontal: 8,
    width: 82,
  },
  addBeforeText: {
    color: '#B45309',
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },
  photoModalBackdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  photoModalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  photoModalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  photoModalTitle: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 24,
  },
  photoModalCloseBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  photoModalPreviewWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  photoModalPreview: {
    height: 190,
    width: '100%',
  },
  photoModalBadge: {
    borderRadius: Radius.pill,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    position: 'absolute',
    top: 12,
  },
  photoModalBadgeText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 14,
  },
  photoRoleOptions: {
    gap: 10,
  },
  photoRoleOption: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  photoRoleIconWrap: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  photoRoleOptionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  photoRoleOptionDesc: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 17,
  },
  photoRoleCheck: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  photoModalActions: {
    gap: 10,
    marginTop: 2,
  },
  photoModalConfirmBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: 8,
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  photoModalConfirmText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  photoModalSecondaryBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 8,
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  photoModalSecondaryText: {
    color: '#B45309',
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 19,
  },
  audioBanner: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  audioRemoveBtn: {
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  inlineRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  recordingCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 14,
  },
  recordingHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  recordingDot: {
    backgroundColor: '#DC2626',
    borderRadius: Radius.pill,
    height: 12,
    width: 12,
  },
  recordingTitle: {
    color: '#B91C1C',
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 21,
  },
  recordingActions: {
    flexDirection: 'row',
    gap: 10,
  },
  recordingCancelBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  recordingCancelText: {
    fontFamily: Fonts.semibold,
    fontSize: 15,
    lineHeight: 20,
  },
  recordingSendBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  recordingSendText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  composerCard: {
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 6,
  },
  textInput: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    lineHeight: 22,
    maxHeight: 120,
    minHeight: 42,
    paddingHorizontal: 4,
    paddingVertical: Platform.OS === 'ios' ? 8 : 6,
  },
  composerActionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  mediaActionsGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  mediaPillBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    height: 42,
    justifyContent: 'center',
    paddingHorizontal: 13,
  },
  mediaPillText: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
    lineHeight: 17,
  },
  primaryActionsGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  micIconBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  primaryPillBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: 7,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  primaryPillText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 19,
  },
  modalRoot: { flex: 1 },
  modalHeader: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.three,
  },
  modalTitle: { fontFamily: Fonts.bold, fontSize: 17, lineHeight: 22 },
  modalList: { gap: 10, padding: Spacing.three },
  convRow: {
    alignItems: 'center',
    borderRadius: Radius.card,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: Spacing.three,
  },
  convTitle: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 20 },
})
