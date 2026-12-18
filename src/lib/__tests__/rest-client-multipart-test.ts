import { convertFormDataAsync } from 'expo/build/winter/fetch/convertFormData'

import {
  createMultipartFilePart,
  normalizeFormDataForUpload,
} from '@/lib/rest-client'

jest.mock('expo-file-system', () => ({
  File: jest.fn().mockImplementation((uri: string) => ({
    uri,
    name: uri.split('/').pop() ?? 'file',
    type: uri.endsWith('.m4a') ? 'audio/mp4' : 'image/jpeg',
    bytes: jest
      .fn()
      .mockResolvedValue(
        new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]),
      ),
  })),
}))

/**
 * Mirrors React Native's FormData patched by Expo's winter runtime on iOS/Android
 * (unlike Node's Undici FormData, RN FormData stores parts in `_parts` without
 * stringifying object descriptors).
 */
class MockReactNativeFormData {
  _parts: [string, unknown][] = []
  append(key: string, value: unknown) {
    this._parts.push([key, value])
  }
  *entries() {
    for (const part of this._parts) {
      yield part
    }
  }
}

describe('Expo SDK 58 multipart FormData compatibility', () => {
  const OriginalFormData = globalThis.FormData

  beforeEach(() => {
    globalThis.FormData = MockReactNativeFormData as unknown as typeof FormData
  })

  afterEach(() => {
    globalThis.FormData = OriginalFormData
  })

  it('serializes createMultipartFilePart audio cleanly through expo/fetch convertFormDataAsync', async () => {
    const formData = new FormData()
    formData.append(
      'audio',
      createMultipartFilePart({
        uri: 'file:///var/mobile/Caches/ExpoAudio/recording-1.m4a',
        name: 'audio-1.m4a',
        type: 'audio/mp4',
      }),
    )
    formData.append('condoId', 'condo-123')

    const { body, boundary } = await convertFormDataAsync(formData)
    const text = new TextDecoder().decode(body)

    expect(boundary).toContain('ExpoFetchFormBoundary')
    expect(text).toContain('name="audio"; filename="audio-1.m4a"')
    expect(text).toContain('content-type: audio/mp4')
    expect(text).toContain('ftyp')
    expect(text).toContain('name="condoId"')
    expect(text).toContain('condo-123')
  })

  it('rejects un-normalized legacy RN { uri, name, type } parts and succeeds after normalizeFormDataForUpload', async () => {
    const legacy = new FormData()
    legacy.append('file', {
      uri: 'file:///tmp/evidencia.jpg',
      name: 'evidencia.jpg',
      type: 'image/jpeg',
    } as unknown as Blob)

    await expect(convertFormDataAsync(legacy)).rejects.toThrow(
      'Unsupported FormDataPart implementation',
    )

    const upgraded = normalizeFormDataForUpload(legacy)
    const { body } = await convertFormDataAsync(upgraded)
    const text = new TextDecoder().decode(body)

    expect(text).toContain('name="file"; filename="evidencia.jpg"')
    expect(text).toContain('content-type: image/jpeg')
  })
})
