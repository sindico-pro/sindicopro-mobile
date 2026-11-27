export type SignaturePoint = { x: number; y: number }
export type SignatureStroke = SignaturePoint[]

const PNG_SIGNATURE = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function adler32(bytes: Uint8Array): number {
  let a = 1
  let b = 0
  for (let i = 0; i < bytes.length; i += 1) {
    a = (a + bytes[i]) % 65521
    b = (b + a) % 65521
  }
  return ((b << 16) | a) >>> 0
}

function writeUint32BE(target: Uint8Array, offset: number, value: number) {
  target[offset] = (value >>> 24) & 0xff
  target[offset + 1] = (value >>> 16) & 0xff
  target[offset + 2] = (value >>> 8) & 0xff
  target[offset + 3] = value & 0xff
}

function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length)
  writeUint32BE(chunk, 0, data.length)
  for (let i = 0; i < 4; i += 1) chunk[4 + i] = type.charCodeAt(i)
  chunk.set(data, 8)
  writeUint32BE(chunk, 8 + data.length, crc32(chunk.subarray(4, 8 + data.length)))
  return chunk
}

function zlibStore(raw: Uint8Array): Uint8Array {
  const maxBlock = 65535
  const blockCount = Math.max(1, Math.ceil(raw.length / maxBlock))
  const out = new Uint8Array(2 + raw.length + blockCount * 5 + 4)
  out[0] = 0x78
  out[1] = 0x01
  let pos = 2
  let offset = 0
  for (let block = 0; block < blockCount; block += 1) {
    const remaining = raw.length - offset
    const len = Math.min(maxBlock, remaining)
    const isFinal = block === blockCount - 1 ? 1 : 0
    out[pos++] = isFinal
    out[pos++] = len & 0xff
    out[pos++] = (len >>> 8) & 0xff
    const nlen = (~len) & 0xffff
    out[pos++] = nlen & 0xff
    out[pos++] = (nlen >>> 8) & 0xff
    out.set(raw.subarray(offset, offset + len), pos)
    pos += len
    offset += len
  }
  writeUint32BE(out, pos, adler32(raw))
  return out
}

function drawDisk(
  rgba: Uint8Array,
  width: number,
  height: number,
  cx: number,
  cy: number,
  radius: number,
) {
  const minX = Math.max(0, Math.floor(cx - radius - 1))
  const maxX = Math.min(width - 1, Math.ceil(cx + radius + 1))
  const minY = Math.max(0, Math.floor(cy - radius - 1))
  const maxY = Math.min(height - 1, Math.ceil(cy + radius + 1))

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dist = Math.hypot(x - cx, y - cy)
      if (dist > radius + 0.75) continue
      const alpha = dist <= radius - 0.5 ? 1 : Math.max(0, Math.min(1, radius + 0.75 - dist))
      const idx = (y * width + x) * 4
      // Blend ink (#111827) over existing white background.
      rgba[idx] = Math.round(rgba[idx] * (1 - alpha) + 17 * alpha)
      rgba[idx + 1] = Math.round(rgba[idx + 1] * (1 - alpha) + 24 * alpha)
      rgba[idx + 2] = Math.round(rgba[idx + 2] * (1 - alpha) + 39 * alpha)
      rgba[idx + 3] = 255
    }
  }
}

export function encodeSignaturePng(input: {
  strokes: SignatureStroke[]
  sourceWidth: number
  sourceHeight: number
  targetWidth?: number
  targetHeight?: number
  strokeWidth?: number
}): Uint8Array {
  const width = Math.max(1, Math.round(input.targetWidth ?? 480))
  const height = Math.max(1, Math.round(input.targetHeight ?? 200))
  const scaleX = input.sourceWidth > 0 ? width / input.sourceWidth : 1
  const scaleY = input.sourceHeight > 0 ? height / input.sourceHeight : 1
  const radius = Math.max(1.2, ((input.strokeWidth ?? 3) * Math.min(scaleX, scaleY)) / 2)

  const rgba = new Uint8Array(width * height * 4)
  rgba.fill(255)

  for (const stroke of input.strokes) {
    if (stroke.length === 0) continue
    if (stroke.length === 1) {
      drawDisk(rgba, width, height, stroke[0].x * scaleX, stroke[0].y * scaleY, radius)
      continue
    }
    for (let i = 1; i < stroke.length; i += 1) {
      const x0 = stroke[i - 1].x * scaleX
      const y0 = stroke[i - 1].y * scaleY
      const x1 = stroke[i].x * scaleX
      const y1 = stroke[i].y * scaleY
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5))
      for (let step = 0; step <= steps; step += 1) {
        const t = step / steps
        drawDisk(rgba, width, height, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, radius)
      }
    }
  }

  const rowBytes = width * 4
  const scanlines = new Uint8Array(height * (rowBytes + 1))
  for (let y = 0; y < height; y += 1) {
    const outOffset = y * (rowBytes + 1)
    scanlines[outOffset] = 0 // Filter type: None
    scanlines.set(rgba.subarray(y * rowBytes, (y + 1) * rowBytes), outOffset + 1)
  }

  const ihdrData = new Uint8Array(13)
  writeUint32BE(ihdrData, 0, width)
  writeUint32BE(ihdrData, 4, height)
  ihdrData[8] = 8 // bit depth
  ihdrData[9] = 6 // RGBA
  ihdrData[10] = 0
  ihdrData[11] = 0
  ihdrData[12] = 0

  const ihdr = makeChunk('IHDR', ihdrData)
  const idat = makeChunk('IDAT', zlibStore(scanlines))
  const iend = makeChunk('IEND', new Uint8Array(0))

  const png = new Uint8Array(PNG_SIGNATURE.length + ihdr.length + idat.length + iend.length)
  let offset = 0
  png.set(PNG_SIGNATURE, offset)
  offset += PNG_SIGNATURE.length
  png.set(ihdr, offset)
  offset += ihdr.length
  png.set(idat, offset)
  offset += idat.length
  png.set(iend, offset)
  return png
}
