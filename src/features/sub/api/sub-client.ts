import { AppError } from '@/lib/graphql/errors'
import {
  authenticatedMultipartPost,
  createMultipartFilePart,
  ensureFreshAccessToken,
  serverUrl,
} from '@/lib/rest-client'
import { compressPhoto } from '@/lib/upload-photo'

export type SubDocumentIndexStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'INDEXED'
  | 'FAILED'

export interface SubMessageAttachment {
  id: string
  kind: 'image' | 'audio'
  url?: string
  canonicalUrl?: string
  s3Key?: string
  mimeType: string
  fileName?: string
  sizeBytes?: number
  durationSeconds?: number
  photoRole?: 'after' | 'before'
  transcript?: string
}

export interface SubCitation {
  documentTitle: string
  documentType?: 'INTERNAL_REGULATIONS' | 'COLLECTIVE_AGREEMENT' | 'SYSTEM_MANUAL'
  sectionRef?: string | null
  pageNumber?: number | null
}

export interface SubRealizationDraft {
  type: 'CREATE_REALIZATION'
  condoId?: string | null
  condoName?: string | null
  title?: string | null
  description?: string | null
  topic?: string | null
  heldIn?: string | null
  coverImageUrl?: string | null
  fileUrls: string[]
  beforeFileUrls: string[]
  budget?: {
    title?: string
    description?: string
    priceCents: number
  } | null
  updatedAt: string
}

export interface SubActionCard {
  type: 'CREATE_REALIZATION'
  ready: boolean
  missingFields: string[]
  draft: SubRealizationDraft
  previewUrls?: {
    coverImageUrl?: string | null
    fileUrls: string[]
    beforeFileUrls: string[]
  }
  result?: {
    realizationId: string
    budgetId?: string | null
    createdAt: string
  }
}

export interface SubAccessStatus {
  allowed: boolean
  reason?: string
  accessMode: 'ALLOWLIST' | 'ALL_MANAGERS' | 'DISABLED'
  condos: {
    id: string
    name: string
    canCreateRealization: boolean
    canReadStorage: boolean
    documents: {
      internalRegulations: {
        attachmentId: string
        title: string
        status: SubDocumentIndexStatus
      } | null
      collectiveAgreement: {
        attachmentId: string
        title: string
        status: SubDocumentIndexStatus
      } | null
    }
  }[]
  quota: {
    monthlyMessagesLimit: number
    monthlyMessagesUsed: number
    monthlyTokensLimit: number
    monthlyTokensUsed: number
    remainingMessages: number
  }
}

export interface SubConversationSummary {
  id: string
  title: string
  condoId: string | null
  condoName: string | null
  lastMessageAt: string
  createdAt: string
  hasActiveDraft: boolean
}

export interface SubMessage {
  id: string
  conversationId: string
  role: 'USER' | 'ASSISTANT' | 'SYSTEM'
  content: string
  attachments?: SubMessageAttachment[]
  citations?: SubCitation[]
  actionCard?: SubActionCard | null
  actionStatus?: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FAILED' | null
  intent?: string | null
  createdAt: string
}

async function subJsonRequest<T>(
  path: string,
  options?: { method?: string; body?: unknown; timeoutMs?: number },
): Promise<T> {
  const token = await ensureFreshAccessToken()
  const controller = new AbortController()
  const timeout = setTimeout(
    () => controller.abort(),
    options?.timeoutMs ?? 45_000,
  )

  try {
    const response = await fetch(serverUrl(path), {
      method: options?.method ?? 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        ...(options?.body !== undefined
          ? { 'Content-Type': 'application/json' }
          : {}),
      },
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    })

    if (response.status === 401) {
      throw new AppError('unauthenticated', 'Sua sessão expirou. Entre novamente.')
    }
    if (!response.ok) {
      const errBody = (await response.json().catch(() => null)) as {
        message?: string | string[]
      } | null
      const msg = Array.isArray(errBody?.message)
        ? errBody?.message[0]
        : errBody?.message
      throw new AppError(
        response.status === 403 ? 'forbidden' : 'server',
        msg || 'Não foi possível comunicar com o SUB. Tente novamente.',
        { statusCode: response.status },
      )
    }

    return (await response.json()) as T
  } catch (error) {
    if (controller.signal.aborted) {
      throw new AppError('timeout', 'O SUB demorou demais para responder. Tente novamente.')
    }
    if (error instanceof AppError) throw error
    throw new AppError('network', 'Sem conexão para falar com o SUB.', {
      cause: error,
    })
  } finally {
    clearTimeout(timeout)
  }
}

export function getSubAccess() {
  return subJsonRequest<SubAccessStatus>('/sub/access')
}

export async function listSubConversations() {
  const res = await subJsonRequest<{ conversations: SubConversationSummary[] }>(
    '/sub/conversations',
  )
  return res.conversations
}

export function createSubConversation(condoId?: string | null) {
  return subJsonRequest<SubConversationSummary>('/sub/conversations', {
    method: 'POST',
    body: { condoId: condoId ?? null },
  })
}

export function getSubConversation(conversationId: string) {
  return subJsonRequest<{
    conversation: SubConversationSummary & {
      activeDraft: SubRealizationDraft | null
    }
    messages: SubMessage[]
  }>(`/sub/conversations/${conversationId}`)
}

export function updateSubConversation(
  conversationId: string,
  patch: { condoId?: string | null; title?: string },
) {
  return subJsonRequest<SubConversationSummary>(
    `/sub/conversations/${conversationId}`,
    {
      method: 'PATCH',
      body: patch,
    },
  )
}

export function archiveSubConversation(conversationId: string) {
  return subJsonRequest<{ archived: boolean }>(
    `/sub/conversations/${conversationId}`,
    { method: 'DELETE' },
  )
}

export async function uploadSubPhotoFromUri(input: {
  uri: string
  condoId?: string | null
  photoRole?: 'after' | 'before'
}): Promise<SubMessageAttachment> {
  const compressedUri = await compressPhoto(input.uri)
  const formData = new FormData()
  formData.append(
    'file',
    createMultipartFilePart({
      uri: compressedUri,
      name: `foto-sub-${Date.now()}.jpg`,
      type: 'image/jpeg',
    }),
  )
  if (input.condoId) formData.append('condoId', input.condoId)
  formData.append('photoRole', input.photoRole ?? 'after')

  const uploaded = await authenticatedMultipartPost<{
    url: string
    canonicalUrl: string
    s3Key: string
    mimeType: string
    fileName: string
    sizeBytes: number
    photoRole: 'after' | 'before'
  }>({
    path: '/sub/upload-media',
    formData,
    fallbackMessage: 'Não foi possível enviar a foto para o SUB.',
  })

  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    kind: 'image',
    url: uploaded.url,
    canonicalUrl: uploaded.canonicalUrl,
    s3Key: uploaded.s3Key,
    mimeType: uploaded.mimeType,
    fileName: uploaded.fileName,
    sizeBytes: uploaded.sizeBytes,
    photoRole: uploaded.photoRole,
  }
}

export async function sendSubMessage(
  conversationId: string,
  payload: {
    text?: string
    condoId?: string | null
    attachments?: SubMessageAttachment[]
    audio?: {
      uri: string
      mimeType?: string
      durationSeconds?: number
    } | null
  },
): Promise<{
  userMessage: SubMessage
  assistantMessage: SubMessage
  conversation: { id: string; title: string; condoId: string | null }
}> {
  if (payload.audio?.uri) {
    const formData = new FormData()
    formData.append(
      'audio',
      createMultipartFilePart({
        uri: payload.audio.uri,
        name: `audio-${Date.now()}.m4a`,
        type: payload.audio.mimeType ?? 'audio/mp4',
      }),
    )
    if (payload.text) formData.append('text', payload.text)
    if (payload.condoId) formData.append('condoId', payload.condoId)
    if (payload.attachments?.length) {
      formData.append('attachments', JSON.stringify(payload.attachments))
    }
    if (payload.audio.durationSeconds) {
      formData.append(
        'audioDurationSeconds',
        String(Math.round(payload.audio.durationSeconds)),
      )
    }

    return authenticatedMultipartPost({
      path: `/sub/conversations/${conversationId}/messages`,
      formData,
      timeoutMs: 60_000,
      fallbackMessage: 'Não foi possível enviar seu áudio ao SUB.',
    })
  }

  return subJsonRequest(`/sub/conversations/${conversationId}/messages`, {
    method: 'POST',
    timeoutMs: 60_000,
    body: {
      text: payload.text,
      condoId: payload.condoId,
      attachments: payload.attachments,
    },
  })
}

export function confirmSubAction(
  conversationId: string,
  messageId: string,
) {
  return subJsonRequest<{
    realizationId: string
    budgetId: string | null
    condoId: string
    title: string
    confirmationMessage: SubMessage
  }>(`/sub/conversations/${conversationId}/actions/${messageId}/confirm`, {
    method: 'POST',
    body: {},
  })
}

export function cancelSubAction(conversationId: string, messageId: string) {
  return subJsonRequest<{ cancelled: boolean }>(
    `/sub/conversations/${conversationId}/actions/${messageId}/cancel`,
    {
      method: 'POST',
      body: {},
    },
  )
}
