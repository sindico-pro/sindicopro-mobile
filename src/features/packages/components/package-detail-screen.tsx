import { useLocalSearchParams, useRouter } from 'expo-router'
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock3,
  Mail,
  RefreshCcw,
  UserRoundCheck,
} from 'lucide-react-native'
import { useState } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Banner } from '@/components/ui/banner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PhotoGrid } from '@/components/ui/photo-grid'
import { PhotoViewer } from '@/components/ui/photo-viewer'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import { usePackage, usePackageActions } from '@/features/packages/use-packages'
import {
  formatWaitingMinutes,
  PACKAGE_EVENT_LABELS,
} from '@/features/packages/waiting-label'
import { useTheme } from '@/hooks/use-theme'
import { formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'

const statusBadge: Record<string, { label: string; tone: BadgeTone }> = {
  AWAITING_PICKUP: { label: 'Aguardando retirada', tone: 'warning' },
  PICKED_UP: { label: 'Retirada', tone: 'success' },
  CANCELED: { label: 'Cancelada', tone: 'neutral' },
}

export function PackageDetailScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { user } = useSession()
  const condo = useSelectedCondo()
  const detail = usePackage(user?.id ?? null, id ?? null)
  const actions = usePackageActions(detail.data?.condoId ?? condo.selected?.id ?? null)

  const [viewer, setViewer] = useState<string | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [pickupOpen, setPickupOpen] = useState(false)
  const [pickedUpByName, setPickedUpByName] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const pkg = detail.data

  async function confirmPickup() {
    if (!pkg) return
    setActionError(null)
    try {
      await actions.pickup.mutateAsync({ id: pkg.id, pickedUpByName })
      setPickupOpen(false)
      setPickedUpByName('')
      setFeedback('Retirada registrada com sucesso.')
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  async function confirmCancel() {
    if (!pkg) return
    if (!cancelReason.trim()) {
      setActionError('Informe o motivo do cancelamento.')
      return
    }
    setActionError(null)
    try {
      await actions.cancel.mutateAsync({ id: pkg.id, reason: cancelReason })
      setCancelOpen(false)
      setCancelReason('')
      setFeedback(
        pkg.hasNotificationAttempt
          ? 'Cancelamento registrado e tentativa de aviso auditada.'
          : 'Cancelamento registrado.',
      )
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  if (detail.isPending) return <StateView loading />
  if (detail.error) {
    return <StateView error={errorMessage(detail.error)} onRetry={() => void detail.refetch()} />
  }
  if (!pkg) return <StateView empty="Encomenda não encontrada." />

  const badge = statusBadge[pkg.status] ?? { label: pkg.status, tone: 'neutral' as const }
  const address = [pkg.blockName ?? pkg.blockId, `Unidade ${pkg.unityName ?? pkg.unityId}`].join(' · ')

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

        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <ThemedText style={[styles.code, { color: theme.primary }]}>{pkg.code}</ThemedText>
            <Badge label={badge.label} tone={badge.tone} />
          </View>
          <ThemedText style={styles.recipient}>{pkg.recipientName}</ThemedText>
          <ThemedText themeColor="textSecondary">{address}</ThemedText>
          <View style={styles.metaLine}>
            <Mail color={theme.textSecondary} size={16} />
            <ThemedText themeColor="textSecondary" type="small">
              {pkg.recipientEmail}
            </ThemedText>
          </View>
          <View style={styles.metaLine}>
            <Clock3 color={theme.textSecondary} size={16} />
            <ThemedText themeColor="textSecondary" type="small">
              Registrada em {formatWhen(pkg.registeredAt) ?? '—'} ·{' '}
              {formatWaitingMinutes(pkg.waitingMinutes)} de espera
            </ThemedText>
          </View>
          {pkg.pickedUpAt ? (
            <ThemedText type="smallBold">
              Retirada em {formatWhen(pkg.pickedUpAt)}
              {pkg.pickedUpByName ? ` por ${pkg.pickedUpByName}` : ''}
            </ThemedText>
          ) : null}
          {pkg.cancellationReason ? (
            <View style={[styles.cancelBox, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">Motivo do cancelamento</ThemedText>
              <ThemedText themeColor="textSecondary" type="small">
                {pkg.cancellationReason}
              </ThemedText>
            </View>
          ) : null}
        </Card>

        {pkg.photos.length > 0 ? (
          <View style={styles.section}>
            <ThemedText type="smallBold">Fotos ({pkg.photos.length})</ThemedText>
            <PhotoGrid
              photos={pkg.photos.map((photo) => ({
                key: photo.id,
                uri: photo.url,
                onPress: () => setViewer(photo.url),
              }))}
            />
          </View>
        ) : null}

        {pkg.status === 'AWAITING_PICKUP' && pkg.canUpdate ? (
          <View style={styles.actions}>
            <Button
              icon={UserRoundCheck}
              label="Registrar retirada"
              onPress={() => {
                setActionError(null)
                setPickupOpen(true)
              }}
            />
            <Button
              label="Cancelar registro"
              onPress={() => {
                setActionError(null)
                setCancelOpen(true)
              }}
              variant="ghost"
            />
          </View>
        ) : null}

        {pkg.status === 'CANCELED' && pkg.canCreate ? (
          <Button
            icon={RefreshCcw}
            label="Criar novo registro (preservar fotos)"
            onPress={() =>
              router.push({ pathname: '/packages/new', params: { deriveFrom: pkg.id } })
            }
            variant="tonal"
          />
        ) : null}

        <Card style={styles.historyCard}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setHistoryOpen((current) => !current)}
            style={styles.historyHeader}>
            <ThemedText type="smallBold">Histórico auditável ({pkg.events.length})</ThemedText>
            {historyOpen ? (
              <ChevronUp color={theme.textSecondary} size={18} />
            ) : (
              <ChevronDown color={theme.textSecondary} size={18} />
            )}
          </Pressable>
          {historyOpen ? (
            <View style={styles.timeline}>
              {pkg.events.map((event) => (
                <View key={event.id} style={[styles.eventRow, { borderLeftColor: theme.border }]}>
                  <ThemedText type="smallBold">
                    {PACKAGE_EVENT_LABELS[event.type] ?? event.type}
                  </ThemedText>
                  <ThemedText themeColor="textSecondary" type="small">
                    {formatWhen(event.occurredAt) ?? '—'}
                    {event.recipientEmail ? ` · ${event.recipientEmail}` : ''}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
        </Card>
      </ScrollView>

      <PhotoViewer onClose={() => setViewer(null)} uri={viewer} />

      <Modal animationType="slide" onRequestClose={() => setPickupOpen(false)} transparent visible={pickupOpen}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}>
          <Pressable onPress={() => setPickupOpen(false)} style={styles.backdrop} />
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <ThemedText style={styles.sheetTitle}>Confirmar retirada</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">
              Código {pkg.code}. Informe quem retirou se quiser registrar (opcional).
            </ThemedText>
            <TextField
              autoCapitalize="words"
              label="Quem retirou (opcional)"
              onChangeText={setPickedUpByName}
              placeholder="Ex.: Próprio morador ou familiar"
              value={pickedUpByName}
            />
            {actionError ? <Banner message={actionError} tone="danger" /> : null}
            <Button
              label="Confirmar retirada"
              loading={actions.pickup.isPending}
              onPress={() => void confirmPickup()}
            />
            <Button
              disabled={actions.pickup.isPending}
              label="Voltar"
              onPress={() => setPickupOpen(false)}
              variant="ghost"
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal animationType="slide" onRequestClose={() => setCancelOpen(false)} transparent visible={cancelOpen}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}>
          <Pressable onPress={() => setCancelOpen(false)} style={styles.backdrop} />
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <ThemedText style={styles.sheetTitle}>Cancelar encomenda</ThemedText>
            {pkg.hasNotificationAttempt ? (
              <View style={[styles.warningBox, { borderColor: theme.warning, backgroundColor: `${theme.warning}1A` }]}>
                <AlertTriangle color={theme.warning} size={18} />
                <ThemedText style={styles.flex} type="small">
                  Já houve tentativa de notificação. O destinatário original será avisado deste
                  cancelamento.
                </ThemedText>
              </View>
            ) : null}
            <TextField
              label="Motivo do cancelamento"
              multiline
              onChangeText={setCancelReason}
              placeholder="Ex.: Unidade lançada incorretamente"
              style={styles.reasonInput}
              value={cancelReason}
            />
            {actionError ? <Banner message={actionError} tone="danger" /> : null}
            <Button
              label="Confirmar cancelamento"
              loading={actions.cancel.isPending}
              onPress={() => void confirmCancel()}
              variant="danger"
            />
            <Button
              disabled={actions.cancel.isPending}
              label="Voltar"
              onPress={() => setCancelOpen(false)}
              variant="ghost"
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    gap: Spacing.three,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },
  hero: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  heroTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 4,
    lineHeight: 36,
  },
  recipient: {
    fontFamily: Fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
  },
  metaLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  cancelBox: {
    borderRadius: Radius.control,
    gap: Spacing.one,
    padding: Spacing.two,
  },
  section: {
    gap: Spacing.two,
  },
  actions: {
    gap: Spacing.two,
  },
  historyCard: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  historyHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeline: {
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  eventRow: {
    borderLeftWidth: 2,
    gap: Spacing.half,
    paddingLeft: Spacing.three,
  },
  sheetWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: '#00000066',
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    gap: Spacing.three,
    padding: Spacing.four,
    paddingBottom: Spacing.five,
  },
  sheetTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
  },
  warningBox: {
    alignItems: 'flex-start',
    borderRadius: Radius.control,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  reasonInput: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
})
