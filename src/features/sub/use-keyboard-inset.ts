import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  LayoutAnimation,
  type LayoutChangeEvent,
  Platform,
} from 'react-native'

export function computeIosKeyboardOverlap(
  endCoordinates: { height: number; screenY: number } | undefined,
  windowHeight: number,
): number {
  if (!endCoordinates || endCoordinates.height <= 0) {
    return 0
  }

  // On iOS, endCoordinates.screenY is the exact top edge of the keyboard in
  // window coordinates, including the QuickType predictive suggestions bar,
  // dictation bar, or emoji bar. When dismissing via keyboardWillChangeFrame,
  // screenY equals windowHeight so the overlap naturally becomes 0.
  if (endCoordinates.screenY > 0) {
    return Math.max(0, Math.round(windowHeight - endCoordinates.screenY))
  }

  // Fallback for iOS "Prefer Cross-Fade Transitions" accessibility mode where
  // screenY can be reported as 0 while height still reflects the keyboard.
  return Math.max(0, Math.round(endCoordinates.height))
}

function animateForKeyboard(event?: KeyboardEvent) {
  if (Platform.OS !== 'ios') return
  const duration =
    event?.duration && event.duration > 10 ? event.duration : 250
  const easingKey = event?.easing as
    | keyof typeof LayoutAnimation.Types
    | undefined
  const type =
    (easingKey && LayoutAnimation.Types[easingKey]) ||
    LayoutAnimation.Types.keyboard ||
    LayoutAnimation.Types.easeInEaseOut

  LayoutAnimation.configureNext({
    duration,
    update: { duration, type },
  })
}

/**
 * Tracks the exact bottom inset occupied by the software keyboard — including
 * the iOS QuickType suggestions bar — without relying on hardcoded header
 * offsets. Designed for full-height screens without bottom safe-area padding
 * on the outer container (apply safe-area bottom inset to the composer when
 * `keyboardInset === 0`).
 */
export function useKeyboardInset() {
  const [keyboardInset, setKeyboardInset] = useState(0)
  const insetRef = useRef(0)
  const baselineHeightRef = useRef(0)
  const currentHeightRef = useRef(0)

  const onContainerLayout = useCallback((event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height
    currentHeightRef.current = height
    if (insetRef.current === 0 && height > baselineHeightRef.current) {
      baselineHeightRef.current = height
    }
  }, [])

  useEffect(() => {
    if (Platform.OS === 'web') return

    const applyInset = (next: number, event?: KeyboardEvent) => {
      const normalized = Math.max(0, Math.round(next))
      if (normalized === insetRef.current) return
      animateForKeyboard(event)
      insetRef.current = normalized
      setKeyboardInset(normalized)
    }

    if (Platform.OS === 'ios') {
      const handleShowOrResize = (event: KeyboardEvent) => {
        const windowHeight = Dimensions.get('window').height
        const overlap = computeIosKeyboardOverlap(
          event.endCoordinates,
          windowHeight,
        )
        applyInset(overlap, event)
      }

      const handleHide = (event: KeyboardEvent) => {
        applyInset(0, event)
      }

      const subs = [
        Keyboard.addListener('keyboardWillShow', handleShowOrResize),
        Keyboard.addListener('keyboardWillChangeFrame', handleShowOrResize),
        Keyboard.addListener('keyboardDidShow', handleShowOrResize),
        Keyboard.addListener('keyboardWillHide', handleHide),
        Keyboard.addListener('keyboardDidHide', handleHide),
      ]

      return () => {
        subs.forEach((sub) => sub.remove())
      }
    }

    // Android: if the OS already resized the window (adjustResize), avoid
    // double-padding; otherwise (e.g. Android 15+ edge-to-edge) pad by height.
    const handleAndroidShow = (event: KeyboardEvent) => {
      const kbHeight = event.endCoordinates?.height ?? 0
      if (kbHeight <= 0) {
        applyInset(0)
        return
      }
      const shrankBy = Math.max(
        0,
        baselineHeightRef.current - currentHeightRef.current,
      )
      const remaining = Math.max(0, kbHeight - shrankBy)
      applyInset(remaining > 24 ? remaining : 0)
    }

    const handleAndroidHide = () => {
      applyInset(0)
    }

    const subs = [
      Keyboard.addListener('keyboardDidShow', handleAndroidShow),
      Keyboard.addListener('keyboardDidHide', handleAndroidHide),
    ]

    return () => {
      subs.forEach((sub) => sub.remove())
    }
  }, [])

  return { keyboardInset, onContainerLayout }
}
