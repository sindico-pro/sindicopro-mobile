import { encodeSignaturePng } from '@/features/inventory/signature-png'

describe('encodeSignaturePng', () => {
  it('gera um PNG válido com magic bytes, dimensões IHDR e trailer IEND', () => {
    const png = encodeSignaturePng({
      strokes: [
        [
          { x: 10, y: 20 },
          { x: 120, y: 80 },
          { x: 220, y: 40 },
        ],
      ],
      sourceWidth: 320,
      sourceHeight: 180,
      targetWidth: 120,
      targetHeight: 60,
    })

    // Assinatura PNG exigida pelo ManageInventoryInspectionMedia.validateImage
    expect(Array.from(png.subarray(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    // Chunk IHDR
    expect(String.fromCharCode(...png.subarray(12, 16))).toBe('IHDR')
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength)
    expect(view.getUint32(16)).toBe(120)
    expect(view.getUint32(20)).toBe(60)
    // Trailer IEND nos últimos 12 bytes
    expect(String.fromCharCode(...png.subarray(png.length - 8, png.length - 4))).toBe('IEND')
    expect(png.length).toBeLessThan(6 * 1024 * 1024)
  })
})
