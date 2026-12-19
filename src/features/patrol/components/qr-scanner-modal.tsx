import { CameraView, useCameraPermissions } from 'expo-camera'
import * as Haptics from 'expo-haptics'
import { Flashlight, QrCode, X } from 'lucide-react-native'
import { useState } from 'react'
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { Fonts, Radius, Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'

interface QrScannerModalProps {
  visible: boolean
  onClose: () => void
  onScanned: (token: string) => void
}

export function QrScannerModal({
  visible,
  onClose,
  onScanned,
}: QrScannerModalProps) {
  const theme = useTheme()
  const [permission, requestPermission] = useCameraPermissions()
  const [torch, setTorch] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [locked, setLocked] = useState(false)

  function handleCode(raw: string) {
    const cleaned = raw.trim().toUpperCase()
    if (!cleaned || locked) return
    setLocked(true)
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onScanned(cleaned)
    setManualCode('')
    setTimeout(() => setLocked(false), 1200)
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <View style={styles.headerTitle}>
            <QrCode color={theme.primary} size={20} />
            <ThemedText type="subtitle">Validar QR Code</ThemedText>
          </View>
          <Pressable
            accessibilityLabel="Fechar scanner"
            onPress={onClose}
            style={styles.closeBtn}>
            <X color={theme.text} size={22} />
          </Pressable>
        </View>

        <View style={styles.cameraWrap}>
          {permission?.granted ? (
            <View style={styles.cameraBox}>
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                enableTorch={torch}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={
                  locked
                    ? undefined
                    : ({ data }) => {
                        if (data) handleCode(data)
                      }
                }
              />
              <View style={styles.reticle} />
              <Pressable
                accessibilityLabel="Alternar lanterna"
                onPress={() => setTorch((t) => !t)}
                style={[
                  styles.torchBtn,
                  { backgroundColor: torch ? theme.accent : 'rgba(15,23,42,0.75)' },
                ]}>
                <Flashlight color={torch ? '#0F172A' : '#FFFFFF'} size={20} />
                <ThemedText
                  type="smallBold"
                  style={{ color: torch ? '#0F172A' : '#FFFFFF' }}>
                  {torch ? 'Lanterna ligada' : 'Lanterna'}
                </ThemedText>
              </Pressable>
            </View>
          ) : (
            <View
              style={[
                styles.permissionBox,
                { borderColor: theme.border, backgroundColor: theme.surface },
              ]}>
              <QrCode color={theme.textSecondary} size={36} />
              <ThemedText style={styles.permText} themeColor="textSecondary">
                Permita o acesso à câmera para escanear as placas QR Code dos
                pontos da ronda.
              </ThemedText>
              <Button
                label="Permitir câmera"
                onPress={() => void requestPermission()}
              />
            </View>
          )}
        </View>

        <View
          style={[
            styles.manualBox,
            { borderTopColor: theme.border, backgroundColor: theme.surface },
          ]}>
          <ThemedText themeColor="textSecondary" type="smallBold">
            Ou digite o código da placa manualmente
          </ThemedText>
          <View style={styles.manualRow}>
            <TextInput
              autoCapitalize="characters"
              autoCorrect={false}
              onChangeText={setManualCode}
              placeholder="Ex.: PR-A1B2C3..."
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.input,
                {
                  borderColor: theme.border,
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={manualCode}
            />
            <Button
              disabled={!manualCode.trim()}
              label="Validar"
              onPress={() => handleCode(manualCode)}
              style={styles.validateBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  closeBtn: { padding: 6 },
  cameraWrap: { flex: 1, padding: Spacing.three, justifyContent: 'center' },
  cameraBox: {
    flex: 1,
    maxHeight: 420,
    borderRadius: Radius.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
  },
  reticle: {
    width: 220,
    height: 220,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#20AD96',
  },
  torchBtn: {
    position: 'absolute',
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  permissionBox: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
  },
  permText: { textAlign: 'center' },
  manualBox: {
    padding: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
  },
  manualRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'center' },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: Radius.control,
    paddingHorizontal: 12,
    fontFamily: Fonts.mono,
    fontSize: 14,
  },
  validateBtn: { paddingHorizontal: 18 },
})
