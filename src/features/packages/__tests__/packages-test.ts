import { registerPackageSchema } from '@/features/packages/register-package-schema'
import { formatWaitingMinutes, isLongWait } from '@/features/packages/waiting-label'

describe('encomendas helpers e validação', () => {
  it('formata o tempo de espera em minutos, horas e dias', () => {
    expect(formatWaitingMinutes(-5)).toBe('0 min')
    expect(formatWaitingMinutes(42)).toBe('42 min')
    expect(formatWaitingMinutes(135)).toBe('2 h')
    expect(formatWaitingMinutes(2880)).toBe('2 d')
    expect(isLongWait(47 * 60)).toBe(false)
    expect(isLongWait(48 * 60)).toBe(true)
  })

  it('valida dados obrigatórios de registro de encomenda', () => {
    expect(
      registerPackageSchema.safeParse({
        blockId: '',
        unityId: '',
        recipientName: 'A',
        recipientEmail: 'invalido',
      }).success,
    ).toBe(false)

    expect(
      registerPackageSchema.safeParse({
        blockId: 'blk-1',
        unityId: 'uni-1',
        recipientName: 'Maria Silva',
        recipientEmail: 'maria@example.com',
      }).success,
    ).toBe(true)
  })
})
