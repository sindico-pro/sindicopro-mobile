import { Image } from 'expo-image'
import { type Href, useRouter } from 'expo-router'
import { ChevronRight, Sparkles } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Card } from '@/components/ui/card'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useSession } from '@/features/auth/session/session-provider'
import { useSubAccess } from '@/features/sub/use-sub-access'
import { useTheme } from '@/hooks/use-theme'

const SUB_MASCOT = require('../../../../assets/images/sub.png')

export function SubEntryCard() {
  const theme = useTheme()
  const router = useRouter()
  const { user } = useSession()
  const access = useSubAccess(Boolean(user?.id))

  if (!access.data?.allowed) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel="Abrir assistente SUB - SubSíndico IA"
      accessibilityRole="button"
      onPress={() => router.navigate('/sub' as Href)}>
      <Card
        style={[
          styles.card,
          {
            borderColor: theme.primary,
            backgroundColor: theme.primaryMuted,
          },
        ]}>
        <View style={styles.row}>
          <Image
            source={SUB_MASCOT}
            style={[styles.avatar, { borderColor: theme.surface }]}
            contentFit="cover"
          />
          <View style={styles.textWrap}>
            <View style={styles.titleRow}>
              <Sparkles color={theme.primaryText} size={15} />
              <ThemedText
                style={[styles.title, { color: theme.primaryText }]}>
                Falar com o Sub
              </ThemedText>
            </View>
            <ThemedText
              style={[styles.subtitle, { color: theme.textSecondary }]}
              numberOfLines={2}>
              Tire dúvidas do Regimento ou lance Realizações por áudio e foto
            </ThemedText>
          </View>
          <ChevronRight color={theme.primaryText} size={20} />
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: Spacing.three,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  avatar: {
    borderRadius: Radius.pill,
    borderWidth: 2,
    height: 52,
    width: 52,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
})
