import {
  formatPatrolDistance,
  formatPatrolDuration,
  formatPatrolTimer,
  haversineMeters,
  severityLabelPt,
  statusLabelPt,
} from '../offline-queue'

describe('patrol mobile helpers', () => {
  it('formats timer and duration cleanly', () => {
    expect(formatPatrolTimer(0)).toBe('00:00:00')
    expect(formatPatrolTimer(3665)).toBe('01:01:05')
    expect(formatPatrolDuration(150)).toBe('2 min')
    expect(formatPatrolDuration(3720)).toBe('1h 2min')
    expect(formatPatrolDuration(null)).toBe('—')
  })

  it('formats distance and computes haversine meters', () => {
    expect(formatPatrolDistance(340)).toBe('340 m')
    expect(formatPatrolDistance(1450)).toBe('1,45 km')
    expect(formatPatrolDistance(0)).toBe('—')

    const dist = haversineMeters(-23.55, -46.63, -23.551, -46.63)
    expect(dist).toBeGreaterThan(105)
    expect(dist).toBeLessThan(118)
  })

  it('maps patrol status and severity labels in PT-BR', () => {
    expect(statusLabelPt('IN_PROGRESS')).toBe('Em andamento')
    expect(statusLabelPt('PAUSED')).toBe('Pausada')
    expect(severityLabelPt('CRITICAL')).toBe('Emergência')
  })
})
