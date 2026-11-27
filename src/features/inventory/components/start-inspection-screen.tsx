import { useLocalSearchParams, useRouter } from 'expo-router'
import { ChevronDown } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Banner } from '@/components/ui/banner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Screen } from '@/components/ui/screen'
import { SearchablePickerSheet } from '@/components/ui/searchable-picker-sheet'
import { StateView } from '@/components/ui/state-view'
import { TextField } from '@/components/ui/text-field'
import { Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import type { InspectionType } from '@/features/inventory/api/inventory-api'
import {
  useInventoryFormOptions,
  useStartInspection,
} from '@/features/inventory/use-inventory'
import { useTheme } from '@/hooks/use-theme'
import { errorMessage } from '@/lib/graphql/errors'

const TYPES: { value: InspectionType; label: string }[] = [
  { value: 'HANDOVER', label: 'Entrega' },
  { value: 'RETURN', label: 'Devolução' },
  { value: 'ROUTINE', label: 'Rotina' },
]

export function StartInspectionScreen() {
  const theme = useTheme()
  const router = useRouter()
  const { placeId, placeName } = useLocalSearchParams<{ placeId?: string; placeName?: string }>()
  const { user } = useSession()
  const condo = useSelectedCondo()
  const condoId = condo.selected?.id ?? null

  const options = useInventoryFormOptions(user?.id ?? null, condoId)
  const start = useStartInspection()

  const [type, setType] = useState<InspectionType>('HANDOVER')
  const [blockId, setBlockId] = useState('')
  const [unityId, setUnityId] = useState('')
  const [residentId, setResidentId] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [sendReceipt, setSendReceipt] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [blockSheet, setBlockSheet] = useState(false)
  const [unitySheet, setUnitySheet] = useState(false)
  const [residentSheet, setResidentSheet] = useState(false)

  const blocks = useMemo(() => options.data?.blocks ?? [], [options.data?.blocks])
  const allResidents = useMemo(() => options.data?.residents ?? [], [options.data?.residents])
  const selectedBlock = blocks.find((item) => item.id === blockId) ?? null
  const unities = selectedBlock?.unities ?? []
  const selectedUnity = unities.find((item) => item.id === unityId) ?? null
  const filteredResidents = useMemo(
    () =>
      allResidents.filter(
        (item) => (!blockId || item.blockId === blockId) && (!unityId || item.unityId === unityId),
      ),
    [allResidents, blockId, unityId],
  )
  const selectedResident = allResidents.find((item) => item.id === residentId) ?? null

  function selectType(next: InspectionType) {
    setType(next)
    if (next === 'ROUTINE') setSendReceipt(false)
    else setSendReceipt(true)
  }

  function selectResident(id: string) {
    setResidentId(id)
    const found = allResidents.find((item) => item.id === id)
    if (!found) return
    setBlockId(found.blockId)
    setUnityId(found.unityId)
    setRecipientName(found.name)
    setRecipientEmail(found.email)
  }

  async function handleStart() {
    if (!placeId) return
    if (
      sendReceipt &&
      (!recipientName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim()))
    ) {
      setError('Informe o nome e um e-mail válido para enviar o comprovante.')
      return
    }
    setError(null)
    try {
      const inspectionId = await start.mutateAsync({
        placeId,
        type,
        residentId: residentId || undefined,
        blockId: blockId || undefined,
        unityId: unityId || undefined,
        recipientName: recipientName.trim() || undefined,
        recipientEmail: recipientEmail.trim() || undefined,
        sendReceipt,
      })
      router.replace({ pathname: '/inventory/inspections/[id]', params: { id: inspectionId } })
    } catch (caught) {
      setError(errorMessage(caught))
    }
  }

  if (!condo.selected) return <StateView empty="Escolha um condomínio para iniciar a vistoria." />
  if (options.isPending) return <StateView loading />
  if (options.error) {
    return <StateView error={errorMessage(options.error)} onRetry={() => void options.refetch()} />
  }
  if (options.data && !options.data.canCreate) {
    return <StateView empty="Você não tem permissão para iniciar vistorias." />
  }

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {placeName ? (
            <ThemedText themeColor="textSecondary" type="small">
              Local: <ThemedText type="smallBold">{placeName}</ThemedText>. Os itens atuais do
              inventário serão congelados como referência desta vistoria.
            </ThemedText>
          ) : null}

          <View style={styles.fieldGroup}>
            <ThemedText type="smallBold">Momento da vistoria</ThemedText>
            <View style={styles.typeRow}>
              {TYPES.map((item) => {
                const selected = item.value === type
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    key={item.value}
                    onPress={() => selectType(item.value)}
                    style={[
                      styles.typeChip,
                      {
                        backgroundColor: selected ? theme.primary : theme.surface,
                        borderColor: selected ? theme.primary : theme.border,
                      },
                    ]}>
                    <ThemedText
                      style={{ color: selected ? theme.onPrimary : theme.text }}
                      type="smallBold">
                      {item.label}
                    </ThemedText>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={[styles.fieldGroup, styles.flex]}>
              <ThemedText type="smallBold">Bloco (opcional)</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => setBlockSheet(true)}
                style={[styles.pickerButton, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <ThemedText
                  numberOfLines={1}
                  themeColor={selectedBlock ? 'text' : 'textSecondary'}
                  type="small">
                  {selectedBlock?.name ?? 'Selecionar'}
                </ThemedText>
                <ChevronDown color={theme.textSecondary} size={16} />
              </Pressable>
            </View>
            <View style={[styles.fieldGroup, styles.flex]}>
              <ThemedText type="smallBold">Unidade (opcional)</ThemedText>
              <Pressable
                accessibilityRole="button"
                disabled={!blockId}
                onPress={() => setUnitySheet(true)}
                style={[
                  styles.pickerButton,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    opacity: blockId ? 1 : 0.55,
                  },
                ]}>
                <ThemedText
                  numberOfLines={1}
                  themeColor={selectedUnity ? 'text' : 'textSecondary'}
                  type="small">
                  {selectedUnity?.name ?? 'Selecionar'}
                </ThemedText>
                <ChevronDown color={theme.textSecondary} size={16} />
              </Pressable>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <ThemedText type="smallBold">Morador (opcional)</ThemedText>
            <Pressable
              accessibilityRole="button"
              onPress={() => setResidentSheet(true)}
              style={[styles.pickerButton, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <ThemedText
                numberOfLines={1}
                themeColor={selectedResident ? 'text' : 'textSecondary'}
                type="small">
                {selectedResident
                  ? `${selectedResident.name} · ${selectedResident.blockName}/${selectedResident.unityName}`
                  : 'Selecionar morador cadastrado'}
              </ThemedText>
              <ChevronDown color={theme.textSecondary} size={16} />
            </Pressable>
          </View>

          <TextField
            autoCapitalize="words"
            label="Nome de quem acompanhará"
            onChangeText={setRecipientName}
            placeholder="Nome completo"
            value={recipientName}
          />

          <TextField
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            label="E-mail para comprovante"
            onChangeText={setRecipientEmail}
            placeholder="morador@email.com"
            value={recipientEmail}
          />

          <Card style={styles.switchCard}>
            <View style={styles.switchRow}>
              <View style={styles.switchCopy}>
                <ThemedText type="smallBold">Enviar comprovante por e-mail</ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  Envia o PDF assinado após a rubrica e conclusão da vistoria.
                </ThemedText>
              </View>
              <Switch
                onValueChange={setSendReceipt}
                thumbColor="#FFFFFF"
                trackColor={{ false: theme.border, true: theme.primary }}
                value={sendReceipt}
              />
            </View>
          </Card>

          {error ? <Banner message={error} tone="danger" /> : null}

          <Button
            label="Abrir checklist"
            loading={start.isPending}
            onPress={() => void handleStart()}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <SearchablePickerSheet
        allowClear
        clearLabel="Sem bloco"
        onClear={() => {
          setBlockId('')
          setUnityId('')
          setResidentId('')
        }}
        onClose={() => setBlockSheet(false)}
        onSelect={(next) => {
          setBlockId(next)
          setUnityId('')
          setResidentId('')
        }}
        options={blocks.map((item) => ({
          value: item.id,
          label: item.name,
          subtitle: `${item.unities.length} unidade(s)`,
        }))}
        selectedValue={blockId}
        title="Selecionar bloco"
        visible={blockSheet}
      />

      <SearchablePickerSheet
        allowClear
        clearLabel="Sem unidade"
        onClear={() => {
          setUnityId('')
          setResidentId('')
        }}
        onClose={() => setUnitySheet(false)}
        onSelect={(next) => {
          setUnityId(next)
          setResidentId('')
        }}
        options={unities.map((item) => ({ value: item.id, label: item.name }))}
        selectedValue={unityId}
        title="Selecionar unidade"
        visible={unitySheet}
      />

      <SearchablePickerSheet
        allowClear
        clearLabel="Visitante / informar manualmente"
        emptyLabel="Nenhum morador cadastrado para este filtro."
        onClear={() => {
          setResidentId('')
          setRecipientName('')
          setRecipientEmail('')
        }}
        onClose={() => setResidentSheet(false)}
        onSelect={selectResident}
        options={filteredResidents.map((item) => ({
          value: item.id,
          label: item.name,
          subtitle: `${item.blockName} · Unid. ${item.unityName} · ${item.email}`,
        }))}
        placeholder="Buscar morador…"
        selectedValue={residentId}
        title="Selecionar morador"
        visible={residentSheet}
      />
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
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  typeChip: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  twoCol: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  pickerButton: {
    alignItems: 'center',
    borderRadius: Radius.control,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 50,
    paddingHorizontal: Spacing.three,
  },
  switchCard: {
    padding: Spacing.three,
  },
  switchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  switchCopy: {
    flex: 1,
    gap: Spacing.half,
  },
})
