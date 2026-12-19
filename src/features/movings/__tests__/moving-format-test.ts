import {
  buildWhatsAppUrl,
  computeMovingRange,
  formatMovingTimeRange,
  groupMovingsByDay,
} from '@/features/movings/moving-format'

describe('mudanças helpers', () => {
  it('agrupa agendamentos por dia em America/Sao_Paulo e formata janela horária', () => {
    const now = new Date('2026-11-27T12:00:00.000Z')
    const sections = groupMovingsByDay(
      [
        {
          id: '1',
          condoId: 'c1',
          protocol: 'MUD-2026-0001',
          blockId: null,
          unityId: null,
          blockName: 'Torre A',
          unityName: '101',
          blockLabel: 'Torre',
          unityLabel: 'Apartamento',
          personName: 'Carlos',
          personPhone: '(48) 99999-1234',
          movingType: 'IN',
          status: 'SCHEDULED',
          scheduledAt: '2026-11-27T11:00:00.000Z',
          endsAt: '2026-11-27T14:00:00.000Z',
          durationMinutes: 180,
          hasNotes: false,
          carrierName: null,
          vehiclePlate: null,
          crewCount: 0,
          damageReported: false,
        },
        {
          id: '2',
          condoId: 'c1',
          protocol: 'MUD-2026-0002',
          blockId: null,
          unityId: null,
          blockName: 'Torre B',
          unityName: '202',
          blockLabel: 'Torre',
          unityLabel: 'Apartamento',
          personName: 'Ana',
          personPhone: '48988887777',
          movingType: 'OUT',
          status: 'SCHEDULED',
          scheduledAt: '2026-11-28T13:00:00.000Z',
          endsAt: '2026-11-28T15:00:00.000Z',
          durationMinutes: 120,
          hasNotes: true,
          carrierName: 'TransLog',
          vehiclePlate: 'ABC1D23',
          crewCount: 2,
          damageReported: false,
        },
      ],
      now,
    )

    expect(sections).toHaveLength(2)
    expect(sections[0].title).toContain('Hoje')
    expect(sections[1].title).toContain('Amanhã')
    expect(formatMovingTimeRange('2026-11-27T11:00:00.000Z', '2026-11-27T14:00:00.000Z')).toBe(
      '08:00 – 11:00',
    )
  })

  it('monta URL do WhatsApp e calcula intervalos de janela', () => {
    expect(buildWhatsAppUrl('(48) 99999-1234')).toBe('https://wa.me/5548999991234')
    expect(buildWhatsAppUrl('5548999991234')).toBe('https://wa.me/5548999991234')
    expect(buildWhatsAppUrl('123')).toBeNull()

    const today = computeMovingRange('TODAY', 0, new Date('2026-11-27T15:00:00.000Z'))
    expect(today.rangeStart).toBe('2026-11-27T03:00:00.000Z')
    expect(today.rangeEnd).toBe('2026-11-28T02:59:59.999Z')
  })
})
