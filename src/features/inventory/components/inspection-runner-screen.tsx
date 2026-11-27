import { Image } from 'expo-image'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams, useRouter } from 'expo-router'
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Minus,
  Plus,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react-native'
import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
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
import { Badge } from '@/components/ui/badge'
import { Banner } from '@/components/ui/banner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FilterChips } from '@/components/ui/filter-chips'
import { PhotoGrid } from '@/components/ui/photo-grid'
import { PhotoPicker } from '@/components/ui/photo-picker'
import { PhotoViewer } from '@/components/ui/photo-viewer'
import { Screen } from '@/components/ui/screen'
import { StateView } from '@/components/ui/state-view'
import { Stepper } from '@/components/ui/stepper'
import { TextField } from '@/components/ui/text-field'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import {
  INSPECTION_TYPE_LABELS,
  ISSUE_TYPE_LABELS,
  SIGNOFF_STATEMENT,
  type InspectionItem,
  type IssueType,
} from '@/features/inventory/api/inventory-api'
import {
  evidenceImageUrl,
  signatureImageUrl,
} from '@/features/inventory/api/inventory-media'
import {
  SignaturePad,
  type SignatureSnapshot,
} from '@/features/inventory/components/signature-pad'
import {
  useInspectionRunner,
  useInventoryInspection,
} from '@/features/inventory/use-inventory'
import { useTheme } from '@/hooks/use-theme'
import { formatWhen } from '@/lib/format-date'
import { errorMessage } from '@/lib/graphql/errors'
import { authImageHeaders } from '@/lib/rest-client'

const STEPS = ['Conferência', 'Rubrica', 'Concluída']
const ISSUE_TYPES: IssueType[] = ['MISSING', 'DAMAGED', 'DIRTY', 'OTHER']
const MAX_EVIDENCE = 3

type ItemFilter = 'ALL' | 'PENDING' | 'ISSUES'

export function InspectionRunnerScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { user } = useSession()
  const query = useInventoryInspection(user?.id ?? null, id ?? null)
  const inspection = query.data
  const runner = useInspectionRunner(inspection)

  const [filter, setFilter] = useState<ItemFilter>('ALL')
  const [search, setSearch] = useState('')
  const [editingItem, setEditingItem] = useState<InspectionItem | null>(null)
  const [issueType, setIssueType] = useState<IssueType>('MISSING')
  const [quantity, setQuantity] = useState(0)
  const [observation, setObservation] = useState('')
  const [newPhotos, setNewPhotos] = useState<string[]>([])
  const [sheetError, setSheetError] = useState<string | null>(null)

  const [signerNameDraft, setSignerNameDraft] = useState<string | null>(null)
  const [signature, setSignature] = useState<SignatureSnapshot | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [viewerUri, setViewerUri] = useState<string | null>(null)

  const signerName =
    signerNameDraft ?? inspection?.recipientName ?? inspection?.residentName ?? ''

  const items = useMemo(() => inspection?.items ?? [], [inspection?.items])
  const reviewed = items.filter((item) => item.result !== 'PENDING').length
  const pending = items.length - reviewed
  const issueItems = useMemo(
    () => items.filter((item) => item.result === 'NONCONFORMING'),
    [items],
  )
  const progress = items.length > 0 ? Math.round((reviewed / items.length) * 100) : 0

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q)) return false
      if (filter === 'PENDING') return item.result === 'PENDING'
      if (filter === 'ISSUES') return item.result === 'NONCONFORMING'
      return true
    })
  }, [items, search, filter])

  function openNonconformity(item: InspectionItem) {
    const nextIssue: IssueType = item.issueType ?? 'MISSING'
    const initialQty =
      nextIssue === 'MISSING'
        ? (item.observedQuantity ?? Math.max(0, item.expectedQuantity - 1))
        : (item.affectedQuantity ?? Math.min(1, item.expectedQuantity))
    setEditingItem(item)
    setIssueType(nextIssue)
    setQuantity(initialQty)
    setObservation(item.observation ?? '')
    setNewPhotos([])
    setSheetError(null)
  }

  function switchIssueType(next: IssueType) {
    if (!editingItem) return
    setIssueType(next)
    if (next === 'MISSING') {
      setQuantity((current) => Math.max(0, Math.min(editingItem.expectedQuantity, current)))
    } else {
      setQuantity((current) => Math.max(1, Math.min(editingItem.expectedQuantity, current || 1)))
    }
  }

  async function markConforming(item: InspectionItem) {
    if (Platform.OS === 'ios') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    try {
      await runner.saveItem({ itemId: item.id, result: 'CONFORMING' })
    } catch {
      // Erro exibido no banner do runner.
    }
  }

  async function saveNonconformity() {
    if (!editingItem) return
    const cleanObs = observation.trim()
    if (!cleanObs) {
      setSheetError('Descreva o que foi encontrado.')
      return
    }
    const min = issueType === 'MISSING' ? 0 : 1
    const max = editingItem.expectedQuantity
    if (quantity < min || quantity > max) {
      setSheetError(
        issueType === 'MISSING'
          ? `Quantidade encontrada deve ficar entre ${min} e ${max}.`
          : `Quantidade afetada deve ficar entre ${min} e ${max}.`,
      )
      return
    }
    setSheetError(null)
    try {
      await runner.saveItem({
        itemId: editingItem.id,
        result: 'NONCONFORMING',
        issueType,
        ...(issueType === 'MISSING'
          ? { observedQuantity: quantity }
          : { affectedQuantity: quantity }),
        observation: cleanObs,
        photoUris: newPhotos,
      })
      setEditingItem(null)
      setNewPhotos([])
    } catch (caught) {
      setSheetError(errorMessage(caught))
    }
  }

  async function submitSignoff() {
    if (!signerName.trim() || !signature) return
    try {
      const pngBytes = signature.toPngBytes()
      await runner.sign(signerName.trim(), pngBytes)
      setSignature(null)
    } catch {
      // Erro exibido no banner do runner.
    }
  }

  if (query.isPending) return <StateView loading />
  if (query.error) {
    return <StateView error={errorMessage(query.error)} onRetry={() => void query.refetch()} />
  }
  if (!inspection) return <StateView empty="Vistoria não encontrada." />

  const currentStep =
    inspection.status === 'COMPLETED' ? 2 : inspection.status === 'AWAITING_SIGNATURE' ? 1 : 0
  const imageHeaders = authImageHeaders()
  const editable =
    inspection.canUpdate &&
    (inspection.status === 'DRAFT' || inspection.status === 'IN_PROGRESS')
  const address = [inspection.blockName, inspection.unityName ? `Unid. ${inspection.unityName}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <View style={[styles.stepperBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Stepper current={currentStep} steps={STEPS} />
      </View>

      {runner.conflict ? (
        <Banner
          actionLabel="Recarregar"
          message="Esta vistoria foi alterada em outro dispositivo."
          onAction={() => {
            runner.clearConflict()
            void query.refetch()
          }}
          tone="danger"
        />
      ) : runner.lastError ? (
        <Banner message={runner.lastError} tone="danger" />
      ) : null}

      {currentStep === 0 ? (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={query.isRefetching}
                tintColor={theme.primary}
                onRefresh={() => void query.refetch()}
              />
            }>
            <Card style={styles.progressCard}>
              <View style={styles.progressTop}>
                <View style={styles.flex}>
                  <ThemedText type="smallBold">{inspection.placeName}</ThemedText>
                  <ThemedText themeColor="textSecondary" type="small">
                    {INSPECTION_TYPE_LABELS[inspection.type]}
                    {address ? ` · ${address}` : ''} · {reviewed}/{items.length} conferidos ({progress}%)
                  </ThemedText>
                </View>
                {issueItems.length > 0 ? (
                  <Badge label={`${issueItems.length} ocorr.`} tone="warning" />
                ) : null}
              </View>
              <View style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: theme.primary, width: `${progress}%` },
                  ]}
                />
              </View>
            </Card>

            <View style={styles.searchWrap}>
              <TextField
                autoCapitalize="none"
                autoCorrect={false}
                label="Buscar item"
                leading={<Search color={theme.textSecondary} size={18} />}
                onChangeText={setSearch}
                placeholder="Nome do equipamento ou móvel…"
                value={search}
              />
              {search ? (
                <Pressable
                  accessibilityLabel="Limpar busca"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setSearch('')}
                  style={styles.clearButton}>
                  <X color={theme.textSecondary} size={18} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.filterWrap}>
              <FilterChips
                onChange={setFilter}
                options={[
                  { value: 'ALL', label: 'Todos', count: items.length },
                  { value: 'PENDING', label: 'Pendentes', count: pending },
                  { value: 'ISSUES', label: 'Não conformes', count: issueItems.length },
                ]}
                value={filter}
              />
            </View>

            {filteredItems.map((item) => {
              const savingThis = Boolean(runner.savingItemIds[item.id])
              const conforming = item.result === 'CONFORMING'
              const nonconforming = item.result === 'NONCONFORMING'
              return (
                <Card
                  key={item.id}
                  style={[
                    styles.itemCard,
                    conforming
                      ? { borderColor: theme.success, borderWidth: 1 }
                      : nonconforming
                        ? { borderColor: theme.warning, borderWidth: 1.5 }
                        : null,
                  ]}>
                  <View style={styles.itemHeader}>
                    <View style={styles.flex}>
                      <ThemedText type="smallBold">{item.name}</ThemedText>
                      <ThemedText themeColor="textSecondary" type="small">
                        Previsto: <ThemedText type="smallBold">{item.expectedQuantity}</ThemedText>
                      </ThemedText>
                    </View>
                    {savingThis ? (
                      <ActivityIndicator color={theme.primary} size="small" />
                    ) : conforming ? (
                      <Badge label="Conforme" tone="success" />
                    ) : nonconforming ? (
                      <Badge label="Não conforme" tone="warning" />
                    ) : null}
                  </View>

                  {nonconforming ? (
                    <View style={[styles.issueSummary, { backgroundColor: `${theme.warning}1A` }]}>
                      <ThemedText type="smallBold">
                        {item.issueType ? ISSUE_TYPE_LABELS[item.issueType] : 'Não conformidade'}
                        {item.issueType === 'MISSING' && item.observedQuantity != null
                          ? ` · Encontrado: ${item.observedQuantity}/${item.expectedQuantity}`
                          : item.affectedQuantity != null
                            ? ` · Afetados: ${item.affectedQuantity}`
                            : ''}
                      </ThemedText>
                      {item.observation ? (
                        <ThemedText themeColor="textSecondary" type="small">
                          {item.observation}
                        </ThemedText>
                      ) : null}
                      {item.evidence.length > 0 ? (
                        <PhotoGrid
                          photos={item.evidence.map((ev) => {
                            const uri = evidenceImageUrl(ev.id)
                            return {
                              key: ev.id,
                              uri,
                              headers: imageHeaders,
                              onPress: () => setViewerUri(uri),
                            }
                          })}
                        />
                      ) : null}
                    </View>
                  ) : null}

                  {editable ? (
                    <View style={styles.itemActions}>
                      <Button
                        disabled={savingThis}
                        icon={Check}
                        label="Conforme"
                        onPress={() => void markConforming(item)}
                        style={styles.flex}
                        variant={conforming ? 'primary' : 'tonal'}
                      />
                      <Button
                        disabled={savingThis}
                        icon={TriangleAlert}
                        label={nonconforming ? 'Editar ocorr.' : 'Não conforme'}
                        onPress={() => openNonconformity(item)}
                        style={styles.flex}
                        variant={nonconforming ? 'danger' : 'ghost'}
                      />
                    </View>
                  ) : null}
                </Card>
              )
            })}
          </ScrollView>

          {editable ? (
            <View
              style={[
                styles.footer,
                { backgroundColor: theme.surface, borderTopColor: theme.border },
              ]}>
              <Button
                disabled={pending > 0 || runner.busy}
                label={
                  pending > 0
                    ? `Faltam ${pending} ${pending === 1 ? 'item' : 'itens'}`
                    : 'Avançar para rubrica'
                }
                loading={runner.advancing}
                onPress={() => void runner.requestSignoff().catch(() => undefined)}
              />
            </View>
          ) : null}
        </>
      ) : null}

      {currentStep === 1 ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={!drawing}>
            <Card style={styles.card}>
              <ClipboardCheck color={theme.primary} size={32} />
              <ThemedText style={styles.heading}>Ciência e rubrica</ThemedText>
              <ThemedText themeColor="textSecondary" type="small">
                {SIGNOFF_STATEMENT}
              </ThemedText>
              <View style={[styles.summaryBox, { backgroundColor: theme.backgroundElement }]}>
                <ThemedText type="smallBold">{inspection.placeName}</ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  {items.length} itens conferidos · {issueItems.length} não conformidade(s)
                </ThemedText>
              </View>
            </Card>

            {issueItems.length > 0 ? (
              <Card style={[styles.card, { borderColor: theme.warning, borderWidth: 1 }]}>
                <ThemedText type="smallBold">Não conformidades registradas</ThemedText>
                {issueItems.map((item) => (
                  <View key={item.id} style={styles.recapRow}>
                    <ThemedText type="smallBold">{item.name}</ThemedText>
                    <ThemedText themeColor="textSecondary" type="small">
                      {item.issueType ? ISSUE_TYPE_LABELS[item.issueType] : ''}
                      {item.observation ? ` — ${item.observation}` : ''}
                    </ThemedText>
                  </View>
                ))}
              </Card>
            ) : null}

            <TextField
              autoCapitalize="words"
              label="Nome completo de quem acompanhou"
              onChangeText={setSignerNameDraft}
              placeholder={inspection.residentName ?? 'Nome completo'}
              value={signerName}
            />

            <View style={styles.fieldGroup}>
              <ThemedText type="smallBold">Rubrica</ThemedText>
              <SignaturePad
                disabled={runner.signing || !inspection.canUpdate}
                onChange={setSignature}
                onDrawingChange={setDrawing}
              />
            </View>

            {inspection.canUpdate ? (
              <Button
                disabled={!signature || !signerName.trim() || runner.signing}
                label="Concordar e concluir vistoria"
                loading={runner.signing}
                onPress={() => void submitSignoff()}
              />
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : null}

      {currentStep === 2 ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.completedCard}>
            <CheckCircle2 color={theme.success} size={48} />
            <ThemedText style={styles.heading}>Vistoria concluída</ThemedText>
            <ThemedText themeColor="textSecondary">
              {inspection.placeName} · {INSPECTION_TYPE_LABELS[inspection.type]}
            </ThemedText>
            <View style={[styles.metricsRow, { backgroundColor: theme.backgroundElement }]}>
              <View style={styles.metricCell}>
                <ThemedText style={styles.metricValue}>{items.length}</ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  Itens
                </ThemedText>
              </View>
              <View style={styles.metricCell}>
                <ThemedText style={[styles.metricValue, { color: theme.success }]}>
                  {items.length - issueItems.length}
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  Conformes
                </ThemedText>
              </View>
              <View style={styles.metricCell}>
                <ThemedText style={[styles.metricValue, { color: theme.warning }]}>
                  {issueItems.length}
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  Ocorrências
                </ThemedText>
              </View>
            </View>
            {inspection.signature ? (
              <View style={styles.signaturePreviewWrap}>
                <ThemedText themeColor="textSecondary" type="small">
                  Rubricado por <ThemedText type="smallBold">{inspection.signature.signerName}</ThemedText>{' '}
                  em {formatWhen(inspection.signature.signedAt) ?? '—'}
                </ThemedText>
                <Image
                  contentFit="contain"
                  source={{
                    uri: signatureImageUrl(inspection.id),
                    headers: imageHeaders,
                  }}
                  style={[styles.signatureImage, { borderColor: theme.border }]}
                />
              </View>
            ) : null}
            {inspection.sendReceipt && inspection.recipientEmail ? (
              <ThemedText themeColor="textSecondary" type="small">
                Comprovante PDF enviado para {inspection.recipientEmail}
              </ThemedText>
            ) : null}
          </Card>

          {issueItems.length > 0 ? (
            <Card style={styles.card}>
              <ThemedText type="smallBold">Não conformidades ({issueItems.length})</ThemedText>
              {issueItems.map((item) => (
                <View key={item.id} style={styles.recapRow}>
                  <ThemedText type="smallBold">{item.name}</ThemedText>
                  <ThemedText themeColor="textSecondary" type="small">
                    {item.issueType ? ISSUE_TYPE_LABELS[item.issueType] : ''}
                    {item.observation ? ` — ${item.observation}` : ''}
                  </ThemedText>
                  {item.evidence.length > 0 ? (
                    <PhotoGrid
                      photos={item.evidence.map((ev) => {
                        const uri = evidenceImageUrl(ev.id)
                        return {
                          key: ev.id,
                          uri,
                          headers: imageHeaders,
                          onPress: () => setViewerUri(uri),
                        }
                      })}
                    />
                  ) : null}
                </View>
              ))}
            </Card>
          ) : null}

          <Button label="Voltar às vistorias" onPress={() => router.back()} variant="tonal" />
        </ScrollView>
      ) : null}

      <Modal
        animationType="slide"
        onRequestClose={() => setEditingItem(null)}
        transparent
        visible={Boolean(editingItem)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}>
          <Pressable onPress={() => setEditingItem(null)} style={styles.backdrop} />
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <ScrollView contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled">
              <View style={styles.sheetHeader}>
                <ThemedText style={styles.sheetTitle}>{editingItem?.name}</ThemedText>
                <Pressable hitSlop={8} onPress={() => setEditingItem(null)}>
                  <X color={theme.textSecondary} size={22} />
                </Pressable>
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">O que aconteceu?</ThemedText>
                <View style={styles.issueChips}>
                  {ISSUE_TYPES.map((option) => {
                    const selected = option === issueType
                    return (
                      <Pressable
                        key={option}
                        onPress={() => switchIssueType(option)}
                        style={[
                          styles.issueChip,
                          {
                            backgroundColor: selected ? theme.primary : theme.backgroundElement,
                            borderColor: selected ? theme.primary : theme.border,
                          },
                        ]}>
                        <ThemedText
                          style={{ color: selected ? theme.onPrimary : theme.text }}
                          type="smallBold">
                          {ISSUE_TYPE_LABELS[option]}
                        </ThemedText>
                      </Pressable>
                    )
                  })}
                </View>
              </View>

              {editingItem ? (
                <View style={styles.fieldGroup}>
                  <ThemedText type="smallBold">
                    {issueType === 'MISSING'
                      ? `Quantidade encontrada (previsto: ${editingItem.expectedQuantity})`
                      : `Quantidade afetada (máx: ${editingItem.expectedQuantity})`}
                  </ThemedText>
                  <View style={styles.counterRow}>
                    <Pressable
                      accessibilityLabel="Diminuir quantidade"
                      accessibilityRole="button"
                      onPress={() =>
                        setQuantity((current) =>
                          Math.max(issueType === 'MISSING' ? 0 : 1, current - 1),
                        )
                      }
                      style={[styles.counterButton, { borderColor: theme.border }]}>
                      <Minus color={theme.text} size={20} />
                    </Pressable>
                    <ThemedText style={styles.counterValue}>{quantity}</ThemedText>
                    <Pressable
                      accessibilityLabel="Aumentar quantidade"
                      accessibilityRole="button"
                      onPress={() =>
                        setQuantity((current) =>
                          Math.min(editingItem.expectedQuantity, current + 1),
                        )
                      }
                      style={[styles.counterButton, { borderColor: theme.border }]}>
                      <Plus color={theme.text} size={20} />
                    </Pressable>
                  </View>
                </View>
              ) : null}

              <TextField
                label="Observação obrigatória"
                multiline
                onChangeText={setObservation}
                placeholder="Ex.: duas cadeiras com o encosto quebrado"
                style={styles.obsInput}
                value={observation}
              />

              {editingItem ? (
                <PhotoPicker
                  hint="Opcional · até 3 fotos por item"
                  label="Fotos da ocorrência"
                  maxCount={Math.max(0, MAX_EVIDENCE - editingItem.evidence.length)}
                  onChange={setNewPhotos}
                  uris={newPhotos}
                />
              ) : null}

              {sheetError ? <Banner message={sheetError} tone="danger" /> : null}

              <Button
                label="Salvar não conformidade"
                loading={Boolean(editingItem && runner.savingItemIds[editingItem.id])}
                onPress={() => void saveNonconformity()}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <PhotoViewer headers={imageHeaders} onClose={() => setViewerUri(null)} uri={viewerUri} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stepperBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  content: {
    gap: Spacing.three,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },
  progressCard: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  progressTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  progressTrack: {
    borderRadius: Radius.pill,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: Radius.pill,
    height: 8,
  },
  searchWrap: {
    position: 'relative',
  },
  clearButton: {
    alignItems: 'center',
    bottom: 0,
    height: 52,
    justifyContent: 'center',
    position: 'absolute',
    right: Spacing.two,
    width: 40,
  },
  filterWrap: {
    marginHorizontal: -Spacing.three,
  },
  itemCard: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  itemHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  issueSummary: {
    borderRadius: Radius.control,
    gap: Spacing.two,
    padding: Spacing.two,
  },
  itemActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
  },
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  heading: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    lineHeight: 28,
  },
  summaryBox: {
    borderRadius: Radius.control,
    gap: Spacing.half,
    padding: Spacing.three,
  },
  recapRow: {
    gap: Spacing.one,
    paddingTop: Spacing.one,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  completedCard: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
  },
  metricsRow: {
    borderRadius: Radius.card,
    flexDirection: 'row',
    marginTop: Spacing.two,
    padding: Spacing.three,
    width: '100%',
  },
  metricCell: {
    alignItems: 'center',
    flex: 1,
    gap: Spacing.half,
  },
  metricValue: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    lineHeight: 28,
  },
  signaturePreviewWrap: {
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.two,
    width: '100%',
  },
  signatureImage: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.control,
    borderWidth: 1,
    height: 120,
    width: '100%',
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
    maxHeight: '88%',
  },
  sheetContent: {
    gap: Spacing.three,
    padding: Spacing.four,
    paddingBottom: Spacing.five,
  },
  sheetHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
  },
  issueChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  issueChip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  counterRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  counterButton: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  counterValue: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    lineHeight: 28,
    minWidth: 40,
    textAlign: 'center',
  },
  obsInput: {
    minHeight: 92,
    textAlignVertical: 'top',
  },
})
