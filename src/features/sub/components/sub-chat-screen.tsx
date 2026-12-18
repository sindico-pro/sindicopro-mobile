import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio'
import { Image } from 'expo-image'
import {
  BookOpen,
  Camera,
  History,
  ImagePlus,
  Mic,
  Plus,
  Send,
  Square,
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

  // Audio recording
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSec, setRecordingSec] = useState(0)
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

  const handleAttachPhoto = async (source: 'camera' | 'library') => {
    if (pendingPhotos.length >= 5) {
      Alert.alert('Limite atingido', 'Envie até 5 fotos por mensagem.')
      return
    }
    try {
      const picked = await pickPhoto(source)
      if (!picked) return
      setUploadingPhoto(true)
      const uploaded = await uploadSubPhotoFromUri({
        uri: picked.uri,
        condoId,
        photoRole: 'after',
      })
      setPendingPhotos((prev) => [...prev, uploaded])
    } catch (err) {
      Alert.alert(
        'Erro na foto',
        err instanceof Error ? err.message : 'Não foi possível anexar a foto.',
      )
    } finally {
      setUploadingPhoto(false)
    }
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
      setRecordingSec(0)
      setIsRecording(true)
      recordTimerRef.current = setInterval(() => {
        setRecordingSec((sec) => {
          if (sec + 1 >= 120) {
            void stopRecording()
          }
          return sec + 1
        })
      }, 1000)
    } catch {
      Alert.alert('Erro', 'Não foi possível iniciar a gravação de áudio.')
    }
  }

  const stopRecording = async () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current)
      recordTimerRef.current = null
    }
    setIsRecording(false)
    try {
      await recorder.stop()
      const uri = recorder.uri
      if (uri) {
        setRecordedAudio({
          uri,
          durationSeconds: Math.max(1, recordingSec),
        })
      }
    } catch {
      // Ignore stop error if already stopped
    }
  }

  const handleSend = async (overrideText?: string) => {
    const trimmed = (overrideText ?? text).trim()
    if (
      (!trimmed && pendingPhotos.length === 0 && !recordedAudio) ||
      sending ||
      uploadingPhoto
    ) {
      return
    }

    setSending(true)
    const photosToSend = [...pendingPhotos]
    const audioToSend = recordedAudio
    setText('')
    setPendingPhotos([])
    setRecordedAudio(null)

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
              <History color={theme.text} size={18} />
            </Pressable>
            <Pressable
              accessibilityLabel="Nova conversa"
              onPress={() => void startNewConversation()}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.primaryMuted },
              ]}>
              <Plus color={theme.primaryText} size={18} />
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
                        {item.content.replace(/\*\*/g, '')}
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
                              <BookOpen color={theme.primary} size={11} />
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
                  ? Spacing.two
                  : Math.max(insets.bottom, Spacing.two),
            },
          ]}>
          {pendingPhotos.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pendingPhotosRow}>
              {pendingPhotos.map((p) => (
                <View key={p.id} style={styles.pendingPhotoWrap}>
                  <Image
                    source={{ uri: p.url, headers: imageHeaders }}
                    style={styles.pendingPhoto}
                    contentFit="cover"
                  />
                  <Pressable
                    onPress={() => removePendingPhoto(p.id)}
                    style={styles.removePhotoBtn}>
                    <X color="#FFFFFF" size={11} />
                  </Pressable>
                  <Pressable
                    onPress={() => togglePhotoRole(p.id)}
                    style={[
                      styles.roleTag,
                      {
                        backgroundColor:
                          p.photoRole === 'before' ? '#D97706' : '#10B981',
                      },
                    ]}>
                    <ThemedText style={styles.roleTagText}>
                      {p.photoRole === 'before' ? 'ANTES' : 'DEPOIS'}
                    </ThemedText>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          ) : null}

          {recordedAudio && !isRecording ? (
            <View
              style={[
                styles.audioBanner,
                { backgroundColor: theme.primaryMuted },
              ]}>
              <View style={styles.inlineRow}>
                <Volume2 color={theme.primaryText} size={15} />
                <ThemedText
                  style={{
                    color: theme.primaryText,
                    fontFamily: Fonts.semibold,
                    fontSize: 12,
                    lineHeight: 16,
                  }}>
                  Áudio gravado ({formatSeconds(recordedAudio.durationSeconds)})
                </ThemedText>
              </View>
              <Pressable onPress={() => setRecordedAudio(null)}>
                <X color={theme.primaryText} size={16} />
              </Pressable>
            </View>
          ) : null}

          {isRecording ? (
            <View style={styles.recordingBanner}>
              <ThemedText style={styles.recordingText}>
                ● Gravando áudio... {formatSeconds(recordingSec)}
              </ThemedText>
              <Pressable
                onPress={() => void stopRecording()}
                style={styles.stopBtn}>
                <Square color="#FFFFFF" size={11} />
                <ThemedText style={styles.stopBtnText}>Parar</ThemedText>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.inputRow}>
            <Pressable
              disabled={sending || uploadingPhoto || isRecording}
              onPress={() => void handleAttachPhoto('camera')}
              style={[
                styles.mediaBtn,
                { backgroundColor: theme.backgroundElement },
              ]}>
              {uploadingPhoto ? (
                <ActivityIndicator color={theme.primary} size="small" />
              ) : (
                <Camera color={theme.text} size={18} />
              )}
            </Pressable>

            <Pressable
              disabled={sending || uploadingPhoto || isRecording}
              onPress={() => void handleAttachPhoto('library')}
              style={[
                styles.mediaBtn,
                { backgroundColor: theme.backgroundElement },
              ]}>
              <ImagePlus color={theme.text} size={18} />
            </Pressable>

            <Pressable
              disabled={sending || uploadingPhoto}
              onPress={() =>
                isRecording ? void stopRecording() : void startRecording()
              }
              style={[
                styles.mediaBtn,
                {
                  backgroundColor: isRecording
                    ? '#FEE2E2'
                    : theme.backgroundElement,
                },
              ]}>
              {isRecording ? (
                <Square color="#DC2626" size={16} />
              ) : (
                <Mic color={theme.text} size={18} />
              )}
            </Pressable>

            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Pergunte ao Sub..."
              placeholderTextColor={theme.textSecondary}
              editable={!sending && !isRecording}
              multiline
              textAlignVertical="center"
              style={[
                styles.textInput,
                {
                  borderColor: theme.border,
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
            />

            <Pressable
              disabled={
                (!text.trim() &&
                  pendingPhotos.length === 0 &&
                  !recordedAudio) ||
                sending ||
                uploadingPhoto ||
                isRecording
              }
              onPress={() => void handleSend()}
              style={[
                styles.sendBtn,
                {
                  backgroundColor: theme.primary,
                  opacity:
                    (!text.trim() &&
                      pendingPhotos.length === 0 &&
                      !recordedAudio) ||
                    sending ||
                    isRecording
                      ? 0.45
                      : 1,
                },
              ]}>
              <Send color="#FFFFFF" size={17} />
            </Pressable>
          </View>
        </View>
      </View>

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
    height: 36,
    width: 36,
  },
  toolbarTextWrap: { flex: 1 },
  toolbarTitle: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 20 },
  toolbarSub: { fontFamily: Fonts.sans, fontSize: 12, lineHeight: 16 },
  toolbarActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  condoBar: { borderBottomWidth: 1, flexGrow: 0, flexShrink: 0 },
  condoBarContent: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
  },
  condoChip: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  condoChipText: { fontFamily: Fonts.semibold, fontSize: 13, lineHeight: 17 },
  messagesContent: {
    flexGrow: 1,
    gap: 12,
    padding: Spacing.three,
  },
  welcomeWrap: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 28,
  },
  welcomeAvatar: { borderRadius: Radius.pill, height: 84, width: 84 },
  welcomeTitle: { fontFamily: Fonts.bold, fontSize: 19, lineHeight: 25 },
  welcomeDesc: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  quickList: { gap: 8, marginTop: 10, width: '100%' },
  quickChip: {
    borderRadius: Radius.card,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  quickChipText: { fontFamily: Fonts.semibold, fontSize: 13, lineHeight: 18 },
  msgRow: { flexDirection: 'row', gap: 8 },
  msgRowUser: { justifyContent: 'flex-end' },
  msgRowSub: { justifyContent: 'flex-start' },
  msgAvatar: {
    borderRadius: Radius.pill,
    height: 30,
    marginTop: 2,
    width: 30,
  },
  msgCol: { maxWidth: '84%' },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  bubblePhotos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  bubbleThumb: { borderRadius: 8, height: 64, width: 64 },
  audioPill: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    marginBottom: 6,
  },
  bubbleText: { fontFamily: Fonts.sans, fontSize: 14, lineHeight: 20 },
  citationList: {
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
  },
  citationChip: {
    alignItems: 'center',
    borderRadius: 6,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  citationText: { fontFamily: Fonts.medium, fontSize: 11, lineHeight: 15 },
  composerWrap: {
    borderTopWidth: 1,
    gap: 8,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
  },
  pendingPhotosRow: { gap: 8, paddingBottom: 4 },
  pendingPhotoWrap: { position: 'relative' },
  pendingPhoto: { borderRadius: 10, height: 58, width: 58 },
  removePhotoBtn: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: Radius.pill,
    height: 18,
    justifyContent: 'center',
    position: 'absolute',
    right: -4,
    top: -4,
    width: 18,
  },
  roleTag: {
    borderRadius: 4,
    bottom: 2,
    left: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
    position: 'absolute',
  },
  roleTagText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 9,
    lineHeight: 11,
  },
  audioBanner: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  inlineRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  recordingBanner: {
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  recordingText: {
    color: '#B91C1C',
    fontFamily: Fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
  stopBtn: {
    alignItems: 'center',
    backgroundColor: '#DC2626',
    borderRadius: 6,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  stopBtnText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 14,
  },
  inputRow: { alignItems: 'flex-end', flexDirection: 'row', gap: 6 },
  mediaBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 38,
    justifyContent: 'center',
    width: 36,
  },
  textInput: {
    borderRadius: 20,
    borderWidth: 1,
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    maxHeight: 108,
    minHeight: 38,
    paddingBottom: Platform.OS === 'ios' ? 9 : 7,
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'ios' ? 9 : 7,
  },
  sendBtn: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 38,
    justifyContent: 'center',
    width: 38,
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
