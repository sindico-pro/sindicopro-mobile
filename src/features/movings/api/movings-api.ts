import { z } from 'zod'

import { executeGraphql } from '@/lib/graphql/client'
import { AppError } from '@/lib/graphql/errors'
import type { MobileMovingStatus, MobileMovingType } from '@/lib/graphql/__generated__/graphql'

import {
  MobileMovingDocument,
  MobileMovingsDocument,
  MobileUpdateMovingStatusDocument,
} from './operations'

export type MovingStatusFilter = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'ALL'
export type MovingTypeFilter = 'IN' | 'OUT' | 'ALL'

const statusSchema = z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED'])
const typeSchema = z.enum(['IN', 'OUT'])

const listItemSchema = z.object({
  id: z.string(),
  condoId: z.string(),
  blockId: z.string().nullable(),
  unityId: z.string().nullable(),
  blockName: z.string().nullable(),
  unityName: z.string().nullable(),
  personName: z.string(),
  personPhone: z.string(),
  movingType: typeSchema,
  status: statusSchema,
  scheduledAt: z.string(),
  endsAt: z.string(),
  durationMinutes: z.number().int(),
  hasNotes: z.boolean(),
})

const pageSchema = z.object({
  items: z.array(listItemSchema),
  counts: z.object({
    today: z.number().int(),
    scheduled: z.number().int(),
    completed: z.number().int(),
    cancelled: z.number().int(),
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
  blockId: z.string().nullable(),
  unityId: z.string().nullable(),
  blockName: z.string().nullable(),
  unityName: z.string().nullable(),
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
  createdAt: z.string(),
  canUpdate: z.boolean(),
})

export type MovingListItem = z.infer<typeof listItemSchema>
export type MovingsPage = z.infer<typeof pageSchema>
export type MovingDetail = z.infer<typeof detailSchema>

function parseOrThrow<T>(schema: z.ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw)
  if (!parsed.success) throw new AppError('invalid_response', 'Resposta inesperada do servidor.')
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
      status: input.status === 'ALL' ? undefined : (input.status as MobileMovingStatus),
      movingType: input.movingType === 'ALL' ? undefined : (input.movingType as MobileMovingType),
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

  async updateStatus(id: string, status: 'COMPLETED' | 'CANCELLED') {
    await executeGraphql(MobileUpdateMovingStatusDocument, {
      id,
      status: status as MobileMovingStatus,
    })
  },
}
