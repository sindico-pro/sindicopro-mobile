import { File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'

export interface QueuedMobileCheckpoint {
  client_event_id: string
  kind: 'MANUAL' | 'AUTO_BREADCRUMB' | 'QR_SCAN'
  latitude: number
  longitude: number
  accuracy_meters?: number | null
  speed_mps?: number | null
  label?: string | null
  qr_token?: string | null
  recorded_at: string
}

export interface QueuedMobileIncident {
  client_event_id: string
  title?: string | null
  description?: string | null
  category: string
  severity: string
  latitude?: number | null
  longitude?: number | null
  accuracy_meters?: number | null
  location_label?: string | null
  localPhotoUris: string[]
  localAudioUri?: string | null
  audioDurationSeconds?: number | null
  auto_create_occurrence?: boolean
  recorded_at: string
}

export interface PatrolOfflineQueue {
  checkpoints: QueuedMobileCheckpoint[]
  incidents: QueuedMobileIncident[]
}

export const PATROL_CATEGORIES = [
  { key: 'SECURITY', label: 'Segurança' },
  { key: 'ACCESS_GATE', label: 'Portão' },
  { key: 'LIGHTING', label: 'Iluminação' },
  { key: 'MAINTENANCE', label: 'Manutenção' },
  { key: 'LEAK_UTILITY', label: 'Vazamento' },
  { key: 'PARKING', label: 'Garagem' },
  { key: 'NOISE', label: 'Barulho' },
  { key: 'CLEANING', label: 'Limpeza' },
  { key: 'EMERGENCY', label: 'Emergência' },
  { key: 'OTHER', label: 'Outros' },
] as const

export const PATROL_SEVERITIES = [
  { key: 'LOW', label: 'Baixa', color: '#0284c7' },
  { key: 'MEDIUM', label: 'Atenção', color: '#d97706' },
  { key: 'HIGH', label: 'Alta', color: '#ea580c' },
  { key: 'CRITICAL', label: 'Emergência', color: '#dc2626' },
] as const

export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatPatrolTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

export function formatPatrolDuration(seconds?: number | null): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return '—'
  const total = Math.floor(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  if (h > 0) return `${h}h ${m}min`
  if (m > 0) return `${m} min`
  return `${total}s`
}

export function formatPatrolDistance(meters?: number | null): string {
  if (meters == null || !Number.isFinite(meters) || meters <= 0) return '—'
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(2).replace('.', ',')} km`
}

export function statusLabelPt(status: string): string {
  switch (status) {
    case 'IN_PROGRESS':
      return 'Em andamento'
    case 'PAUSED':
      return 'Pausada'
    case 'COMPLETED':
      return 'Concluída'
    case 'CANCELLED':
      return 'Cancelada'
    case 'SCHEDULED':
      return 'Agendada'
    default:
      return status
  }
}

export function severityLabelPt(severity: string): string {
  switch (severity) {
    case 'INFO':
      return 'Observação'
    case 'LOW':
      return 'Baixa'
    case 'MEDIUM':
      return 'Atenção'
    case 'HIGH':
      return 'Alta'
    case 'CRITICAL':
      return 'Emergência'
    default:
      return severity
  }
}

const EMPTY_QUEUE: PatrolOfflineQueue = { checkpoints: [], incidents: [] }

function queueFile(patrolId: string): File {
  const safeId = patrolId.replace(/[^a-zA-Z0-9_-]/g, '_')
  return new File(Paths.document, `patrol-queue-${safeId}.json`)
}

export async function loadPatrolOfflineQueue(
  patrolId: string,
): Promise<PatrolOfflineQueue> {
  try {
    if (Platform.OS === 'web') {
      const raw = globalThis.localStorage?.getItem(`patrol-queue-${patrolId}`)
      if (!raw) return { checkpoints: [], incidents: [] }
      return JSON.parse(raw) as PatrolOfflineQueue
    }
    const file = queueFile(patrolId)
    if (!file.exists) return { checkpoints: [], incidents: [] }
    const raw = await file.text()
    const parsed = JSON.parse(raw) as Partial<PatrolOfflineQueue>
    return {
      checkpoints: Array.isArray(parsed.checkpoints) ? parsed.checkpoints : [],
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [],
    }
  } catch {
    return { ...EMPTY_QUEUE, checkpoints: [], incidents: [] }
  }
}

export async function savePatrolOfflineQueue(
  patrolId: string,
  queue: PatrolOfflineQueue,
): Promise<void> {
  const serialized = JSON.stringify(queue)
  try {
    if (Platform.OS === 'web') {
      if (queue.checkpoints.length === 0 && queue.incidents.length === 0) {
        globalThis.localStorage?.removeItem(`patrol-queue-${patrolId}`)
      } else {
        globalThis.localStorage?.setItem(`patrol-queue-${patrolId}`, serialized)
      }
      return
    }
    const file = queueFile(patrolId)
    if (queue.checkpoints.length === 0 && queue.incidents.length === 0) {
      if (file.exists) file.delete()
      return
    }
    file.write(serialized)
  } catch {
    /* ignore storage errors */
  }
}

export async function enqueueOfflineCheckpoint(
  patrolId: string,
  cp: QueuedMobileCheckpoint,
): Promise<PatrolOfflineQueue> {
  const current = await loadPatrolOfflineQueue(patrolId)
  const next: PatrolOfflineQueue = {
    ...current,
    checkpoints: [...current.checkpoints, cp],
  }
  await savePatrolOfflineQueue(patrolId, next)
  return next
}

export async function enqueueOfflineIncident(
  patrolId: string,
  inc: QueuedMobileIncident,
): Promise<PatrolOfflineQueue> {
  const current = await loadPatrolOfflineQueue(patrolId)
  const next: PatrolOfflineQueue = {
    ...current,
    incidents: [...current.incidents, inc],
  }
  await savePatrolOfflineQueue(patrolId, next)
  return next
}
