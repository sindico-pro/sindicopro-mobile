import { readTokenExpiration } from '@/features/auth/session/token'
import { getGraphqlUrl } from '@/lib/env'
import { getAuthBridge } from '@/lib/graphql/auth-bridge'
import { AppError } from '@/lib/graphql/errors'

const REFRESH_LEEWAY_MS = 60_000

export function serverBaseUrl(graphqlUrl = getGraphqlUrl()): string {
  const endpoint = new URL(graphqlUrl)
  endpoint.pathname = endpoint.pathname.replace(/\/graphql\/?$/, '')
  endpoint.search = ''
  endpoint.hash = ''
  return endpoint.toString().replace(/\/$/, '')
}

export function serverUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${serverBaseUrl()}${normalized}`
}

export async function ensureFreshAccessToken(): Promise<string> {
  const bridge = getAuthBridge()
  let token = bridge?.getAccessToken() ?? null
  const expiration = token ? readTokenExpiration(token) : null
  const nearExpiry = expiration === null || expiration * 1000 - Date.now() <= REFRESH_LEEWAY_MS

  if ((!token || nearExpiry) && bridge) {
    const version = bridge.getSessionVersion()
    const result = await bridge.refreshSession()
    if (bridge.getSessionVersion() !== version) {
      throw new AppError('cancelled', 'Solicitação cancelada.')
    }
    if (result === 'unauthenticated') {
      bridge.onSessionInvalid()
      throw new AppError('unauthenticated', 'Entre novamente.')
    }
    if (result === 'unavailable' && !token) {
      throw new AppError('network', 'Não foi possível confirmar sua sessão. Tente novamente.')
    }
    token = bridge.getAccessToken()
  }

  if (!token) throw new AppError('unauthenticated', 'Entre novamente.')
  return token
}

export function authImageHeaders(): Record<string, string> | undefined {
  const token = getAuthBridge()?.getAccessToken()
  return token ? { Authorization: `Bearer ${token}` } : undefined
}

async function readErrorMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { message?: string | string[] }
    const raw = Array.isArray(body.message) ? body.message[0] : body.message
    const clean = typeof raw === 'string' ? raw.trim() : ''
    if (clean && clean.length <= 220) return clean
    return fallback
  } catch {
    return fallback
  }
}

export async function authenticatedMultipartPost<T = unknown>(input: {
  path: string
  formData: FormData
  timeoutMs?: number
  fallbackMessage?: string
  fetch?: typeof fetch
}): Promise<T> {
  const token = await ensureFreshAccessToken()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), input.timeoutMs ?? 30_000)
  const fallback = input.fallbackMessage ?? 'Não foi possível enviar o arquivo. Tente novamente.'

  try {
    const response = await (input.fetch ?? fetch)(serverUrl(input.path), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      body: input.formData,
      signal: controller.signal,
    })

    if (response.status === 401) {
      throw new AppError('unauthenticated', 'Sua sessão expirou. Entre novamente.')
    }
    if (response.status === 403) {
      throw new AppError('forbidden', 'Você não tem acesso a este recurso.')
    }
    if (response.status === 409) {
      throw new AppError(
        'conflict',
        await readErrorMessage(response, 'Este registro foi alterado. Atualize para continuar.'),
      )
    }
    if (response.status === 413) {
      throw new AppError('bad_request', 'O arquivo deve ter no máximo 6 MB.')
    }
    if (response.status === 400) {
      throw new AppError('bad_request', await readErrorMessage(response, fallback))
    }
    if (!response.ok) {
      throw new AppError('server', fallback, { statusCode: response.status })
    }

    try {
      return (await response.json()) as T
    } catch {
      return undefined as T
    }
  } catch (error) {
    if (controller.signal.aborted) {
      throw new AppError('timeout', 'O envio demorou demais. Tente novamente.')
    }
    if (error instanceof AppError) throw error
    throw new AppError('network', 'Sem conexão para enviar o arquivo. Tente novamente.', {
      cause: error,
    })
  } finally {
    clearTimeout(timeout)
  }
}
