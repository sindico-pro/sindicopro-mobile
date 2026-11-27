import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useSession } from '@/features/auth/session/session-provider'

import {
  movingsApi,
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

  const updateStatus = useMutation({
    mutationFn: async (input: { id: string; status: 'COMPLETED' | 'CANCELLED' }) => {
      await movingsApi.updateStatus(input.id, input.status)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['movings'] }),
        queryClient.invalidateQueries({ queryKey: ['home'] }),
        personId
          ? queryClient.invalidateQueries({ queryKey: ['moving', personId, input.id] })
          : Promise.resolve(),
      ])
    },
  })

  return { updateStatus }
}
