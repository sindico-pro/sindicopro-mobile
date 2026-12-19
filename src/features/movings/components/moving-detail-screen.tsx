import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { useLocalSearchParams, useRouter } from 'expo-router'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Play,
  ShieldAlert,
  Square,
  Truck,
  XCircle,
} from 'lucide-react-native'
import { useState } from 'react'
import {
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Banner } from '@/components/ui/banner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ChoiceSheet } from '@/components/ui/choice-sheet'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import type {
  MovingCrewMember,
  MovingPhotoStage,
} from '@/features/movings/api/movings-api'
import {
  buildWhatsAppUrl,
  formatMovingFullDate,
  formatMovingTimeRange,
  sanitizePhoneDigits,
} from '@/features/movings/moving-format'
import { useMoving, useMovingActions } from '@/features/movings/use-movings'
import { useTheme } from '@/hooks/use-theme'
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

const stageLabels: Record<string, string> = {
  BEFORE: 'Antes',
  AFTER: 'Depois',
  DAMAGE: 'Avaria',
}

type SheetKind =
  | null
  | 'checkin'
  | 'complete'
  | 'cancel'
  | 'approve'
  | 'reject'
  | 'occurrence'

export function MovingDetailScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { user } = useSession()
  const detail = useMoving(user?.id ?? null, id ?? null)
  const actions = useMovingActions()

  const [activeSheet, setActiveSheet] = useState<SheetKind>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // Check-in form
  const [elevatorProtected, setElevatorProtected] = useState(true)
  const [crewVerified, setCrewVerified] = useState(true)
  const [carrierInput, setCarrierInput] = useState('')
  const [plateInput, setPlateInput] = useState('')
  const [crewState, setCrewState] = useState<MovingCrewMember[]>([])

  // Complete / Check-out form
  const [completionNotes, setCompletionNotes] = useState('')
  const [damageReported, setDamageReported] = useState(false)
  const [damageNotes, setDamageNotes] = useState('')

  // Cancel / Reject / Occurrence
  const [reasonInput, setReasonInput] = useState('')
  const [occDescInput, setOccDescInput] = useState('')

  const booking = detail.data

  function openSheet(sheet: SheetKind) {
    if (booking) {
      if (sheet === 'checkin') {
        setElevatorProtected(booking.elevatorProtected ?? true)
        setCrewVerified(booking.crewVerified ?? true)
        setCarrierInput(booking.carrierName ?? '')
        setPlateInput(booking.vehiclePlate ?? '')
        setCrewState(booking.crewMembers ?? [])
      } else if (sheet === 'complete') {
        setCompletionNotes(booking.completionNotes ?? '')
        setDamageReported(booking.damageReported)
        setDamageNotes(booking.damageNotes ?? '')
      } else if (sheet === 'occurrence') {
        setOccDescInput(booking.damageNotes ?? '')
      } else if (sheet === 'cancel' || sheet === 'reject') {
        setReasonInput('')
      }
    }
    setActiveSheet(sheet)
  }

  async function pickAndUploadPhoto(stage: MovingPhotoStage) {
    if (!booking) return
    setActionError(null)

    const perm = await ImagePicker.requestCameraPermissionsAsync()
    let result: ImagePicker.ImagePickerResult

    if (perm.granted) {
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.75,
      })
    } else {
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.75,
      })
    }

    if (result.canceled || !result.assets?.[0]?.uri) return

    try {
      await actions.uploadPhoto.mutateAsync({
        bookingId: booking.id,
        uri: result.assets[0].uri,
        stage,
        caption: `Vistoria ${stageLabels[stage] ?? stage} (App Zelador)`,
      })
      setFeedback(`Foto (${stageLabels[stage]}) registrada na vistoria!`)
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  function promptPhotoStage(stage: MovingPhotoStage) {
    Alert.alert(
      `Foto de vistoria (${stageLabels[stage]})`,
      'Escolha como capturar a imagem:',
      [
        {
          text: 'Câmera',
          onPress: () => void pickAndUploadPhoto(stage),
        },
        {
          text: 'Galeria',
          onPress: async () => {
            if (!booking) return
            const res = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              quality: 0.75,
            })
            if (res.canceled || !res.assets?.[0]?.uri) return
            try {
              await actions.uploadPhoto.mutateAsync({
                bookingId: booking.id,
                uri: res.assets[0].uri,
                stage,
                caption: `Vistoria ${stageLabels[stage]} (App)`,
              })
              setFeedback(`Foto (${stageLabels[stage]}) enviada!`)
            } catch (caught) {
              setActionError(errorMessage(caught))
            }
          },
        },
        { text: 'Cancelar', style: 'cancel' },
      ],
    )
  }

  async function handleCheckIn() {
    if (!booking) return
    setActionError(null)
    try {
      await actions.checkIn.mutateAsync({
        id: booking.id,
        elevatorProtected,
        crewVerified,
        carrierName: carrierInput.trim() || null,
        vehiclePlate: plateInput.trim().toUpperCase() || null,
        crewMembers: crewState,
      })
      setActiveSheet(null)
      setFeedback('Check-in registrado! Mudança em andamento.')
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  async function handleComplete() {
    if (!booking) return
    setActionError(null)
    try {
      await actions.complete.mutateAsync({
        id: booking.id,
        completionNotes: completionNotes.trim() || null,
        damageReported,
        damageNotes: damageReported ? damageNotes.trim() || null : null,
      })
      setActiveSheet(null)
      setFeedback(
        damageReported
          ? 'Mudança concluída com aviso de avaria.'
          : 'Mudança concluída com sucesso!',
      )
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  async function handleCancel() {
    if (!booking) return
    setActionError(null)
    try {
      await actions.updateStatus.mutateAsync({
        id: booking.id,
        status: 'CANCELLED',
        reason: reasonInput.trim() || null,
      })
      setActiveSheet(null)
      setReasonInput('')
      setFeedback('Mudança cancelada e vaga liberada.')
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  async function handleApprove() {
    if (!booking) return
    setActionError(null)
    try {
      await actions.approve.mutateAsync(booking.id)
      setActiveSheet(null)
      setFeedback('Mudança aprovada! Morador notificado.')
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  async function handleReject() {
    if (!booking || !reasonInput.trim()) {
      setActionError('Informe o motivo da recusa.')
      return
    }
    setActionError(null)
    try {
      await actions.reject.mutateAsync({
        id: booking.id,
        reason: reasonInput.trim(),
      })
      setActiveSheet(null)
      setReasonInput('')
      setFeedback('Solicitação recusada.')
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  async function handleCreateOccurrence() {
    if (!booking) return
    setActionError(null)
    try {
      const res = await actions.createOccurrence.mutateAsync({
        id: booking.id,
        description: occDescInput.trim() || booking.damageNotes || null,
      })
      setActiveSheet(null)
      setFeedback('Ocorrência criada com as fotos da vistoria!')
      if (res.linkedOccurrenceId) {
        router.push({
          pathname: '/occurrences/[id]',
          params: { id: res.linkedOccurrenceId },
        })
      }
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  if (detail.isPending) return <StateView loading />
  if (detail.error) {
    return (
      <StateView
        error={errorMessage(detail.error)}
        onRetry={() => void detail.refetch()}
      />
    )
  }
  if (!booking) return <StateView empty="Mudança não encontrada." />

  const badge = statusBadge[booking.status] ?? {
    label: booking.status,
    tone: 'neutral' as const,
  }
  const isEntry = booking.movingType === 'IN'
  const TypeIcon = isEntry ? ArrowDownLeft : ArrowUpRight
  const location = [
    booking.blockName,
    booking.unityName ? `${booking.unityLabel} ${booking.unityName}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const dialDigits = sanitizePhoneDigits(booking.personPhone)
  const whatsAppUrl = buildWhatsAppUrl(booking.personPhone)

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={detail.isRefetching}
            tintColor={theme.primary}
            onRefresh={() => void detail.refetch()}
          />
        }>
        {feedback ? <Banner message={feedback} tone="success" /> : null}
        {actionError ? <Banner message={actionError} tone="danger" /> : null}

        {/* Main Header Card */}
        <Card style={styles.card}>
          <View style={styles.headerRow}>
            <View
              style={[
                styles.typeBadge,
                { backgroundColor: theme.primaryMuted },
              ]}>
              <TypeIcon color={theme.primary} size={16} />
              <ThemedText style={{ color: theme.primaryText }} type="smallBold">
                Mudança de {isEntry ? 'Entrada' : 'Saída'}
              </ThemedText>
            </View>
            <Badge label={badge.label} tone={badge.tone} />
          </View>

          {booking.protocol ? (
            <ThemedText themeColor="textSecondary" type="smallBold">
              Protocolo: {booking.protocol}
            </ThemedText>
          ) : null}

          <ThemedText style={styles.name}>{booking.personName}</ThemedText>
          <ThemedText themeColor="textSecondary" type="small">
            {booking.whoAreYou}
            {location ? ` · ${location}` : ''}
          </ThemedText>

          <View
            style={[
              styles.scheduleBox,
              { backgroundColor: theme.backgroundElement },
            ]}>
            <View style={styles.infoRow}>
              <Calendar color={theme.primary} size={16} />
              <ThemedText type="smallBold">
                {formatMovingFullDate(booking.scheduledAt)}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <Clock3 color={theme.primary} size={16} />
              <ThemedText type="smallBold">
                {formatMovingTimeRange(booking.scheduledAt, booking.endsAt)} (
                {booking.durationMinutes} min)
              </ThemedText>
            </View>
            {booking.checkedInAt ? (
              <ThemedText themeColor="textSecondary" type="small">
                Check-in: {formatWhen(booking.checkedInAt)}
              </ThemedText>
            ) : null}
            {booking.checkedOutAt ? (
              <ThemedText themeColor="textSecondary" type="small">
                Check-out: {formatWhen(booking.checkedOutAt)}
              </ThemedText>
            ) : null}
          </View>
        </Card>

        {/* Primary Field Actions */}
        {booking.canUpdate ? (
          <View style={styles.actions}>
            {booking.status === 'PENDING_APPROVAL' ? (
              <View style={styles.actionRow}>
                <Button
                  icon={Check}
                  label="Aprovar"
                  onPress={() => openSheet('approve')}
                  style={styles.flexBtn}
                />
                <Button
                  icon={XCircle}
                  label="Recusar"
                  onPress={() => openSheet('reject')}
                  style={styles.flexBtn}
                  variant="ghost"
                />
              </View>
            ) : null}

            {booking.status === 'SCHEDULED' ? (
              <>
                <Button
                  icon={Play}
                  label="Iniciar mudança (Check-in)"
                  onPress={() => openSheet('checkin')}
                />
                <View style={styles.actionRow}>
                  <Button
                    icon={CheckCircle2}
                    label="Concluir"
                    onPress={() => openSheet('complete')}
                    style={styles.flexBtn}
                    variant="tonal"
                  />
                  <Button
                    icon={XCircle}
                    label="Cancelar"
                    onPress={() => openSheet('cancel')}
                    style={styles.flexBtn}
                    variant="ghost"
                  />
                </View>
              </>
            ) : null}

            {booking.status === 'IN_PROGRESS' ? (
              <Button
                icon={CheckCircle2}
                label="Finalizar mudança (Check-out)"
                onPress={() => openSheet('complete')}
              />
            ) : null}
          </View>
        ) : null}

        {/* Logistics, Carrier & Crew Verification */}
        <Card style={styles.card}>
          <View style={styles.infoRow}>
            <Truck color={theme.primary} size={16} />
            <ThemedText type="smallBold">
              Portaria, Transportadora e Equipe
            </ThemedText>
          </View>

          <ThemedText themeColor="textSecondary" type="small">
            Transportadora: {booking.carrierName || 'Não informada'}
            {booking.vehiclePlate ? ` · Placa: ${booking.vehiclePlate}` : ''}
          </ThemedText>

          {booking.elevatorProtected != null || booking.crewVerified != null ? (
            <View style={styles.checkBadgeRow}>
              {booking.elevatorProtected != null ? (
                <Badge
                  label={
                    booking.elevatorProtected
                      ? 'Elevador protegido ✓'
                      : 'Elevador s/ proteção'
                  }
                  tone={booking.elevatorProtected ? 'success' : 'warning'}
                />
              ) : null}
              {booking.crewVerified != null ? (
                <Badge
                  label={
                    booking.crewVerified
                      ? 'Equipe conferida ✓'
                      : 'Equipe não conferida'
                  }
                  tone={booking.crewVerified ? 'success' : 'warning'}
                />
              ) : null}
            </View>
          ) : null}

          {booking.crewMembers.length > 0 ? (
            <View style={styles.crewList}>
              <ThemedText type="smallBold">
                Ajudantes autorizados ({booking.crewMembers.length})
              </ThemedText>
              {booking.crewMembers.map((member, idx) => (
                <View
                  key={`${member.name}-${idx}`}
                  style={[
                    styles.crewItem,
                    { backgroundColor: theme.backgroundElement },
                  ]}>
                  <ThemedText type="smallBold">{member.name}</ThemedText>
                  <ThemedText themeColor="textSecondary" type="small">
                    {member.document || 'Sem doc.'}
                    {member.checked ? ' · ✓ Conferido' : ''}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
        </Card>

        {/* Inspection Photos (Before / After / Damage) */}
        <Card style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.infoRow}>
              <Camera color={theme.primary} size={16} />
              <ThemedText type="smallBold">
                Vistoria Fotográfica ({booking.photos.length})
              </ThemedText>
            </View>
          </View>

          {booking.canUpdate ? (
            <View style={styles.photoBtnRow}>
              <Button
                icon={Camera}
                label="Antes"
                loading={actions.uploadPhoto.isPending}
                onPress={() => promptPhotoStage('BEFORE')}
                style={styles.flexBtn}
                variant="tonal"
              />
              <Button
                icon={Camera}
                label="Depois"
                loading={actions.uploadPhoto.isPending}
                onPress={() => promptPhotoStage('AFTER')}
                style={styles.flexBtn}
                variant="tonal"
              />
              <Button
                icon={AlertTriangle}
                label="Avaria"
                loading={actions.uploadPhoto.isPending}
                onPress={() => promptPhotoStage('DAMAGE')}
                style={styles.flexBtn}
                variant="ghost"
              />
            </View>
          ) : null}

          {booking.photos.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoStrip}>
              {booking.photos.map((photo) => (
                <View
                  key={photo.id}
                  style={[styles.photoCard, { borderColor: theme.border }]}>
                  <Image
                    source={{ uri: photo.thumbUrl || photo.url }}
                    style={styles.photoThumb}
                    contentFit="cover"
                  />
                  <ThemedText style={styles.photoLabel} type="smallBold">
                    {stageLabels[photo.stage] ?? photo.stage}
                  </ThemedText>
                </View>
              ))}
            </ScrollView>
          ) : (
            <ThemedText themeColor="textSecondary" type="small">
              Tire fotos do elevador e hall antes e depois da mudança para
              resguardar o condomínio.
            </ThemedText>
          )}

          {/* Damage Alert + Occurrence Bridge */}
          {booking.damageReported ? (
            <Banner
              message={`Avaria registrada: ${booking.damageNotes || 'Consulte as fotos da vistoria.'}`}
              tone="danger"
            />
          ) : null}

          {booking.linkedOccurrenceId ? (
            <Button
              icon={ExternalLink}
              label="Abrir ocorrência vinculada"
              onPress={() =>
                router.push({
                  pathname: '/occurrences/[id]',
                  params: { id: booking.linkedOccurrenceId! },
                })
              }
              variant="tonal"
            />
          ) : booking.canUpdate && booking.canCreateOccurrence ? (
            <Button
              icon={ShieldAlert}
              label="Abrir Ocorrência por Avaria"
              onPress={() => openSheet('occurrence')}
              variant="ghost"
            />
          ) : null}
        </Card>

        {/* Contact Card */}
        <Card style={styles.card}>
          <ThemedText type="smallBold">Contato do responsável</ThemedText>
          <View style={styles.infoRow}>
            <Phone color={theme.textSecondary} size={16} />
            <ThemedText>{booking.personPhone}</ThemedText>
          </View>
          <View style={styles.infoRow}>
            <Mail color={theme.textSecondary} size={16} />
            <ThemedText themeColor="textSecondary" type="small">
              {booking.personEmail}
            </ThemedText>
          </View>
          <View style={styles.contactActions}>
            {dialDigits ? (
              <Button
                icon={Phone}
                label="Ligar"
                onPress={() => void Linking.openURL(`tel:${dialDigits}`)}
                style={styles.flexBtn}
                variant="tonal"
              />
            ) : null}
            {whatsAppUrl ? (
              <Button
                icon={MessageCircle}
                label="WhatsApp"
                onPress={() => void Linking.openURL(whatsAppUrl)}
                style={styles.flexBtn}
                variant="tonal"
              />
            ) : null}
          </View>
        </Card>

        {booking.notes ? (
          <Card style={styles.card}>
            <ThemedText type="smallBold">Observações do morador</ThemedText>
            <ThemedText themeColor="textSecondary">{booking.notes}</ThemedText>
          </Card>
        ) : null}

        {booking.events.length > 0 ? (
          <Card style={styles.card}>
            <ThemedText type="smallBold">Histórico</ThemedText>
            {booking.events.slice(0, 8).map((ev) => (
              <View key={ev.id} style={styles.eventItem}>
                <ThemedText type="small">{ev.summary}</ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  {ev.actorName || ev.actorType} · {formatWhen(ev.createdAt)}
                </ThemedText>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>

      {/* Check-in Sheet */}
      <ChoiceSheet
        loading={actions.checkIn.isPending}
        onClose={() => setActiveSheet(null)}
        onPrimary={() => void handleCheckIn()}
        onSecondary={() => setActiveSheet(null)}
        primaryLabel="Confirmar Check-in"
        secondaryLabel="Voltar"
        title="Iniciar mudança (Check-in)"
        visible={activeSheet === 'checkin'}>
        <View style={styles.sheetForm}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabelWrap}>
              <ClipboardCheck color={theme.primary} size={16} />
              <ThemedText type="smallBold">
                Acolchoado instalado no elevador
              </ThemedText>
            </View>
            <Switch
              value={elevatorProtected}
              onValueChange={setElevatorProtected}
            />
          </View>

          <View style={styles.switchRow}>
            <ThemedText type="smallBold">
              Equipe conferida na portaria
            </ThemedText>
            <Switch value={crewVerified} onValueChange={setCrewVerified} />
          </View>

          <TextField
            label="Transportadora (opcional)"
            onChangeText={setCarrierInput}
            placeholder="Nome da empresa"
            value={carrierInput}
          />

          <TextField
            autoCapitalize="characters"
            label="Placa do veículo (opcional)"
            onChangeText={setPlateInput}
            placeholder="ABC1D23"
            value={plateInput}
          />

          {crewState.length > 0 ? (
            <View style={styles.crewCheckWrap}>
              <ThemedText type="smallBold">Conferir ajudantes:</ThemedText>
              {crewState.map((m, idx) => (
                <Pressable
                  key={`${m.name}-${idx}`}
                  onPress={() =>
                    setCrewState((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, checked: !item.checked } : item,
                      ),
                    )
                  }
                  style={styles.crewCheckRow}>
                  {m.checked ? (
                    <CheckCircle2 color={theme.primary} size={18} />
                  ) : (
                    <Square color={theme.textSecondary} size={18} />
                  )}
                  <ThemedText type="small">
                    {m.name}
                    {m.document ? ` (${m.document})` : ''}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      </ChoiceSheet>

      {/* Complete / Check-out Sheet */}
      <ChoiceSheet
        loading={actions.complete.isPending}
        onClose={() => setActiveSheet(null)}
        onPrimary={() => void handleComplete()}
        onSecondary={() => setActiveSheet(null)}
        primaryLabel="Concluir mudança"
        secondaryLabel="Voltar"
        title="Finalizar mudança (Check-out)"
        visible={activeSheet === 'complete'}>
        <View style={styles.sheetForm}>
          <TextField
            label="Observações finais (opcional)"
            multiline
            onChangeText={setCompletionNotes}
            placeholder="Operação finalizada no horário..."
            value={completionNotes}
          />
          <View style={styles.switchRow}>
            <ThemedText style={{ color: theme.danger }} type="smallBold">
              Houve alguma avaria?
            </ThemedText>
            <Switch value={damageReported} onValueChange={setDamageReported} />
          </View>
          {damageReported ? (
            <TextField
              label="Descreva a avaria"
              multiline
              onChangeText={setDamageNotes}
              placeholder="Arranhão no elevador, parede do hall..."
              value={damageNotes}
            />
          ) : null}
        </View>
      </ChoiceSheet>

      {/* Cancel / Reject / Approve / Occurrence Sheets */}
      <ChoiceSheet
        loading={actions.updateStatus.isPending}
        onClose={() => setActiveSheet(null)}
        onPrimary={() => void handleCancel()}
        onSecondary={() => setActiveSheet(null)}
        primaryLabel="Sim, cancelar mudança"
        secondaryLabel="Voltar"
        title="Cancelar agendamento?"
        visible={activeSheet === 'cancel'}>
        <View style={styles.sheetForm}>
          <ThemedText themeColor="textSecondary" type="small">
            A vaga voltará a ficar disponível e o morador será notificado.
          </ThemedText>
          <TextField
            label="Motivo (opcional)"
            onChangeText={setReasonInput}
            placeholder="Descreva o motivo..."
            value={reasonInput}
          />
        </View>
      </ChoiceSheet>

      <ChoiceSheet
        loading={actions.approve.isPending}
        onClose={() => setActiveSheet(null)}
        onPrimary={() => void handleApprove()}
        onSecondary={() => setActiveSheet(null)}
        primaryLabel="Sim, aprovar"
        secondaryLabel="Voltar"
        title="Aprovar mudança?"
        visible={activeSheet === 'approve'}>
        <ThemedText themeColor="textSecondary" type="small">
          O morador receberá o Passe Digital de confirmação por e-mail.
        </ThemedText>
      </ChoiceSheet>

      <ChoiceSheet
        loading={actions.reject.isPending}
        onClose={() => setActiveSheet(null)}
        onPrimary={() => void handleReject()}
        onSecondary={() => setActiveSheet(null)}
        primaryLabel="Recusar solicitação"
        secondaryLabel="Voltar"
        title="Recusar solicitação de mudança"
        visible={activeSheet === 'reject'}>
        <TextField
          label="Motivo da recusa *"
          multiline
          onChangeText={setReasonInput}
          placeholder="Explique ao morador o motivo..."
          value={reasonInput}
        />
      </ChoiceSheet>

      <ChoiceSheet
        loading={actions.createOccurrence.isPending}
        onClose={() => setActiveSheet(null)}
        onPrimary={() => void handleCreateOccurrence()}
        onSecondary={() => setActiveSheet(null)}
        primaryLabel="Criar Ocorrência"
        secondaryLabel="Voltar"
        title="Abrir Ocorrência por Avaria"
        visible={activeSheet === 'occurrence'}>
        <View style={styles.sheetForm}>
          <ThemedText themeColor="textSecondary" type="small">
            As {booking.photos.length} foto(s) da vistoria serão vinculadas
            automaticamente à ocorrência.
          </ThemedText>
          <TextField
            label="Descrição da avaria"
            multiline
            onChangeText={setOccDescInput}
            placeholder="Descreva o dano encontrado..."
            value={occDescInput}
          />
        </View>
      </ChoiceSheet>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.three,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  typeBadge: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  name: {
    fontFamily: Fonts.semibold,
    fontSize: 22,
    lineHeight: 28,
  },
  scheduleBox: {
    borderRadius: Radius.control,
    gap: Spacing.one,
    marginTop: Spacing.one,
    padding: Spacing.three,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  contactActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flexBtn: {
    flex: 1,
  },
  actions: {
    gap: Spacing.two,
  },
  checkBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  crewList: {
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  crewItem: {
    borderRadius: Radius.control,
    gap: 2,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  photoBtnRow: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  photoStrip: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  photoCard: {
    borderRadius: Radius.control,
    borderWidth: 1,
    overflow: 'hidden',
    width: 112,
  },
  photoThumb: {
    height: 84,
    width: 112,
  },
  photoLabel: {
    paddingHorizontal: Spacing.one,
    paddingVertical: 4,
    textAlign: 'center',
  },
  eventItem: {
    borderLeftWidth: 2,
    borderLeftColor: '#cbd5e1',
    gap: 2,
    paddingLeft: Spacing.two,
  },
  sheetForm: {
    gap: Spacing.two,
  },
  switchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  switchLabelWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: Spacing.one,
  },
  crewCheckWrap: {
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  crewCheckRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    paddingVertical: 4,
  },
})
