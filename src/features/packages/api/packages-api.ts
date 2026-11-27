import { z } from 'zod'

import { executeGraphql } from '@/lib/graphql/client'
import { AppError } from '@/lib/graphql/errors'
import type { MobilePackageStatus } from '@/lib/graphql/__generated__/graphql'

import {
  MobileCancelPackageDocument,
  MobileDerivePackageDocument,
  MobilePackageDocument,
  MobilePackageFormOptionsDocument,
  MobilePackagesDocument,
  MobilePickupPackageDocument,
  MobileRegisterPackageDocument,
} from './operations'

export type PackageStatusFilter = 'AWAITING_PICKUP' | 'PICKED_UP' | 'CANCELED' | 'ALL'

const packageStatusSchema = z.enum(['AWAITING_PICKUP', 'PICKED_UP', 'CANCELED'])
const emailStatusSchema = z.enum(['SENT', 'FAILED', 'PENDING'])

const listItemSchema = z.object({
  id: z.string(),
  condoId: z.string(),
  code: z.string(),
  status: packageStatusSchema,
  blockName: z.string().nullable(),
  unityName: z.string().nullable(),
  recipientName: z.string(),
  registeredAt: z.string(),
  waitingMinutes: z.number().int(),
  coverPhotoUrl: z.string().nullable(),
  photoCount: z.number().int(),
  emailStatus: emailStatusSchema,
})

const pageSchema = z.object({
  items: z.array(listItemSchema),
  counts: z.object({
    awaitingPickup: z.number().int(),
    pickedUp: z.number().int(),
    canceled: z.number().int(),
  }),
  canCreate: z.boolean(),
  canUpdate: z.boolean(),
})

const detailSchema = z.object({
  id: z.string(),
  condoId: z.string(),
  blockId: z.string(),
  unityId: z.string(),
  blockName: z.string().nullable(),
  unityName: z.string().nullable(),
  recipientName: z.string(),
  recipientEmail: z.string(),
  code: z.string(),
  status: packageStatusSchema,
  registeredAt: z.string(),
  pickedUpAt: z.string().nullable(),
  pickedUpByName: z.string().nullable(),
  canceledAt: z.string().nullable(),
  cancellationReason: z.string().nullable(),
  derivedFromPackageId: z.string().nullable(),
  hasNotificationAttempt: z.boolean(),
  emailStatus: emailStatusSchema,
  waitingMinutes: z.number().int(),
  photos: z.array(
    z.object({
      id: z.string(),
      url: z.string(),
      position: z.number().int(),
      createdAt: z.string(),
    }),
  ),
  events: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      recipientEmail: z.string().nullable(),
      occurredAt: z.string(),
    }),
  ),
  canCreate: z.boolean(),
  canUpdate: z.boolean(),
})

const formOptionsSchema = z.object({
  canCreate: z.boolean(),
  blocks: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      unities: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
  ),
  residents: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      blockId: z.string(),
      unityId: z.string(),
      blockName: z.string(),
      unityName: z.string(),
    }),
  ),
})

const createdSummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  recipientName: z.string(),
  recipientEmail: z.string(),
  emailStatus: emailStatusSchema,
})

export type PackageListItem = z.infer<typeof listItemSchema>
export type PackagesPage = z.infer<typeof pageSchema>
export type PackageDetail = z.infer<typeof detailSchema>
export type PackageFormOptions = z.infer<typeof formOptionsSchema>
export type CreatedPackageSummary = z.infer<typeof createdSummarySchema>

function parseOrThrow<T>(schema: z.ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw)
  if (!parsed.success) throw new AppError('invalid_response', 'Resposta inesperada do servidor.')
  return parsed.data
}

export const packagesApi = {
  async list(input: {
    condoId: string
    status: PackageStatusFilter
    search?: string
    limit?: number
    offset?: number
  }) {
    const data = await executeGraphql(MobilePackagesDocument, {
      condoId: input.condoId,
      status: input.status === 'ALL' ? undefined : (input.status as MobilePackageStatus),
      search: input.search?.trim() || undefined,
      limit: input.limit ?? 30,
      offset: input.offset ?? 0,
    })
    return parseOrThrow(pageSchema, data.mobilePackages)
  },

  async detail(id: string) {
    const data = await executeGraphql(MobilePackageDocument, { id })
    return parseOrThrow(detailSchema, data.mobilePackage)
  },

  async formOptions(condoId: string) {
    const data = await executeGraphql(MobilePackageFormOptionsDocument, { condoId })
    return parseOrThrow(formOptionsSchema, data.mobilePackageFormOptions)
  },

  async register(input: {
    condoId: string
    blockId: string
    unityId: string
    recipientName: string
    recipientEmail: string
    photoUrls?: string[]
  }) {
    const data = await executeGraphql(MobileRegisterPackageDocument, {
      data: {
        condoId: input.condoId,
        blockId: input.blockId,
        unityId: input.unityId,
        recipientName: input.recipientName.trim(),
        recipientEmail: input.recipientEmail.trim(),
        photoUrls: input.photoUrls?.length ? input.photoUrls : undefined,
      },
    })
    return parseOrThrow(createdSummarySchema, data.mobileRegisterPackage)
  },

  async pickup(id: string, pickedUpByName?: string) {
    await executeGraphql(MobilePickupPackageDocument, {
      id,
      pickedUpByName: pickedUpByName?.trim() || undefined,
    })
  },

  async cancel(id: string, reason: string) {
    await executeGraphql(MobileCancelPackageDocument, { id, reason: reason.trim() })
  },

  async derive(input: {
    originalPackageId: string
    blockId: string
    unityId: string
    recipientName: string
    recipientEmail: string
  }) {
    const data = await executeGraphql(MobileDerivePackageDocument, {
      data: {
        originalPackageId: input.originalPackageId,
        blockId: input.blockId,
        unityId: input.unityId,
        recipientName: input.recipientName.trim(),
        recipientEmail: input.recipientEmail.trim(),
      },
    })
    return parseOrThrow(createdSummarySchema, data.mobileDerivePackage)
  },
}
