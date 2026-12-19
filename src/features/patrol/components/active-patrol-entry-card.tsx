import { type Href, useRouter } from 'expo-router'
import { ChevronRight, Radio } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Radius, Spacing } from '@/constants/theme'
import { useSelectedCondo } from '@/features/condo/use-selected-condo'
import { useTheme } from '@/hooks/use-theme'

import { fetchMyActivePatrol } from '../api/patrol-api'

interface ActiveSummary {
  id: string
  status: string
  manual_checkpoints_count: number
  incidents_count: number
}

export function ActivePatrolEntryCard() {
  const theme = useTheme()
  const router = useRouter()
  const { selected } = useSelectedCondo()
  const hasPatrol = Boolean(selected?.features.includes('patrol'))
  const [active, setActive] = useState<{
    condoId: string
    patrol: ActiveSummary
  } | null>(null)

  useEffect(() => {
    if (!selected?.id || !hasPatrol) {
      return
    }
    const targetCondoId = selected.id
    let cancelled = false
    void fetchMyActivePatrol(targetCondoId)
      .then((res) => {
        if (!cancelled) {
          setActive(res ? { condoId: targetCondoId, patrol: res } : null)
        }
      })
      .catch(() => {
        if (!cancelled) setActive(null)
      })
    return () => {
      cancelled = true
    }
  }, [selected?.id, hasPatrol])

  const current =
    hasPatrol && active && active.condoId === selected?.id
      ? active.patrol
      : null

  if (!current) return null

  return (
    <Pressable
      accessibilityLabel="Retomar ronda em andamento"
      accessibilityRole="button"
      onPress={() =>
        router.navigate(`/patrol/active/${current.id}` as Href)
      }
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.primaryMuted,
          borderColor: theme.primary,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: theme.primary }]}>
        <Radio color="#FFFFFF" size={18} />
      </View>
      <View style={styles.textWrap}>
        <ThemedText style={{ color: theme.primaryText }} type="smallBold">
          {current.status === 'PAUSED'
            ? 'Ronda pausada · Toque para retomar'
            : 'Ronda em andamento · Retomar agora'}
        </ThemedText>
        <ThemedText themeColor="textSecondary" type="small">
          {current.manual_checkpoints_count} ponto(s) · {current.incidents_count}{' '}
          anormalidade(s)
        </ThemedText>
      </View>
      <ChevronRight color={theme.primaryText} size={20} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    padding: Spacing.three,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: { flex: 1, gap: 2 },
})
