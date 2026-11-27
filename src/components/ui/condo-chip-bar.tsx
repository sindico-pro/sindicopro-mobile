import { useRouter } from 'expo-router'
import { Building2, ChevronDown } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Radius, Spacing } from '@/constants/theme'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import { useTheme } from '@/hooks/use-theme'
import { titleCase } from '@/lib/format-name'

export function CondoChipBar() {
  const theme = useTheme()
  const router = useRouter()
  const { selected, loading, error } = useSelectedCondo()
  const label = error
    ? 'Condomínios indisponíveis'
    : loading
      ? 'Carregando…'
      : selected
        ? titleCase(selected.name)
        : 'Escolher condomínio'

  return (
    <View style={[styles.wrap, { borderBottomColor: theme.border, backgroundColor: theme.background }]}>
      <Pressable
        accessibilityLabel={`Condomínio: ${label}. Trocar condomínio`}
        accessibilityRole="button"
        onPress={() => router.navigate('/condo-picker')}
        style={({ pressed }) => [
          styles.pill,
          {
            backgroundColor: theme.surface,
            borderColor: theme.primary,
            opacity: pressed ? 0.8 : 1,
          },
        ]}>
        <Building2 color={theme.primary} size={16} />
        <ThemedText numberOfLines={1} style={styles.name} type="smallBold">
          {label}
        </ThemedText>
        <ThemedText themeColor="textSecondary" type="small">
          Trocar
        </ThemedText>
        <ChevronDown color={theme.textSecondary} size={15} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pill: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    minHeight: 40,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  name: {
    flex: 1,
  },
})
