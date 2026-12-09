import { z } from 'zod'

import { executeGraphql } from '@/lib/graphql/client'
import { AppError } from '@/lib/graphql/errors'
import type {
  InventoryInspectionResult,
  InventoryInspectionType,
  InventoryIssueType,
} from '@/lib/graphql/__generated__/graphql'

import {
  MobileInventoryFormOptionsDocument,
  MobileInventoryInspectionDocument,
  MobileInventoryPlacesDocument,
  MobilePlaceInspectionsDocument,
  MobileRequestInventoryInspectionSignoffDocument,
  MobileStartInventoryInspectionDocument,
  MobileUpdateInventoryInspectionItemDocument,
} from './operations'

export const SIGNOFF_STATEMENT =
  'Declaro que acompanhei esta vistoria, conferi os itens apresentados e estou ciente das não conformidades registradas.'

export const INSPECTION_TYPE_LABELS: Record<InspectionType, string> = {
  HANDOVER: 'Entrega',
  RETURN: 'Devolução',
  ROUTINE: 'Rotina',
}

export const INSPECTION_STATUS_LABELS: Record<InspectionStatus, string> = {
  DRAFT: 'Rascunho',
  IN_PROGRESS: 'Em andamento',
  AWAITING_SIGNATURE: 'Aguardando rubrica',
  COMPLETED: 'Concluída',
  CANCELED: 'Cancelada',
}

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
  MISSING: 'Item faltante',
  DAMAGED: 'Danificado',
  DIRTY: 'Sujo',
  OTHER: 'Outro problema',
}

const inspectionTypeSchema = z.enum(['HANDOVER', 'RETURN', 'ROUTINE'])
const inspectionStatusSchema = z.enum([
  'DRAFT',
  'IN_PROGRESS',
  'AWAITING_SIGNATURE',
  'COMPLETED',
  'CANCELED',
])
const signoffStatusSchema = z.enum(['PENDING', 'SIGNED', 'DECLINED'])
const resultSchema = z.enum(['PENDING', 'CONFORMING', 'NONCONFORMING'])
const issueTypeSchema = z.enum(['MISSING', 'DAMAGED', 'DIRTY', 'OTHER'])

export type InspectionType = z.infer<typeof inspectionTypeSchema>
export type InspectionStatus = z.infer<typeof inspectionStatusSchema>
export type InspectionResult = z.infer<typeof resultSchema>
export type IssueType = z.infer<typeof issueTypeSchema>

const summarySchema = z.object({
  id: z.string(),
  placeId: z.string(),
  placeName: z.string(),
  type: inspectionTypeSchema,
  status: inspectionStatusSchema,
  residentName: z.string().nullable(),
  recipientName: z.string().nullable(),
  startedAt: z.string(),
  completedAt: z.string().nullable(),
  totalItems: z.number().int(),
  reviewedItems: z.number().int(),
  nonconformingItems: z.number().int(),
  isLegacy: z.boolean(),
})

const overviewSchema = z.object({
  canCreate: z.boolean(),
  canUpdate: z.boolean(),
  consumablePlacesCount: z.number().int().default(0),
  places: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      placeTypeName: z.string().nullable(),
      deviceCount: z.number().int(),
      inProgressCount: z.number().int(),
      lastCompletedAt: z.string().nullable(),
    }),
  ),
  activeInspections: z.array(summarySchema),
})

const placeInspectionsSchema = z.object({
  placeId: z.string(),
  placeName: z.string(),
  deviceCount: z.number().int(),
  canCreate: z.boolean(),
  canUpdate: z.boolean(),
  inspections: z.array(summarySchema),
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

const evidenceSchema = z.object({
  id: z.string(),
  contentType: z.string(),
  sizeBytes: z.number().int(),
  createdAt: z.string(),
})

const itemSchema = z.object({
  id: z.string(),
  deviceId: z.string().nullable(),
  position: z.number().int(),
  name: z.string(),
  expectedQuantity: z.number().int(),
  observedQuantity: z.number().int().nullable(),
  affectedQuantity: z.number().int().nullable(),
  result: resultSchema,
  issueType: issueTypeSchema.nullable(),
  observation: z.string().nullable(),
  evidence: z.array(evidenceSchema),
})

const detailSchema = z.object({
  id: z.string(),
  placeId: z.string(),
  condoId: z.string(),
  placeName: z.string(),
  type: inspectionTypeSchema,
  status: inspectionStatusSchema,
  signoffStatus: signoffStatusSchema,
  residentId: z.string().nullable(),
  residentName: z.string().nullable(),
  blockId: z.string().nullable(),
  blockName: z.string().nullable(),
  unityId: z.string().nullable(),
  unityName: z.string().nullable(),
  recipientName: z.string().nullable(),
  recipientEmail: z.string().nullable(),
  sendReceipt: z.boolean(),
  performedByName: z.string().nullable(),
  version: z.number().int(),
  startedAt: z.string(),
  completedAt: z.string().nullable(),
  canUpdate: z.boolean(),
  items: z.array(itemSchema),
  signature: z
    .object({
      id: z.string(),
      signerName: z.string(),
      statementVersion: z.string(),
      signedAt: z.string(),
    })
    .nullable(),
})

export type InventoryOverview = z.infer<typeof overviewSchema>
export type InventoryPlaceItem = InventoryOverview['places'][number]
export type InspectionSummary = z.infer<typeof summarySchema>
export type PlaceInspectionsData = z.infer<typeof placeInspectionsSchema>
export type InventoryFormOptions = z.infer<typeof formOptionsSchema>
export type InspectionDetail = z.infer<typeof detailSchema>
export type InspectionItem = z.infer<typeof itemSchema>

function parseOrThrow<T>(schema: z.ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw)
  if (!parsed.success) throw new AppError('invalid_response', 'Resposta inesperada do servidor.')
  return parsed.data
}

export const inventoryApi = {
  async overview(condoId: string) {
    const data = await executeGraphql(MobileInventoryPlacesDocument, { condoId })
    return parseOrThrow(overviewSchema, data.mobileInventoryPlaces)
  },

  async placeInspections(placeId: string, limit = 30, offset = 0) {
    const data = await executeGraphql(MobilePlaceInspectionsDocument, { placeId, limit, offset })
    return parseOrThrow(placeInspectionsSchema, data.mobilePlaceInspections)
  },

  async formOptions(condoId: string) {
    const data = await executeGraphql(MobileInventoryFormOptionsDocument, { condoId })
    return parseOrThrow(formOptionsSchema, data.mobileInventoryFormOptions)
  },

  async inspection(id: string) {
    const data = await executeGraphql(MobileInventoryInspectionDocument, { id })
    return parseOrThrow(detailSchema, data.mobileInventoryInspection)
  },

  async start(input: {
    placeId: string
    type: InspectionType
    residentId?: string
    blockId?: string
    unityId?: string
    recipientName?: string
    recipientEmail?: string
    sendReceipt: boolean
  }) {
    const data = await executeGraphql(MobileStartInventoryInspectionDocument, {
      data: {
        placeId: input.placeId,
        type: input.type as InventoryInspectionType,
        residentId: input.residentId || undefined,
        blockId: input.blockId || undefined,
        unityId: input.unityId || undefined,
        recipientName: input.recipientName?.trim() || undefined,
        recipientEmail: input.recipientEmail?.trim() || undefined,
        sendReceipt: input.sendReceipt,
      },
    })
    return data.mobileStartInventoryInspection.id
  },

  async updateItem(input: {
    inspectionId: string
    itemId: string
    expectedVersion: number
    result: InspectionResult
    issueType?: IssueType
    observedQuantity?: number
    affectedQuantity?: number
    observation?: string
  }) {
    const data = await executeGraphql(MobileUpdateInventoryInspectionItemDocument, {
      data: {
        inspectionId: input.inspectionId,
        itemId: input.itemId,
        expectedVersion: input.expectedVersion,
        result: input.result as InventoryInspectionResult,
        issueType: input.issueType as InventoryIssueType | undefined,
        observedQuantity: input.observedQuantity,
        affectedQuantity: input.affectedQuantity,
        observation: input.observation?.trim() || undefined,
      },
    })
    return data.mobileUpdateInventoryInspectionItem
  },

  async requestSignoff(id: string, expectedVersion: number) {
    const data = await executeGraphql(MobileRequestInventoryInspectionSignoffDocument, {
      id,
      expectedVersion,
    })
    return data.mobileRequestInventoryInspectionSignoff
  },
}
