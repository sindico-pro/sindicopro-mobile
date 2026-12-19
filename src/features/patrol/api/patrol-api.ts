import { executeGraphql } from '@/lib/graphql/client'
import type {
  AddPatrolCheckpointInput,
  CreatePatrolIncidentInput,
  EndPatrolInput,
  FetchPatrolsPaginatedInput,
  ScanPatrolQrInput,
  StartPatrolInput,
  SyncPatrolEventsInput,
  UpdatePatrolStatusInput,
} from '@/lib/graphql/__generated__/graphql'
import {
  authenticatedMultipartPost,
  createMultipartFilePart,
} from '@/lib/rest-client'
import { compressPhoto } from '@/lib/upload-photo'

import {
  MobileAddPatrolCheckpointDocument,
  MobileCreatePatrolIncidentDocument,
  MobileEndPatrolDocument,
  MobileMyActivePatrolDocument,
  MobilePatrolAiAccessDocument,
  MobilePatrolDetailDocument,
  MobilePatrolRoutesDocument,
  MobileScanPatrolQrDocument,
  MobileStartPatrolDocument,
  MobileSyncPatrolEventsDocument,
  MobileUpdatePatrolStatusDocument,
  PatrolListDocument,
} from './operations'

export interface UploadedMobilePatrolPhoto {
  url: string
  thumbUrl: string
  canonicalRef: string
  key: string
  fileName: string
  mimeType: string
  sizeBytes: number
}

export interface UploadedMobilePatrolAudio {
  url: string
  canonicalRef: string
  key: string
  fileName: string
  mimeType: string
  sizeBytes: number
  durationSeconds: number | null
  transcript: string | null
  suggestedTitle: string | null
  suggestedCategory: string | null
  suggestedSeverity: string | null
  transcriptionStatus: 'NONE' | 'PENDING' | 'COMPLETED' | 'FAILED'
  aiEnabled: boolean
  aiReason: string | null
}

export async function fetchPatrolsList(input: FetchPatrolsPaginatedInput) {
  const data = await executeGraphql(PatrolListDocument, { input })
  return data.fetchPatrolsPaginated
}

export async function fetchMyActivePatrol(condoId?: string | null) {
  const data = await executeGraphql(MobileMyActivePatrolDocument, {
    condo_id: condoId ?? null,
  })
  return data.getMyActivePatrol ?? null
}

export async function fetchPatrolDetail(patrolId: string) {
  const data = await executeGraphql(MobilePatrolDetailDocument, {
    patrol_id: patrolId,
  })
  return data.getPatrolById
}

export async function fetchPatrolRoutes(condoId: string) {
  const data = await executeGraphql(MobilePatrolRoutesDocument, {
    condo_id: condoId,
  })
  return data.listPatrolRoutes
}

export async function fetchPatrolAiAccess() {
  const data = await executeGraphql(MobilePatrolAiAccessDocument, {})
  return data.getPatrolAiAccess
}

export async function startPatrolApi(input: StartPatrolInput) {
  const data = await executeGraphql(MobileStartPatrolDocument, { input })
  return data.startPatrol
}

export async function addPatrolCheckpointApi(input: AddPatrolCheckpointInput) {
  const data = await executeGraphql(MobileAddPatrolCheckpointDocument, {
    input,
  })
  return data.addPatrolCheckpoint
}

export async function scanPatrolQrApi(input: ScanPatrolQrInput) {
  const data = await executeGraphql(MobileScanPatrolQrDocument, { input })
  return data.scanPatrolQr
}

export async function createPatrolIncidentApi(
  input: CreatePatrolIncidentInput,
) {
  const data = await executeGraphql(MobileCreatePatrolIncidentDocument, {
    input,
  })
  return data.createPatrolIncident
}

export async function updatePatrolStatusApi(input: UpdatePatrolStatusInput) {
  const data = await executeGraphql(MobileUpdatePatrolStatusDocument, { input })
  return data.updatePatrolStatus
}

export async function endPatrolApi(input: EndPatrolInput) {
  const data = await executeGraphql(MobileEndPatrolDocument, { input })
  return data.endPatrol
}

export async function syncPatrolEventsApi(input: SyncPatrolEventsInput) {
  const data = await executeGraphql(MobileSyncPatrolEventsDocument, { input })
  return data.syncPatrolEvents
}

export async function uploadPatrolPhotoFromUri(
  patrolId: string,
  uri: string,
): Promise<UploadedMobilePatrolPhoto> {
  const compressedUri = await compressPhoto(uri)
  const formData = new FormData()
  formData.append(
    'file',
    createMultipartFilePart({
      uri: compressedUri,
      name: `ronda-${Date.now()}.jpg`,
      type: 'image/jpeg',
    }),
  )
  return authenticatedMultipartPost<UploadedMobilePatrolPhoto>({
    path: `/patrol/${patrolId}/media/photo`,
    formData,
    timeoutMs: 45_000,
    fallbackMessage: 'Não foi possível enviar a foto da ronda.',
  })
}

export async function uploadPatrolAudioFromUri(
  patrolId: string,
  uri: string,
  durationSeconds?: number,
): Promise<UploadedMobilePatrolAudio> {
  const formData = new FormData()
  formData.append(
    'audio',
    createMultipartFilePart({
      uri,
      name: `ronda-audio-${Date.now()}.m4a`,
      type: 'audio/mp4',
    }),
  )
  if (durationSeconds && Number.isFinite(durationSeconds)) {
    formData.append('durationSeconds', String(Math.max(1, Math.round(durationSeconds))))
  }
  return authenticatedMultipartPost<UploadedMobilePatrolAudio>({
    path: `/patrol/${patrolId}/media/audio`,
    formData,
    timeoutMs: 60_000,
    fallbackMessage: 'Não foi possível enviar o áudio da ronda.',
  })
}
