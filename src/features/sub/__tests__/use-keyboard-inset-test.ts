import { computeIosKeyboardOverlap } from '@/features/sub/use-keyboard-inset'

describe('computeIosKeyboardOverlap', () => {
  it('returns the exact overlap including the iOS QuickType suggestions bar', () => {
    expect(
      computeIosKeyboardOverlap({ height: 336, screenY: 516 }, 852),
    ).toBe(336)
  })

  it('returns 0 when the keyboard frame slides off-screen during dismissal', () => {
    expect(
      computeIosKeyboardOverlap({ height: 336, screenY: 852 }, 852),
    ).toBe(0)
  })

  it('includes extra floating offset when screenY is higher than height alone', () => {
    expect(
      computeIosKeyboardOverlap({ height: 330, screenY: 514 }, 852),
    ).toBe(338)
  })

  it('falls back to height when screenY is 0 (Prefer Cross-Fade Transitions)', () => {
    expect(
      computeIosKeyboardOverlap({ height: 336, screenY: 0 }, 852),
    ).toBe(336)
  })

  it('returns 0 when height is 0 or coordinates are missing', () => {
    expect(computeIosKeyboardOverlap(undefined, 852)).toBe(0)
    expect(computeIosKeyboardOverlap({ height: 0, screenY: 852 }, 852)).toBe(0)
  })
})
