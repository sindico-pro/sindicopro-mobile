import { useQuery } from '@tanstack/react-query'

import {
  fetchMyActivePatrol,
  fetchPatrolAiAccess,
  fetchPatrolDetail,
  fetchPatrolRoutes,
  fetchPatrolsList,
} from './api/patrol-api'

export function usePatrolsList(condoId: string | null) {
  return useQuery({
    queryKey: ['patrols', condoId],
    enabled: Boolean(condoId),
    queryFn: () =>
      fetchPatrolsList({
        condo_id: condoId!,
        page: 1,
        page_size: 30,
      }),
  })
}

export function useMyActivePatrol(condoId: string | null, enabled = true) {
  return useQuery({
    queryKey: ['patrol-active', condoId],
    enabled: Boolean(condoId) && enabled,
    queryFn: () => fetchMyActivePatrol(condoId),
  })
}

export function usePatrolDetail(patrolId: string | null) {
  return useQuery({
    queryKey: ['patrol-detail', patrolId],
    enabled: Boolean(patrolId),
    queryFn: () => fetchPatrolDetail(patrolId!),
  })
}

export function usePatrolRoutes(condoId: string | null) {
  return useQuery({
    queryKey: ['patrol-routes', condoId],
    enabled: Boolean(condoId),
    queryFn: () => fetchPatrolRoutes(condoId!),
  })
}

export function usePatrolAiAccess() {
  return useQuery({
    queryKey: ['patrol-ai-access'],
    staleTime: 5 * 60 * 1000,
    queryFn: () => fetchPatrolAiAccess(),
  })
}
