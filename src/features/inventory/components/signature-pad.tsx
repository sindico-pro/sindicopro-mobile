import { useRef, useState } from 'react'
import {
  StyleSheet,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { ThemedText } from '@/components/themed-text'
import { Button } from '@/components/ui/button'
import { Radius, Spacing } from '@/constants/theme'
import {
  encodeSignaturePng,
  type SignatureStroke,
} from '@/features/inventory/signature-png'
import { useTheme } from '@/hooks/use-theme'

export type SignatureSnapshot = {
  strokes: SignatureStroke[]
  width: number
  height: number
  toPngBytes: () => Uint8Array
}

type SignaturePadProps = {
  onChange: (snapshot: SignatureSnapshot | null) => void
  onDrawingChange?: (drawing: boolean) => void
  disabled?: boolean
}

function strokeToPath(stroke: SignatureStroke): string {
  if (stroke.length === 0) return ''
  if (stroke.length === 1) {
    const { x, y } = stroke[0]
    return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + 0.5).toFixed(1)} ${(y + 0.5).toFixed(1)}`
  }
  return stroke
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(' ')
}

export function SignaturePad({ onChange, onDrawingChange, disabled = false }: SignaturePadProps) {
  const theme = useTheme()
  const [strokes, setStrokes] = useState<SignatureStroke[]>([])
  const [currentStroke, setCurrentStroke] = useState<SignatureStroke>([])
  const strokesRef = useRef<SignatureStroke[]>([])
  const currentRef = useRef<SignatureStroke>([])
  const sizeRef = useRef({ width: 320, height: 180 })

  function publish(nextStrokes: SignatureStroke[]) {
    if (nextStrokes.length === 0) {
      onChange(null)
      return
    }
    const { width, height } = sizeRef.current
    onChange({
      strokes: nextStrokes,
      width,
      height,
      toPngBytes: () =>
        encodeSignaturePng({
          strokes: nextStrokes,
          sourceWidth: width,
          sourceHeight: height,
          targetWidth: 480,
          targetHeight: 200,
          strokeWidth: 3,
        }),
    })
  }

  function handleLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout
    if (width > 0 && height > 0) {
      sizeRef.current = { width, height }
    }
  }

  function handleGrant(event: GestureResponderEvent) {
    if (disabled) return
    onDrawingChange?.(true)
    const { locationX, locationY } = event.nativeEvent
    const started: SignatureStroke = [{ x: locationX, y: locationY }]
    currentRef.current = started
    setCurrentStroke(started)
  }

  function handleMove(event: GestureResponderEvent) {
    if (disabled) return
    const { locationX, locationY } = event.nativeEvent
    const { width, height } = sizeRef.current
    const x = Math.max(0, Math.min(width, locationX))
    const y = Math.max(0, Math.min(height, locationY))
    const next = [...currentRef.current, { x, y }]
    currentRef.current = next
    setCurrentStroke(next)
  }

  function handleEnd() {
    onDrawingChange?.(false)
    if (currentRef.current.length === 0) return
    const updated = [...strokesRef.current, currentRef.current]
    strokesRef.current = updated
    currentRef.current = []
    setStrokes(updated)
    setCurrentStroke([])
    publish(updated)
  }

  function clear() {
    strokesRef.current = []
    currentRef.current = []
    setStrokes([])
    setCurrentStroke([])
    onChange(null)
  }

  const hasInk = strokes.length > 0 || currentStroke.length > 0

  return (
    <View style={styles.container}>
      <View
        accessibilityLabel="Área para rubrica"
        onLayout={handleLayout}
        onMoveShouldSetResponder={() => !disabled}
        onResponderGrant={handleGrant}
        onResponderMove={handleMove}
        onResponderRelease={handleEnd}
        onResponderTerminate={handleEnd}
        onResponderTerminationRequest={() => false}
        onStartShouldSetResponder={() => !disabled}
        style={[styles.canvasBox, { borderColor: theme.border, backgroundColor: '#FFFFFF' }]}>
        <Svg height="100%" width="100%">
          {strokes.map((stroke, index) => (
            <Path
              d={strokeToPath(stroke)}
              fill="none"
              key={`s-${index}`}
              stroke="#111827"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
            />
          ))}
          {currentStroke.length > 0 ? (
            <Path
              d={strokeToPath(currentStroke)}
              fill="none"
              stroke="#111827"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
            />
          ) : null}
        </Svg>
        {!hasInk ? (
          <View pointerEvents="none" style={styles.placeholderWrap}>
            <ThemedText style={styles.placeholder}>Rubrique aqui com o dedo</ThemedText>
          </View>
        ) : null}
        <View pointerEvents="none" style={styles.guideLine} />
      </View>
      <Button
        disabled={!hasInk || disabled}
        label="Limpar rubrica"
        onPress={clear}
        variant="ghost"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  canvasBox: {
    borderRadius: Radius.card,
    borderStyle: 'dashed',
    borderWidth: 2,
    height: 184,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  placeholderWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    color: '#9CA3AF',
    fontSize: 15,
  },
  guideLine: {
    backgroundColor: '#D1D5DB',
    bottom: 36,
    height: 1,
    left: 24,
    position: 'absolute',
    right: 24,
  },
})
