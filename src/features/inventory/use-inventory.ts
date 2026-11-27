import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useSession } from '@/features/auth/session/session-provider'
import { AppError, errorMessage } from '@/lib/graphql/errors'

import {
  inventoryApi,
  type InspectionDetail,
  type InspectionResult,
  type InspectionType,
  type IssueType,
} from './api/inventory-api'
import {
  submitInspectionSignature,
  uploadInspectionEvidence,
} from './api/inventory-media'

export function useInventoryOverview(personId: string | null, condoId: string | null) {
  return useQuery({
    queryKey: ['inventory-overview', personId, condoId],
    enabled: Boolean(personId && condoId),
    queryFn: () => inventoryApi.overview(condoId!),
  })
}

export function usePlaceInspections(personId: string | null, placeId: string | null) {
  return useQuery({
    queryKey: ['place-inspections', personId, placeId],
    enabled: Boolean(personId && placeId),
    queryFn: () => inventoryApi.placeInspections(placeId!),
  })
}

export function useInventoryFormOptions(personId: string | null, condoId: string | null) {
  return useQuery({
    queryKey: ['inventory-form-options', personId, condoId],
    enabled: Boolean(personId && condoId),
    queryFn: () => inventoryApi.formOptions(condoId!),
  })
}

export function useInventoryInspection(personId: string | null, id: string | null) {
  return useQuery({
    queryKey: ['inventory-inspection', personId, id],
    enabled: Boolean(personId && id),
    queryFn: () => inventoryApi.inspection(id!),
  })
}

export function useStartInspection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      placeId: string
      type: InspectionType
      residentId?: string
      blockId?: string
      unityId?: string
      recipientName?: string
      recipientEmail?: string
      sendReceipt: boolean
    }) => {
      const id = await inventoryApi.start(input)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['inventory-overview'] }),
        queryClient.invalidateQueries({ queryKey: ['place-inspections'] }),
        queryClient.invalidateQueries({ queryKey: ['home'] }),
      ])
      return id
    },
  })
}

export type SaveItemPayload = {
  itemId: string
  result: InspectionResult
  issueType?: IssueType
  observedQuantity?: number
  affectedQuantity?: number
  observation?: string
  photoUris?: string[]
}

export function useInspectionRunner(inspection: InspectionDetail | undefined) {
  const queryClient = useQueryClient()
  const { user } = useSession()
  const personId = user?.id ?? null

  const versionRef = useRef<number>(inspection?.version ?? 1)
  const queueRef = useRef<Promise<unknown>>(Promise.resolve())
  const [pendingCount, setPendingCount] = useState(0)
  const [savingItemIds, setSavingItemIds] = useState<Record<string, boolean>>({})
  const [conflict, setConflict] = useState(false)
  const [lastError, setLastError] = useState<string | null>(null)
  const [advancing, setAdvancing] = useState(false)
  const [signing, setSigning] = useState(false)

  useEffect(() => {
    if (inspection && pendingCount === 0) {
      versionRef.current = inspection.version
    }
  }, [inspection, pendingCount])

  const invalidateAll = useCallback(
    async (inspectionId: string) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['inventory-overview'] }),
        queryClient.invalidateQueries({ queryKey: ['place-inspections'] }),
        queryClient.invalidateQueries({ queryKey: ['home'] }),
        personId
          ? queryClient.invalidateQueries({
              queryKey: ['inventory-inspection', personId, inspectionId],
            })
          : Promise.resolve(),
      ])
    },
    [personId, queryClient],
  )

  const enqueue = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    setPendingCount((count) => count + 1)
    const next = queueRef.current
      .catch(() => undefined)
      .then(task)
      .finally(() => {
        setPendingCount((count) => Math.max(0, count - 1))
      })
    queueRef.current = next
    return next
  }, [])

  const saveItem = useCallback(
    async (payload: SaveItemPayload) => {
      if (!inspection) return
      setLastError(null)
      setSavingItemIds((current) => ({ ...current, [payload.itemId]: true }))

      try {
        await enqueue(async () => {
          const updated = await inventoryApi.updateItem({
            inspectionId: inspection.id,
            itemId: payload.itemId,
            expectedVersion: versionRef.current,
            result: payload.result,
            issueType: payload.issueType,
            observedQuantity: payload.observedQuantity,
            affectedQuantity: payload.affectedQuantity,
            observation: payload.observation,
          })
          versionRef.current = updated.version

          if (payload.result === 'NONCONFORMING' && payload.photoUris?.length) {
            for (const uri of payload.photoUris) {
              await uploadInspectionEvidence({
                inspectionId: inspection.id,
                itemId: payload.itemId,
                uri,
              })
            }
          }

          await invalidateAll(inspection.id)
        })
      } catch (caught) {
        if (caught instanceof AppError && caught.type === 'conflict') {
          setConflict(true)
        }
        setLastError(errorMessage(caught))
        throw caught
      } finally {
        setSavingItemIds((current) => {
          const next = { ...current }
          delete next[payload.itemId]
          return next
        })
      }
    },
    [enqueue, inspection, invalidateAll],
  )

  const requestSignoff = useCallback(async () => {
    if (!inspection) return
    setLastError(null)
    setAdvancing(true)
    try {
      await enqueue(async () => {
        const updated = await inventoryApi.requestSignoff(inspection.id, versionRef.current)
        versionRef.current = updated.version
        await invalidateAll(inspection.id)
      })
    } catch (caught) {
      if (caught instanceof AppError && caught.type === 'conflict') {
        setConflict(true)
      }
      setLastError(errorMessage(caught))
      throw caught
    } finally {
      setAdvancing(false)
    }
  }, [enqueue, inspection, invalidateAll])

  const sign = useCallback(
    async (signerName: string, pngBytes: Uint8Array) => {
      if (!inspection) return
      setLastError(null)
      setSigning(true)
      try {
        await submitInspectionSignature({
          inspectionId: inspection.id,
          signerName,
          pngBytes,
        })
        await invalidateAll(inspection.id)
      } catch (caught) {
        if (caught instanceof AppError && caught.type === 'conflict') {
          setConflict(true)
        }
        setLastError(errorMessage(caught))
        throw caught
      } finally {
        setSigning(false)
      }
    },
    [inspection, invalidateAll],
  )

  const clearConflict = useCallback(() => {
    setConflict(false)
    setLastError(null)
  }, [])

  return {
    saveItem,
    requestSignoff,
    sign,
    clearConflict,
    savingItemIds,
    busy: pendingCount > 0 || advancing || signing,
    advancing,
    signing,
    conflict,
    lastError,
  }
}
