import { z } from 'zod'

export const registerPackageSchema = z.object({
  blockId: z.string().min(1, 'Escolha o bloco'),
  unityId: z.string().min(1, 'Escolha a unidade'),
  recipientName: z.string().trim().min(2, 'Informe o nome do destinatário'),
  recipientEmail: z.string().trim().email('Informe um e-mail válido'),
})

export type RegisterPackageValues = z.infer<typeof registerPackageSchema>
