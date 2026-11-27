import { zodResolver } from '@hookform/resolvers/zod'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { CheckCircle2, ChevronDown, MailCheck, MailWarning, UserRound } from 'lucide-react-native'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Banner } from '@/components/ui/banner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PhotoPicker } from '@/components/ui/photo-picker'
import { Screen } from '@/components/ui/screen'
import { SearchablePickerSheet } from '@/components/ui/searchable-picker-sheet'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import type { CreatedPackageSummary } from '@/features/packages/api/packages-api'
import {
  registerPackageSchema,
  type RegisterPackageValues,
} from '@/features/packages/register-package-schema'
import {
  usePackage,
  usePackageActions,
  usePackageFormOptions,
} from '@/features/packages/use-packages'
import { useTheme } from '@/hooks/use-theme'
import { errorMessage } from '@/lib/graphql/errors'

export function NewPackageScreen() {
  const theme = useTheme()
  const router = useRouter()
  const params = useLocalSearchParams<{ deriveFrom?: string }>()
  const deriveFromId = typeof params.deriveFrom === 'string' && params.deriveFrom ? params.deriveFrom : null
  const { user } = useSession()
  const condo = useSelectedCondo()
  const condoId = condo.selected?.id ?? null

  const options = usePackageFormOptions(user?.id ?? null, condoId)
  const original = usePackage(user?.id ?? null, deriveFromId)
  const actions = usePackageActions(condoId)

  const [photos, setPhotos] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [blockSheetOpen, setBlockSheetOpen] = useState(false)
  const [unitySheetOpen, setUnitySheetOpen] = useState(false)
  const [created, setCreated] = useState<CreatedPackageSummary | null>(null)
  const seededRef = useRef<string | null>(null)

  const form = useForm<RegisterPackageValues>({
    resolver: zodResolver(registerPackageSchema),
    defaultValues: {
      blockId: '',
      unityId: '',
      recipientName: '',
      recipientEmail: '',
    },
  })

  const blockId = useWatch({ control: form.control, name: 'blockId' })
  const unityId = useWatch({ control: form.control, name: 'unityId' })
  const blocks = useMemo(() => options.data?.blocks ?? [], [options.data?.blocks])
  const residents = useMemo(() => options.data?.residents ?? [], [options.data?.residents])

  useEffect(() => {
    if (!deriveFromId && blocks.length === 1 && !blockId) {
      form.setValue('blockId', blocks[0].id)
    }
  }, [blocks, blockId, deriveFromId, form])

  useEffect(() => {
    if (deriveFromId && original.data && seededRef.current !== deriveFromId) {
      seededRef.current = deriveFromId
      form.reset({
        blockId: original.data.blockId,
        unityId: original.data.unityId,
        recipientName: original.data.recipientName,
        recipientEmail: original.data.recipientEmail,
      })
    }
  }, [deriveFromId, original.data, form])

  const selectedBlock = blocks.find((item) => item.id === blockId) ?? null
  const unities = selectedBlock?.unities ?? []
  const selectedUnity = unities.find((item) => item.id === unityId) ?? null

  const unitResidents = useMemo(
    () =>
      blockId && unityId
        ? residents.filter((item) => item.blockId === blockId && item.unityId === unityId)
        : [],
    [residents, blockId, unityId],
  )

  function selectResident(resident: { name: string; email: string }) {
    form.setValue('recipientName', resident.name, { shouldValidate: true })
    form.setValue('recipientEmail', resident.email, { shouldValidate: true })
  }

  function resetForNext() {
    setCreated(null)
    setPhotos([])
    setError(null)
    form.reset({
      blockId: blocks.length === 1 ? blocks[0].id : '',
      unityId: '',
      recipientName: '',
      recipientEmail: '',
    })
  }

  async function submit(values: RegisterPackageValues) {
    setError(null)
    try {
      const result = deriveFromId
        ? await actions.derive({
            originalPackageId: deriveFromId,
            blockId: values.blockId,
            unityId: values.unityId,
            recipientName: values.recipientName,
            recipientEmail: values.recipientEmail,
          })
        : await actions.register({
            blockId: values.blockId,
            unityId: values.unityId,
            recipientName: values.recipientName,
            recipientEmail: values.recipientEmail,
            photoUris: photos,
          })
      if (Platform.OS === 'ios') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      setCreated(result)
    } catch (caught) {
      setError(errorMessage(caught))
    }
  }

  if (!condo.selected) return <StateView empty="Escolha um condomínio para registrar encomendas." />
  if (options.isPending || (deriveFromId && original.isPending)) return <StateView loading />
  if (options.error) {
    return <StateView error={errorMessage(options.error)} onRetry={() => void options.refetch()} />
  }
  if (options.data && !options.data.canCreate) {
    return <StateView empty="Você não tem permissão para registrar encomendas." />
  }

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {deriveFromId ? (
            <Banner
              message="Novo registro vinculado à encomenda cancelada. As fotos originais serão preservadas."
              tone="neutral"
            />
          ) : null}

          <View style={styles.fieldGroup}>
            <ThemedText type="smallBold">Bloco</ThemedText>
            <Pressable
              accessibilityLabel="Selecionar bloco"
              accessibilityRole="button"
              onPress={() => setBlockSheetOpen(true)}
              style={[
                styles.pickerButton,
                {
                  backgroundColor: theme.surface,
                  borderColor: form.formState.errors.blockId ? theme.danger : theme.border,
                },
              ]}>
              <ThemedText
                themeColor={selectedBlock ? 'text' : 'textSecondary'}
                type={selectedBlock ? 'smallBold' : 'default'}>
                {selectedBlock?.name ?? 'Selecione o bloco'}
              </ThemedText>
              <ChevronDown color={theme.textSecondary} size={18} />
            </Pressable>
            {form.formState.errors.blockId ? (
              <ThemedText themeColor="danger" type="small">
                {form.formState.errors.blockId.message}
              </ThemedText>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <ThemedText type="smallBold">Unidade</ThemedText>
            <Pressable
              accessibilityLabel="Selecionar unidade"
              accessibilityRole="button"
              disabled={!blockId}
              onPress={() => setUnitySheetOpen(true)}
              style={[
                styles.pickerButton,
                {
                  backgroundColor: theme.surface,
                  borderColor: form.formState.errors.unityId ? theme.danger : theme.border,
                  opacity: blockId ? 1 : 0.55,
                },
              ]}>
              <ThemedText
                themeColor={selectedUnity ? 'text' : 'textSecondary'}
                type={selectedUnity ? 'smallBold' : 'default'}>
                {selectedUnity?.name ?? (blockId ? 'Selecione a unidade' : 'Escolha o bloco primeiro')}
              </ThemedText>
              <ChevronDown color={theme.textSecondary} size={18} />
            </Pressable>
            {form.formState.errors.unityId ? (
              <ThemedText themeColor="danger" type="small">
                {form.formState.errors.unityId.message}
              </ThemedText>
            ) : null}
          </View>

          {unitResidents.length > 0 ? (
            <View style={styles.fieldGroup}>
              <ThemedText themeColor="textSecondary" type="smallBold">
                Moradores da unidade (toque para preencher)
              </ThemedText>
              <View style={styles.residentChips}>
                {unitResidents.map((resident) => (
                  <Pressable
                    accessibilityLabel={`Preencher com ${resident.name}`}
                    accessibilityRole="button"
                    key={resident.id}
                    onPress={() => selectResident(resident)}
                    style={({ pressed }) => [
                      styles.residentChip,
                      {
                        backgroundColor: theme.primaryMuted,
                        borderColor: theme.primary,
                        opacity: pressed ? 0.75 : 1,
                      },
                    ]}>
                    <UserRound color={theme.primary} size={14} />
                    <ThemedText style={{ color: theme.primaryText }} type="smallBold">
                      {resident.name}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <Controller
            control={form.control}
            name="recipientName"
            render={({ field, fieldState }) => (
              <TextField
                autoCapitalize="words"
                error={fieldState.error?.message}
                label="Destinatário"
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder="Nome de quem receberá"
                value={field.value}
              />
            )}
          />

          <Controller
            control={form.control}
            name="recipientEmail"
            render={({ field, fieldState }) => (
              <TextField
                autoCapitalize="none"
                autoCorrect={false}
                error={fieldState.error?.message}
                keyboardType="email-address"
                label="E-mail do destinatário"
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder="morador@email.com"
                value={field.value}
              />
            )}
          />

          {!deriveFromId ? (
            <PhotoPicker
              hint="Opcional · fotografe a caixa ou a etiqueta para identificação"
              label="Fotos da encomenda"
              maxCount={3}
              onChange={setPhotos}
              uris={photos}
            />
          ) : null}

          {error ? <Banner message={error} tone="danger" /> : null}

          <Button
            label={deriveFromId ? 'Criar registro relacionado' : 'Salvar encomenda'}
            loading={actions.busy}
            onPress={() => void form.handleSubmit(submit)()}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <SearchablePickerSheet
        emptyLabel="Nenhum bloco cadastrado neste condomínio."
        onClose={() => setBlockSheetOpen(false)}
        onSelect={(nextBlockId) => {
          form.setValue('blockId', nextBlockId, { shouldValidate: true })
          form.setValue('unityId', '')
        }}
        options={blocks.map((item) => ({
          value: item.id,
          label: item.name,
          subtitle: `${item.unities.length} unidade(s)`,
        }))}
        placeholder="Buscar bloco…"
        selectedValue={blockId}
        title="Selecionar bloco"
        visible={blockSheetOpen}
      />

      <SearchablePickerSheet
        emptyLabel="Nenhuma unidade cadastrada neste bloco."
        onClose={() => setUnitySheetOpen(false)}
        onSelect={(nextUnityId) => {
          form.setValue('unityId', nextUnityId, { shouldValidate: true })
          const matching = residents.filter(
            (item) => item.blockId === blockId && item.unityId === nextUnityId,
          )
          if (matching.length === 1) {
            selectResident(matching[0])
          }
        }}
        options={unities.map((item) => ({ value: item.id, label: item.name }))}
        placeholder="Buscar número da unidade…"
        selectedValue={unityId}
        title="Selecionar unidade"
        visible={unitySheetOpen}
      />

      <Modal animationType="fade" onRequestClose={() => router.back()} transparent visible={Boolean(created)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.successCard}>
            <CheckCircle2 color={theme.success} size={44} />
            <ThemedText style={styles.successTitle}>Encomenda registrada!</ThemedText>
            <ThemedText themeColor="textSecondary" type="small">
              Anote o código abaixo na embalagem:
            </ThemedText>
            <View style={[styles.codeBox, { backgroundColor: theme.primaryMuted, borderColor: theme.primary }]}>
              <ThemedText style={[styles.bigCode, { color: theme.primary }]}>
                {created?.code}
              </ThemedText>
            </View>
            <ThemedText style={styles.recipientSummary} type="smallBold">
              {created?.recipientName}
            </ThemedText>
            <View style={styles.emailStatusRow}>
              {created?.emailStatus === 'FAILED' ? (
                <>
                  <MailWarning color={theme.danger} size={16} />
                  <ThemedText themeColor="danger" type="small">
                    Salva, mas houve falha no envio do e-mail.
                  </ThemedText>
                </>
              ) : (
                <>
                  <MailCheck color={theme.success} size={16} />
                  <ThemedText themeColor="textSecondary" type="small">
                    Aviso enviado para {created?.recipientEmail}
                  </ThemedText>
                </>
              )}
            </View>
            <View style={styles.successActions}>
              {!deriveFromId ? (
                <Button label="Registrar outra encomenda" onPress={resetForNext} />
              ) : null}
              <Button
                label="Ver encomenda"
                onPress={() => {
                  const id = created?.id
                  setCreated(null)
                  if (id) router.replace({ pathname: '/packages/[id]', params: { id } })
                  else router.back()
                }}
                variant={deriveFromId ? 'primary' : 'tonal'}
              />
              <Button
                label="Voltar à lista"
                onPress={() => {
                  setCreated(null)
                  router.back()
                }}
                variant="ghost"
              />
            </View>
          </Card>
        </View>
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
  fieldGroup: {
    gap: Spacing.one,
  },
  pickerButton: {
    alignItems: 'center',
    borderRadius: Radius.control,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: Spacing.three,
  },
  residentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  residentChip: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: '#00000088',
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  successCard: {
    alignItems: 'center',
    gap: Spacing.two,
    maxWidth: 420,
    padding: Spacing.four,
    width: '100%',
  },
  successTitle: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    lineHeight: 28,
  },
  codeBox: {
    alignItems: 'center',
    borderRadius: Radius.card,
    borderWidth: 1.5,
    marginVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    width: '100%',
  },
  bigCode: {
    fontFamily: Fonts.mono,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: 6,
    lineHeight: 42,
    textAlign: 'center',
  },
  recipientSummary: {
    textAlign: 'center',
  },
  emailStatusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
    justifyContent: 'center',
  },
  successActions: {
    gap: Spacing.two,
    marginTop: Spacing.two,
    width: '100%',
  },
})
