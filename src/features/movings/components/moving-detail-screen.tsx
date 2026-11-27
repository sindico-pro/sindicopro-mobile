import { useLocalSearchParams } from 'expo-router'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock3,
  Mail,
  MessageCircle,
  Phone,
  XCircle,
} from 'lucide-react-native'
import { useState } from 'react'
import { Linking, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Banner } from '@/components/ui/banner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ChoiceSheet } from '@/components/ui/choice-sheet'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import {
  buildWhatsAppUrl,
  formatMovingFullDate,
  formatMovingTimeRange,
  sanitizePhoneDigits,
} from '@/features/movings/moving-format'
import { useMoving, useMovingActions } from '@/features/movings/use-movings'
import { useTheme } from '@/hooks/use-theme'
import { errorMessage } from '@/lib/graphql/errors'

const statusBadge: Record<string, { label: string; tone: BadgeTone }> = {
  SCHEDULED: { label: 'Agendada', tone: 'warning' },
  COMPLETED: { label: 'Concluída', tone: 'success' },
  CANCELLED: { label: 'Cancelada', tone: 'neutral' },
}

export function MovingDetailScreen() {
  const theme = useTheme()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { user } = useSession()
  const detail = useMoving(user?.id ?? null, id ?? null)
  const { updateStatus } = useMovingActions()
  const [confirmAction, setConfirmAction] = useState<'COMPLETED' | 'CANCELLED' | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const booking = detail.data

  async function applyStatus(next: 'COMPLETED' | 'CANCELLED') {
    if (!booking) return
    setActionError(null)
    try {
      await updateStatus.mutateAsync({ id: booking.id, status: next })
      setConfirmAction(null)
      setFeedback(next === 'COMPLETED' ? 'Mudança marcada como concluída.' : 'Mudança cancelada.')
    } catch (caught) {
      setActionError(errorMessage(caught))
    }
  }

  if (detail.isPending) return <StateView loading />
  if (detail.error) {
    return <StateView error={errorMessage(detail.error)} onRetry={() => void detail.refetch()} />
  }
  if (!booking) return <StateView empty="Mudança não encontrada." />

  const badge = statusBadge[booking.status] ?? { label: booking.status, tone: 'neutral' as const }
  const isEntry = booking.movingType === 'IN'
  const TypeIcon = isEntry ? ArrowDownLeft : ArrowUpRight
  const location = [booking.blockName, booking.unityName ? `Unidade ${booking.unityName}` : null]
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

        <Card style={styles.card}>
          <View style={styles.headerRow}>
            <View style={[styles.typeBadge, { backgroundColor: theme.primaryMuted }]}>
              <TypeIcon color={theme.primary} size={16} />
              <ThemedText style={{ color: theme.primaryText }} type="smallBold">
                Mudança de {isEntry ? 'Entrada' : 'Saída'}
              </ThemedText>
            </View>
            <Badge label={badge.label} tone={badge.tone} />
          </View>

          <ThemedText style={styles.name}>{booking.personName}</ThemedText>
          <ThemedText themeColor="textSecondary" type="small">
            {booking.whoAreYou}
            {location ? ` · ${location}` : ''}
          </ThemedText>

          <View style={[styles.scheduleBox, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.infoRow}>
              <Calendar color={theme.primary} size={16} />
              <ThemedText type="smallBold">{formatMovingFullDate(booking.scheduledAt)}</ThemedText>
            </View>
            <View style={styles.infoRow}>
              <Clock3 color={theme.primary} size={16} />
              <ThemedText type="smallBold">
                {formatMovingTimeRange(booking.scheduledAt, booking.endsAt)} ({booking.durationMinutes} min)
              </ThemedText>
            </View>
          </View>
        </Card>

        <Card style={styles.card}>
          <ThemedText type="smallBold">Contato do morador</ThemedText>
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
                style={styles.contactButton}
                variant="tonal"
              />
            ) : null}
            {whatsAppUrl ? (
              <Button
                icon={MessageCircle}
                label="WhatsApp"
                onPress={() => void Linking.openURL(whatsAppUrl)}
                style={styles.contactButton}
                variant="tonal"
              />
            ) : null}
          </View>
        </Card>

        {booking.notes ? (
          <Card style={styles.card}>
            <ThemedText type="smallBold">Observações</ThemedText>
            <ThemedText themeColor="textSecondary">{booking.notes}</ThemedText>
          </Card>
        ) : null}

        {booking.status === 'SCHEDULED' && booking.canUpdate ? (
          <View style={styles.actions}>
            <Button
              icon={CheckCircle2}
              label="Concluir mudança"
              onPress={() => setConfirmAction('COMPLETED')}
            />
            <Button
              icon={XCircle}
              label="Cancelar mudança"
              onPress={() => setConfirmAction('CANCELLED')}
              variant="ghost"
            />
          </View>
        ) : null}
      </ScrollView>

      <ChoiceSheet
        loading={updateStatus.isPending}
        onClose={() => setConfirmAction(null)}
        onPrimary={() => {
          if (confirmAction) void applyStatus(confirmAction)
        }}
        onSecondary={() => setConfirmAction(null)}
        primaryLabel={confirmAction === 'COMPLETED' ? 'Sim, concluir mudança' : 'Sim, cancelar mudança'}
        secondaryLabel="Voltar"
        title={
          confirmAction === 'COMPLETED'
            ? 'Concluir esta mudança?'
            : 'Cancelar este agendamento?'
        }
        visible={confirmAction != null}>
        <ThemedText themeColor="textSecondary" type="small">
          {confirmAction === 'COMPLETED'
            ? 'Use esta opção quando a entrada ou saída tiver sido finalizada.'
            : 'A vaga voltará a ficar disponível na agenda de mudanças.'}
        </ThemedText>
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
    gap: Spacing.two,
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
  contactButton: {
    flex: 1,
  },
  actions: {
    gap: Spacing.two,
  },
})
