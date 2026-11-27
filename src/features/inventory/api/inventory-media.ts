import { File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'

import { authenticatedMultipartPost, serverUrl } from '@/lib/rest-client'
import { compressPhoto } from '@/lib/upload-photo'

export function evidenceImageUrl(evidenceId: string): string {
  return serverUrl(`/inventory-inspections/evidence/${encodeURIComponent(evidenceId)}`)
}

export function signatureImageUrl(inspectionId: string): string {
  return serverUrl(`/inventory-inspections/${encodeURIComponent(inspectionId)}/signature`)
}

export async function uploadInspectionEvidence(input: {
  inspectionId: string
  itemId: string
  uri: string
}) {
  const compressed = await compressPhoto(input.uri)
  const formData = new FormData()
  formData.append('file', {
    uri: compressed,
    name: 'evidencia.jpg',
    type: 'image/jpeg',
  } as unknown as Blob)

  return authenticatedMultipartPost<{
    id: string
    content_type: string
    size_bytes: number
    created_at: string
  }>({
    path: `/inventory-inspections/${encodeURIComponent(input.inspectionId)}/items/${encodeURIComponent(input.itemId)}/evidence`,
    formData,
    fallbackMessage: 'Não foi possível enviar a foto de evidência.',
  })
}

export async function submitInspectionSignature(input: {
  inspectionId: string
  signerName: string
  pngBytes: Uint8Array
}) {
  const formData = new FormData()
  formData.append('signer_name', input.signerName.trim())

  if (Platform.OS === 'web') {
    const copy = new Uint8Array(input.pngBytes.length)
    copy.set(input.pngBytes)
    formData.append('file', new Blob([copy.buffer], { type: 'image/png' }), 'rubrica.png')
    return authenticatedMultipartPost({
      path: `/inventory-inspections/${encodeURIComponent(input.inspectionId)}/signature`,
      formData,
      fallbackMessage: 'Não foi possível concluir a vistoria.',
    })
  }

  const tempFile = new File(
    Paths.cache,
    `rubrica-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`,
  )
  tempFile.create({ overwrite: true })
  await tempFile.write(input.pngBytes)

  try {
    formData.append('file', {
      uri: tempFile.uri,
      name: 'rubrica.png',
      type: 'image/png',
    } as unknown as Blob)

    return await authenticatedMultipartPost({
      path: `/inventory-inspections/${encodeURIComponent(input.inspectionId)}/signature`,
      formData,
      fallbackMessage: 'Não foi possível concluir a vistoria.',
    })
  } finally {
    try {
      if (tempFile.exists) tempFile.delete()
    } catch {
      // Ignora falha ao limpar cache temporário.
    }
  }
}
