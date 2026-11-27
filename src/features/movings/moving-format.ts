import type { MovingListItem } from './api/movings-api'

export const MOVING_TIMEZONE = 'America/Sao_Paulo'

export type MovingWindow = 'UPCOMING' | 'TODAY' | 'MONTH'

export const MOVING_BLACKOUT_LABELS: Record<string, string> = {
  HOLIDAY: 'Feriado',
  ELEVATOR_MAINTENANCE: 'Manutenção de elevador',
  OTHER: 'Bloqueio na agenda',
}

function datePartsInZone(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: MOVING_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00'
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    key: `${get('year')}-${get('month')}-${get('day')}`,
  }
}

export function movingDayKey(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ''
  return datePartsInZone(parsed).key
}

export function formatMovingTime(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: MOVING_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed)
}

export function formatMovingTimeRange(scheduledAt: string, endsAt: string): string {
  const start = formatMovingTime(scheduledAt)
  const end = formatMovingTime(endsAt)
  return start && end ? `${start} – ${end}` : start
}

export function formatMovingFullDate(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: MOVING_TIMEZONE,
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed)
}

export function formatMovingDayHeader(dayKey: string, now = new Date()): string {
  const todayKey = datePartsInZone(now).key
  const tomorrowKey = datePartsInZone(new Date(now.getTime() + 86_400_000)).key
  const anchor = new Date(`${dayKey}T12:00:00-03:00`)
  const shortDate = new Intl.DateTimeFormat('pt-BR', {
    timeZone: MOVING_TIMEZONE,
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  }).format(anchor)
  if (dayKey === todayKey) return `Hoje · ${shortDate}`
  if (dayKey === tomorrowKey) return `Amanhã · ${shortDate}`
  return shortDate.charAt(0).toUpperCase() + shortDate.slice(1)
}

export function computeMovingRange(
  window: MovingWindow,
  monthOffset: number,
  now = new Date(),
): { rangeStart: string; rangeEnd: string; monthLabel: string } {
  const today = datePartsInZone(now)
  const monthDate = new Date(Date.UTC(today.year, today.month - 1 + monthOffset, 15))
  const monthLabel = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(monthDate)
  const capitalizedMonth = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)

  if (window === 'TODAY') {
    const start = new Date(`${today.key}T00:00:00-03:00`)
    const end = new Date(`${today.key}T23:59:59.999-03:00`)
    return {
      rangeStart: start.toISOString(),
      rangeEnd: end.toISOString(),
      monthLabel: capitalizedMonth,
    }
  }

  if (window === 'UPCOMING') {
    const start = new Date(`${today.key}T00:00:00-03:00`)
    const end = new Date(start.getTime() + 45 * 86_400_000)
    return {
      rangeStart: start.toISOString(),
      rangeEnd: end.toISOString(),
      monthLabel: capitalizedMonth,
    }
  }

  const targetYear = monthDate.getUTCFullYear()
  const targetMonth = monthDate.getUTCMonth()
  const firstDay = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-01`
  const lastDayNum = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate()
  const lastDay = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(lastDayNum).padStart(2, '0')}`
  return {
    rangeStart: new Date(`${firstDay}T00:00:00-03:00`).toISOString(),
    rangeEnd: new Date(`${lastDay}T23:59:59.999-03:00`).toISOString(),
    monthLabel: capitalizedMonth,
  }
}

export function groupMovingsByDay(items: MovingListItem[], now = new Date()) {
  const map = new Map<string, MovingListItem[]>()
  for (const item of items) {
    const key = movingDayKey(item.scheduledAt)
    const bucket = map.get(key) ?? []
    bucket.push(item)
    map.set(key, bucket)
  }
  return [...map.entries()].map(([dayKey, data]) => ({
    dayKey,
    title: formatMovingDayHeader(dayKey, now),
    data,
  }))
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '')
}

export function buildWhatsAppUrl(phone: string): string | null {
  const digits = sanitizePhoneDigits(phone)
  if (digits.length < 10) return null
  const withCountry = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`
  return `https://wa.me/${withCountry}`
}
