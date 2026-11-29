import easConfig from '../../../eas.json'
import { uploadEndpoint } from '@/lib/upload-photo'

const MOBILE_OCCURRENCE_IMAGE_RE = /\.(jpe?g|png|gif|webp|heic)(\?|$)/i

describe('compatibilidade mobile com migração S3 MeuIOT', () => {
  it('mantém os aliases legados no build de produção para compatibilidade com apps instalados', () => {
    const prodEnv = easConfig.build.production.env
    expect(prodEnv.EXPO_PUBLIC_KANBAN_CARD_BUCKET_NAME).toBe('kanban-card-files')
    expect(prodEnv.EXPO_PUBLIC_REALIZATIONS_BUCKET_NAME).toBe(
      'realizations-cover-images',
    )
    expect(prodEnv.EXPO_PUBLIC_NOTIFICATIONS_BUCKET_NAME).toBe(
      'condo-notifications-files',
    )
  })

  it('constrói o endpoint POST /upload/:userId a partir da URL do GraphQL', () => {
    expect(
      uploadEndpoint('https://prod.sindicopro.adm.br/graphql', 'person-123'),
    ).toBe('https://prod.sindicopro.adm.br/upload/person-123')
  })

  it('aceita URLs pré-assinadas S3 (us-east-1) e URLs assinadas de proxy no filtro de imagens de ocorrências', () => {
    const presignedS3 =
      'https://sindicopro-prod-private-263959164812.s3.us-east-1.amazonaws.com/condos/c1/occurrences/abc-foto%20fachada+1%252-%C3%A9.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=900&X-Amz-Signature=deadbeef'
    const signedProxy =
      'https://prod.sindicopro.adm.br/storage/files/signed/eyJ0IjoicHJpdmF0ZSJ9.sig/abc-foto.png'
    const cdnPublished =
      'https://files.sindicopro.adm.br/legado/blog-images-files/blog/capa.webp'
    const pdfAttachment =
      'https://sindicopro-prod-private-263959164812.s3.us-east-1.amazonaws.com/condos/c1/occurrences/doc.pdf?X-Amz-Signature=deadbeef'

    expect(MOBILE_OCCURRENCE_IMAGE_RE.test(presignedS3)).toBe(true)
    expect(MOBILE_OCCURRENCE_IMAGE_RE.test(signedProxy)).toBe(true)
    expect(MOBILE_OCCURRENCE_IMAGE_RE.test(cdnPublished)).toBe(true)
    expect(MOBILE_OCCURRENCE_IMAGE_RE.test(pdfAttachment)).toBe(false)
  })
})
