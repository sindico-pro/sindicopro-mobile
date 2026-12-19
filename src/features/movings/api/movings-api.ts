import { z } from 'zod'

import { executeGraphql } from '@/lib/graphql/client'
import { AppError } from '@/lib/graphql/errors'
import type {
  MobileMovingStatus,
  MobileMovingType,
} from '@/lib/graphql/__generated__/graphql'
import {
  authenticatedMultipartPost,
  createMultipartFilePart,
} from '@/lib/rest-client'
import { compressPhoto } from '@/lib/upload-photo'

import {
  MobileApproveMovingDocument,
  MobileCheckInMovingDocument,
  MobileCompleteMovingDocument,
  MobileCreateMovingOccurrenceDocument,
  MobileLookupMovingByCodeDocument,
  MobileMovingDocument,
  MobileMovingsDocument,
  MobileRejectMovingDocument,
  MobileUpdateMovingStatusDocument,
} from './operations'

export type MovingStatusFilter =
  | 'PENDING_APPROVAL'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'ALL'
export type MovingTypeFilter = 'IN' | 'OUT' | 'ALL'
export type MovingPhotoStage = 'BEFORE' | 'AFTER' | 'DAMAGE'

const statusSchema = z.enum([
  'PENDING_APPROVAL',
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'REJECTED',
  'NO_SHOW',
])
const typeSchema = z.enum(['IN', 'OUT'])

const crewMemberSchema = z.object({
  name: z.string(),
  document: z.string().nullable(),
  checked: z.boolean(),
})

const photoSchema = z.object({
  id: z.string(),
  stage: z.string(),
  url: z.string(),
  thumbUrl: z.string(),
  caption: z.string().nullable(),
  createdAt: z.string(),
})

const eventSchema = z.object({
  id: z.string(),
  actorType: z.string(),
  actorName: z.string().nullable(),
  eventType: z.string(),
  summary: z.string(),
  createdAt: z.string(),
})

const listItemSchema = z.object({
  id: z.string(),
  condoId: z.string(),
  protocol: z.string().nullable().default(null),
  blockId: z.string().nullable(),
  unityId: z.string().nullable(),
  blockName: z.string().nullable(),
  unityName: z.string().nullable(),
  blockLabel: z.string().default('Bloco'),
  unityLabel: z.string().default('Unidade'),
  personName: z.string(),
  personPhone: z.string(),
  movingType: typeSchema,
  status: statusSchema,
  scheduledAt: z.string(),
  endsAt: z.string(),
  durationMinutes: z.number().int(),
  hasNotes: z.boolean(),
  carrierName: z.string().nullable().default(null),
  vehiclePlate: z.string().nullable().default(null),
  crewCount: z.number().int().default(0),
  damageReported: z.boolean().default(false),
})

const pageSchema = z.object({
  items: z.array(listItemSchema),
  counts: z.object({
    today: z.number().int(),
    scheduled: z.number().int(),
    completed: z.number().int(),
    cancelled: z.number().int(),
    inProgress: z.number().int().default(0),
    pendingApproval: z.number().int().default(0),
  }),
  upcomingBlackouts: z.array(
    z.object({
      id: z.string(),
      reason: z.string(),
      note: z.string().nullable(),
      startsAt: z.string(),
      endsAt: z.string(),
    }),
  ),
  canUpdate: z.boolean(),
})

const detailSchema = z.object({
  id: z.string(),
  condoId: z.string(),
  protocol: z.string().nullable().default(null),
  blockId: z.string().nullable(),
  unityId: z.string().nullable(),
  blockName: z.string().nullable(),
  unityName: z.string().nullable(),
  blockLabel: z.string().default('Bloco'),
  unityLabel: z.string().default('Unidade'),
  personName: z.string(),
  personEmail: z.string(),
  personPhone: z.string(),
  whoAreYou: z.string(),
  movingType: typeSchema,
  status: statusSchema,
  scheduledAt: z.string(),
  endsAt: z.string(),
  durationMinutes: z.number().int(),
  notes: z.string().nullable(),
  internalNotes: z.string().nullable().default(null),
  carrierName: z.string().nullable().default(null),
  vehiclePlate: z.string().nullable().default(null),
  crewMembers: z.array(crewMemberSchema).default([]),
  termsAcceptedAt: z.string().nullable().default(null),
  checkedInAt: z.string().nullable().default(null),
  elevatorProtected: z.boolean().nullable().default(null),
  crewVerified: z.boolean().nullable().default(null),
  checkedOutAt: z.string().nullable().default(null),
  completionNotes: z.string().nullable().default(null),
  damageReported: z.boolean().default(false),
  damageNotes: z.string().nullable().default(null),
  linkedOccurrenceId: z.string().nullable().default(null),
  cancelReason: z.string().nullable().default(null),
  rejectionReason: z.string().nullable().default(null),
  photos: z.array(photoSchema).default([]),
  events: z.array(eventSchema).default([]),
  createdAt: z.string(),
  canUpdate: z.boolean(),
  canCreateOccurrence: z.boolean().default(false),
})

export type MovingListItem = z.output<typeof listItemSchema>
export type MovingsPage = z.output<typeof pageSchema>
export type MovingDetail = z.output<typeof detailSchema>
export type MovingCrewMember = z.output<typeof crewMemberSchema>

function parseOrThrow<S extends z.ZodTypeAny>(schema: S, raw: unknown): z.output<S> {
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    throw new AppError('invalid_response', 'Resposta inesperada do servidor.')
  }
  return parsed.data
}

export const movingsApi = {
  async list(input: {
    condoId: string
    status: MovingStatusFilter
    movingType: MovingTypeFilter
    rangeStart?: string
    rangeEnd?: string
    search?: string
  }) {
    const data = await executeGraphql(MobileMovingsDocument, {
      condoId: input.condoId,
      status:
        input.status === 'ALL'
          ? undefined
          : (input.status as MobileMovingStatus),
      movingType:
        input.movingType === 'ALL'
          ? undefined
          : (input.movingType as MobileMovingType),
      rangeStart: input.rangeStart,
      rangeEnd: input.rangeEnd,
      search: input.search?.trim() || undefined,
      limit: 100,
      offset: 0,
    })
    return parseOrThrow(pageSchema, data.mobileMovings)
  },

  async detail(id: string) {
    const data = await executeGraphql(MobileMovingDocument, { id })
    return parseOrThrow(detailSchema, data.mobileMoving)
  },

  async lookupByCode(code: string) {
    const data = await executeGraphql(MobileLookupMovingByCodeDocument, { code })
    return data.mobileLookupMovingByCode
  },

  async updateStatus(
    id: string,
    status: 'COMPLETED' | 'CANCELLED' | 'NO_SHOW',
    reason?: string | null,
  ) {
    await executeGraphql(MobileUpdateMovingStatusDocument, {
      id,
      status: status as MobileMovingStatus,
      reason: reason ?? null,
    })
  },

  async checkIn(input: {
    id: string
    elevatorProtected?: boolean
    crewVerified?: boolean
    carrierName?: string | null
    vehiclePlate?: string | null
    crewMembers?: {
      name: string
      document?: string | null
      checked?: boolean
    }[]
    internalNotes?: string | null
  }) {
    await executeGraphql(MobileCheckInMovingDocument, {
      id: input.id,
      elevatorProtected: input.elevatorProtected,
      crewVerified: input.crewVerified,
      carrierName: input.carrierName ?? null,
      vehiclePlate: input.vehiclePlate ?? null,
      crewMembers: input.crewMembers,
      internalNotes: input.internalNotes ?? null,
    })
  },

  async complete(input: {
    id: string
    completionNotes?: string | null
    damageReported?: boolean
    damageNotes?: string | null
  }) {
    await executeGraphql(MobileCompleteMovingDocument, {
      id: input.id,
      completionNotes: input.completionNotes ?? null,
      damageReported: Boolean(input.damageReported),
      damageNotes: input.damageReported ? (input.damageNotes ?? null) : null,
    })
  },

  async approve(id: string) {
    await executeGraphql(MobileApproveMovingDocument, { id })
  },

  async reject(id: string, reason: string) {
    await executeGraphql(MobileRejectMovingDocument, { id, reason })
  },

  async createOccurrence(input: {
    id: string
    title?: string | null
    description?: string | null
  }) {
    const data = await executeGraphql(MobileCreateMovingOccurrenceDocument, {
      id: input.id,
      title: input.title ?? null,
      description: input.description ?? null,
    })
    return data.mobileCreateMovingOccurrence
  },

  async uploadInspectionPhoto(params: {
    bookingId: string
    uri: string
    stage: MovingPhotoStage
    caption?: string
  }) {
    const compressedUri = await compressPhoto(params.uri)
    const formData = new FormData()
    formData.append(
      'file',
      createMultipartFilePart({
        uri: compressedUri,
        name: `mudanca-${params.stage.toLowerCase()}-${Date.now()}.jpg`,
        type: 'image/jpeg',
      }),
    )
    formData.append('stage', params.stage)
    if (params.caption?.trim()) {
      formData.append('caption', params.caption.trim())
    }

    return authenticatedMultipartPost<{
      id: string
      stage: string
      url: string
      thumb_url: string
    }>({
      path: `/movings/${params.bookingId}/photos`,
      formData,
      timeoutMs: 45_000,
      fallbackMessage: 'Não foi possível enviar a foto da vistoria.',
    })
  },
}
