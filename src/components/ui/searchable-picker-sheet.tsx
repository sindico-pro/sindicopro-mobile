import { Check, Search, X } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'

export type PickerOption = {
  value: string
  label: string
  subtitle?: string
}

type SearchablePickerSheetProps = {
  visible: boolean
  title: string
  options: PickerOption[]
  selectedValue?: string | null
  placeholder?: string
  emptyLabel?: string
  allowClear?: boolean
  clearLabel?: string
  onSelect: (value: string) => void
  onClear?: () => void
  onClose: () => void
}

function fold(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function SearchablePickerSheet({
  visible,
  title,
  options,
  selectedValue,
  placeholder = 'Buscar…',
  emptyLabel = 'Nenhuma opção encontrada.',
  allowClear = false,
  clearLabel = 'Limpar seleção',
  onSelect,
  onClear,
  onClose,
}: SearchablePickerSheetProps) {
  const theme = useTheme()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const clean = fold(query.trim())
    if (!clean) return options
    return options.filter((option) =>
      fold(`${option.label} ${option.subtitle ?? ''}`).includes(clean),
    )
  }, [options, query])

  function close() {
    setQuery('')
    onClose()
  }

  return (
    <Modal animationType="slide" onRequestClose={close} transparent visible={visible}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalWrap}>
        <Pressable accessibilityLabel="Fechar" onPress={close} style={styles.backdrop} />
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>{title}</ThemedText>
            <Pressable accessibilityLabel="Fechar" accessibilityRole="button" hitSlop={8} onPress={close}>
              <X color={theme.textSecondary} size={22} />
            </Pressable>
          </View>
          <TextField
            autoCapitalize="none"
            autoCorrect={false}
            label="Filtrar"
            leading={<Search color={theme.textSecondary} size={18} />}
            onChangeText={setQuery}
            placeholder={placeholder}
            value={query}
          />
          <FlatList
            data={filtered}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => item.value}
            ListEmptyComponent={
              <ThemedText style={styles.empty} themeColor="textSecondary">
                {emptyLabel}
              </ThemedText>
            }
            renderItem={({ item }) => {
              const selected = item.value === selectedValue
              return (
                <Pressable
                  accessibilityLabel={item.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    onSelect(item.value)
                    close()
                  }}
                  style={({ pressed }) => [
                    styles.row,
                    {
                      backgroundColor: selected ? theme.primaryMuted : 'transparent',
                      borderBottomColor: theme.border,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}>
                  <View style={styles.rowText}>
                    <ThemedText type="smallBold">{item.label}</ThemedText>
                    {item.subtitle ? (
                      <ThemedText themeColor="textSecondary" type="small">
                        {item.subtitle}
                      </ThemedText>
                    ) : null}
                  </View>
                  {selected ? <Check color={theme.primary} size={18} /> : null}
                </Pressable>
              )
            }}
            style={styles.list}
          />
          {allowClear && selectedValue && onClear ? (
            <Button
              label={clearLabel}
              onPress={() => {
                onClear()
                close()
              }}
              variant="ghost"
            />
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalWrap: {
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
    maxHeight: '82%',
    padding: Spacing.four,
    paddingBottom: Spacing.five,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: Fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.control,
    flexDirection: 'row',
    gap: Spacing.two,
    minHeight: 52,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  rowText: {
    flex: 1,
    gap: Spacing.half,
  },
  empty: {
    paddingVertical: Spacing.four,
    textAlign: 'center',
  },
})
