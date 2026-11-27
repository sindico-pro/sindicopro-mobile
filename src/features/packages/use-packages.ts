import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { useSession } from '@/features/auth/session/session-provider'
import { getPackagesBucket } from '@/lib/env'
import { AppError } from '@/lib/graphql/errors'
import { uploadPhotos } from '@/lib/upload-photo'

import { packagesApi, type PackageStatusFilter } from './api/packages-api'

export function usePackages(
  personId: string | null,
  condoId: string | null,
  status: PackageStatusFilter,
  search: string,
  limit = 30,
) {
  return useQuery({
    queryKey: ['packages', personId, condoId, status, search.trim(), limit],
    enabled: Boolean(personId && condoId),
    queryFn: () =>
      packagesApi.list({
        condoId: condoId!,
        status,
        search,
        limit,
        offset: 0,
      }),
  })
}

export function usePackage(personId: string | null, id: string | null) {
  return useQuery({
    queryKey: ['package', personId, id],
    enabled: Boolean(personId && id),
    queryFn: () => packagesApi.detail(id!),
  })
}

export function usePackageFormOptions(personId: string | null, condoId: string | null) {
  return useQuery({
    queryKey: ['package-form-options', personId, condoId],
    enabled: Boolean(personId && condoId),
    queryFn: () => packagesApi.formOptions(condoId!),
  })
}

export function usePackageActions(condoId: string | null) {
  const queryClient = useQueryClient()
  const { user } = useSession()
  const personId = user?.id ?? null
  const [busy, setBusy] = useState(false)

  async function refresh(id?: string) {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['packages'] }),
      queryClient.invalidateQueries({ queryKey: ['home'] }),
      id && personId
        ? queryClient.invalidateQueries({ queryKey: ['package', personId, id] })
        : Promise.resolve(),
    ])
  }

  function requireScope() {
    if (!personId || !condoId) throw new AppError('bad_request', 'Escolha um condomínio.')
    return { personId, condoId }
  }

  async function register(input: {
    blockId: string
    unityId: string
    recipientName: string
    recipientEmail: string
    photoUris?: string[]
  }) {
    const scope = requireScope()
    setBusy(true)
    try {
      const photoUrls = input.photoUris?.length
        ? await uploadPhotos({
            userId: scope.personId,
            condoId: scope.condoId,
            uris: input.photoUris.slice(0, 3),
            bucket: getPackagesBucket(),
            folderPath: 'packages',
          })
        : undefined
      const created = await packagesApi.register({
        condoId: scope.condoId,
        blockId: input.blockId,
        unityId: input.unityId,
        recipientName: input.recipientName,
        recipientEmail: input.recipientEmail,
        photoUrls,
      })
      await refresh(created.id)
      return created
    } finally {
      setBusy(false)
    }
  }

  async function derive(input: {
    originalPackageId: string
    blockId: string
    unityId: string
    recipientName: string
    recipientEmail: string
  }) {
    requireScope()
    setBusy(true)
    try {
      const created = await packagesApi.derive(input)
      await refresh(input.originalPackageId)
      await refresh(created.id)
      return created
    } finally {
      setBusy(false)
    }
  }

  const pickup = useMutation({
    mutationFn: async (input: { id: string; pickedUpByName?: string }) => {
      requireScope()
      await packagesApi.pickup(input.id, input.pickedUpByName)
      await refresh(input.id)
    },
  })

  const cancel = useMutation({
    mutationFn: async (input: { id: string; reason: string }) => {
      requireScope()
      await packagesApi.cancel(input.id, input.reason)
      await refresh(input.id)
    },
  })

  return { register, derive, pickup, cancel, busy }
}
