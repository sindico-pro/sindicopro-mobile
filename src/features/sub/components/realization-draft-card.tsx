import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import {
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Trophy,
  XCircle,
} from 'lucide-react-native'
import { useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import type { SubActionCard } from '@/features/sub/api/sub-client'
import { useTheme } from '@/hooks/use-theme'
import { authImageHeaders } from '@/lib/rest-client'

const CATEGORY_LABELS: Record<string, string> = {
  MANUTENCAO: 'Manutenção',
  OBRAS_REFORMAS: 'Obras e Reformas',
  JARDINAGEM: 'Jardinagem e Paisagismo',
  LIMPEZA: 'Limpeza e Conservação',
  SEGURANCA: 'Segurança',
  LAZER: 'Lazer e Áreas Comuns',
  GESTAO_REUNIOES: 'Gestão e Reuniões',
  SUSTENTABILIDADE: 'Economia e Sustentabilidade',
  OUTROS: 'Outros',
}

const MISSING_LABELS: Record<string, string> = {
  condoId: 'Condomínio',
  title: 'Título',
  description: 'Descrição',
  heldIn: 'Data',
  coverImageUrl: 'Pelo menos 1 foto',
}

interface RealizationDraftCardProps {
  actionCard: SubActionCard
  actionStatus?: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FAILED' | null
  onConfirm: () => Promise<void>
  onCancel: () => Promise<void>
}

export function RealizationDraftCard({
  actionCard,
  actionStatus,
  onConfirm,
  onCancel,
}: RealizationDraftCardProps) {
  const theme = useTheme()
  const router = useRouter()
  const [busy, setBusy] = useState<'confirm' | 'cancel' | null>(null)
  const headers = authImageHeaders()

  const { draft, previewUrls, ready, missingFields, result } = actionCard
  const isConfirmed =
    actionStatus === 'CONFIRMED' || Boolean(result?.realizationId)
  const isCancelled = actionStatus === 'CANCELLED'

  const cover = previewUrls?.coverImageUrl ?? draft.coverImageUrl
  const extras = previewUrls?.fileUrls ?? draft.fileUrls ?? []
  const befores = previewUrls?.beforeFileUrls ?? draft.beforeFileUrls ?? []

  async function handleConfirm() {
    setBusy('confirm')
    try {
      await onConfirm()
    } finally {
      setBusy(null)
    }
  }

  async function handleCancel() {
    setBusy('cancel')
    try {
      await onCancel()
    } finally {
      setBusy(null)
    }
  }

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: theme.primary,
          backgroundColor: theme.surface,
        },
      ]}>
      <View style={[styles.header, { backgroundColor: theme.primaryMuted }]}>
        <Trophy color={theme.primaryText} size={14} />
        <ThemedText style={[styles.headerText, { color: theme.primaryText }]}>
          {isConfirmed
            ? 'Realização publicada'
            : isCancelled
              ? 'Rascunho descartado'
              : 'Prévia da Realização'}
        </ThemedText>
      </View>

      <View style={styles.body}>
        {cover || befores.length > 0 ? (
          <View style={styles.photosSection}>
            <ThemedText
              style={[styles.photoSummary, { color: theme.textSecondary }]}>
              {cover ? `${1 + extras.length} do Depois` : 'Sem foto do Depois'}
              {' · '}
              {befores.length > 0
                ? `${befores.length} do Antes`
                : 'Sem foto do Antes'}
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoRow}>
              {cover ? (
                <View style={styles.photoWrap}>
                  <Image
                    source={{ uri: cover, headers }}
                    style={styles.photo}
                    contentFit="cover"
                  />
                  <View style={styles.afterTag}>
                    <ThemedText style={styles.photoTagText}>CAPA</ThemedText>
                  </View>
                </View>
              ) : null}
              {extras.map((uri, i) => (
                <View key={`e-${i}`} style={styles.photoWrap}>
                  <Image
                    source={{ uri, headers }}
                    style={styles.photo}
                    contentFit="cover"
                  />
                  <View style={styles.afterTag}>
                    <ThemedText style={styles.photoTagText}>DEPOIS</ThemedText>
                  </View>
                </View>
              ))}
              {befores.map((uri, i) => (
                <View key={`b-${i}`} style={styles.photoWrap}>
                  <Image
                    source={{ uri, headers }}
                    style={styles.photo}
                    contentFit="cover"
                  />
                  <View style={styles.beforeTag}>
                    <ThemedText style={styles.photoTagText}>ANTES</ThemedText>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.metaRow}>
          {draft.condoName ? (
            <View
              style={[
                styles.pill,
                { backgroundColor: theme.backgroundElement },
              ]}>
              <Building2 color={theme.primary} size={12} />
              <ThemedText style={styles.pillText}>{draft.condoName}</ThemedText>
            </View>
          ) : null}
          {draft.topic ? (
            <View
              style={[
                styles.pill,
                { backgroundColor: theme.backgroundElement },
              ]}>
              <ThemedText style={styles.pillText}>
                {CATEGORY_LABELS[draft.topic] ?? draft.topic}
              </ThemedText>
            </View>
          ) : null}
          {draft.heldIn ? (
            <View
              style={[
                styles.pill,
                { backgroundColor: theme.backgroundElement },
              ]}>
              <Calendar color={theme.textSecondary} size={12} />
              <ThemedText style={styles.pillText}>
                {draft.heldIn.split('-').reverse().join('/')}
              </ThemedText>
            </View>
          ) : null}
          {draft.budget && draft.budget.priceCents > 0 ? (
            <View
              style={[styles.pill, { backgroundColor: theme.primaryMuted }]}>
              <DollarSign color={theme.primaryText} size={12} />
              <ThemedText
                style={[styles.pillText, { color: theme.primaryText }]}>
                R$ {(draft.budget.priceCents / 100).toFixed(2).replace('.', ',')}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <ThemedText style={styles.title}>
          {draft.title || 'Sem título ainda'}
        </ThemedText>
        {draft.description ? (
          <ThemedText
            style={[styles.description, { color: theme.textSecondary }]}>
            {draft.description}
          </ThemedText>
        ) : null}

        {!ready && !isConfirmed && !isCancelled && missingFields.length > 0 ? (
          <View style={[styles.warnBox, { borderColor: theme.warning }]}>
            <ThemedText style={styles.warnText}>
              Falta informar:{' '}
              {missingFields.map((f) => MISSING_LABELS[f] ?? f).join(', ')}
            </ThemedText>
          </View>
        ) : null}

        {isConfirmed && result?.realizationId ? (
          <Pressable
            onPress={() =>
              router.navigate({
                pathname: '/realizations/[id]',
                params: { id: result.realizationId },
              })
            }
            style={[
              styles.confirmedRow,
              { backgroundColor: theme.primaryMuted },
            ]}>
            <View style={styles.inlineRow}>
              <CheckCircle2 color={theme.primaryText} size={16} />
              <ThemedText
                style={[styles.confirmedText, { color: theme.primaryText }]}>
                Publicada com sucesso
              </ThemedText>
            </View>
            <View style={styles.inlineRow}>
              <ThemedText
                style={[styles.linkText, { color: theme.primaryText }]}>
                Abrir
              </ThemedText>
              <ExternalLink color={theme.primaryText} size={13} />
            </View>
          </Pressable>
        ) : null}

        {isCancelled ? (
          <View style={styles.inlineRow}>
            <XCircle color={theme.textSecondary} size={14} />
            <ThemedText
              style={{
                color: theme.textSecondary,
                fontSize: 12,
                lineHeight: 16,
              }}>
              Rascunho descartado.
            </ThemedText>
          </View>
        ) : null}

        {!isConfirmed && !isCancelled && ready ? (
          <View style={styles.actionsRow}>
            <Pressable
              disabled={busy !== null}
              onPress={() => void handleConfirm()}
              style={[
                styles.confirmBtn,
                { backgroundColor: theme.primary, opacity: busy ? 0.65 : 1 },
              ]}>
              {busy === 'confirm' ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <CheckCircle2 color="#FFFFFF" size={16} />
              )}
              <ThemedText style={styles.confirmBtnText}>
                Confirmar e Publicar
              </ThemedText>
            </Pressable>
            <Pressable
              disabled={busy !== null}
              onPress={() => void handleCancel()}
              style={[styles.cancelBtn, { borderColor: theme.border }]}>
              <ThemedText
                style={[styles.cancelBtnText, { color: theme.textSecondary }]}>
                Descartar
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.card,
    borderWidth: 1,
    marginTop: Spacing.two,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  headerText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    lineHeight: 16,
  },
  body: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  photosSection: {
    gap: 6,
  },
  photoSummary: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
  photoRow: {
    gap: Spacing.two,
  },
  photoWrap: {
    position: 'relative',
  },
  photo: {
    borderRadius: 10,
    height: 82,
    width: 90,
  },
  afterTag: {
    backgroundColor: 'rgba(5, 150, 105, 0.92)',
    borderRadius: 5,
    bottom: 5,
    left: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
  },
  beforeTag: {
    backgroundColor: 'rgba(217, 119, 6, 0.94)',
    borderRadius: 5,
    bottom: 5,
    left: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
  },
  photoTagText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 10,
    lineHeight: 13,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillText: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 15,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    lineHeight: 20,
  },
  description: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
  warnBox: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  warnText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  confirmedRow: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inlineRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  confirmedText: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
  linkText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: 4,
  },
  confirmBtn: {
    alignItems: 'center',
    borderRadius: Radius.control,
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 18,
  },
  cancelBtn: {
    alignItems: 'center',
    borderRadius: Radius.control,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cancelBtnText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 16,
  },
})
