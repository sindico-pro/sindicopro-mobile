import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useSession } from '@/features/auth/session/session-provider'

import {
  movingsApi,
  type MovingPhotoStage,
  type MovingStatusFilter,
  type MovingTypeFilter,
} from './api/movings-api'

export function useMovings(
  personId: string | null,
  condoId: string | null,
  params: {
    status: MovingStatusFilter
    movingType: MovingTypeFilter
    rangeStart: string
    rangeEnd: string
    search: string
  },
) {
  return useQuery({
    queryKey: [
      'movings',
      personId,
      condoId,
      params.status,
      params.movingType,
      params.rangeStart,
      params.rangeEnd,
      params.search.trim(),
    ],
    enabled: Boolean(personId && condoId),
    queryFn: () =>
      movingsApi.list({
        condoId: condoId!,
        status: params.status,
        movingType: params.movingType,
        rangeStart: params.rangeStart,
        rangeEnd: params.rangeEnd,
        search: params.search,
      }),
  })
}

export function useMoving(personId: string | null, id: string | null) {
  return useQuery({
    queryKey: ['moving', personId, id],
    enabled: Boolean(personId && id),
    queryFn: () => movingsApi.detail(id!),
  })
}

export function useMovingActions() {
  const queryClient = useQueryClient()
  const { user } = useSession()
  const personId = user?.id ?? null

  const invalidate = async (id: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['movings'] }),
      queryClient.invalidateQueries({ queryKey: ['home'] }),
      personId
        ? queryClient.invalidateQueries({ queryKey: ['moving', personId, id] })
        : Promise.resolve(),
    ])
  }

  const updateStatus = useMutation({
    mutationFn: async (input: {
      id: string
      status: 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
      reason?: string | null
    }) => {
      await movingsApi.updateStatus(input.id, input.status, input.reason)
      await invalidate(input.id)
    },
  })

  const checkIn = useMutation({
    mutationFn: async (input: Parameters<typeof movingsApi.checkIn>[0]) => {
      await movingsApi.checkIn(input)
      await invalidate(input.id)
    },
  })

  const complete = useMutation({
    mutationFn: async (input: Parameters<typeof movingsApi.complete>[0]) => {
      await movingsApi.complete(input)
      await invalidate(input.id)
    },
  })

  const approve = useMutation({
    mutationFn: async (id: string) => {
      await movingsApi.approve(id)
      await invalidate(id)
    },
  })

  const reject = useMutation({
    mutationFn: async (input: { id: string; reason: string }) => {
      await movingsApi.reject(input.id, input.reason)
      await invalidate(input.id)
    },
  })

  const createOccurrence = useMutation({
    mutationFn: async (input: {
      id: string
      title?: string | null
      description?: string | null
    }) => {
      const result = await movingsApi.createOccurrence(input)
      await invalidate(input.id)
      return result
    },
  })

  const uploadPhoto = useMutation({
    mutationFn: async (input: {
      bookingId: string
      uri: string
      stage: MovingPhotoStage
      caption?: string
    }) => {
      const uploaded = await movingsApi.uploadInspectionPhoto(input)
      await invalidate(input.bookingId)
      return uploaded
    },
  })

  return {
    updateStatus,
    checkIn,
    complete,
    approve,
    reject,
    createOccurrence,
    uploadPhoto,
  }
}
