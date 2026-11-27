export function formatWaitingMinutes(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes))
  if (safe < 60) return `${safe} min`
  if (safe < 1440) return `${Math.floor(safe / 60)} h`
  return `${Math.floor(safe / 1440)} d`
}

export function isLongWait(minutes: number): boolean {
  return minutes >= 48 * 60
}

export const PACKAGE_EVENT_LABELS: Record<string, string> = {
  REGISTERED: 'Encomenda registrada',
  EMAIL_ATTEMPTED: 'Envio de e-mail iniciado',
  EMAIL_SENT: 'E-mail enviado ao destinatário',
  EMAIL_FAILED: 'Falha no envio do e-mail',
  PICKED_UP: 'Retirada registrada',
  CANCELED: 'Registro cancelado',
  DERIVED_FROM: 'Criada a partir de registro cancelado',
  DERIVED_TO: 'Originou um novo registro',
}
