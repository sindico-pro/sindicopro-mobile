import { graphql } from '@/lib/graphql/__generated__/gql'

export const MobilePackagesDocument = graphql(`
  query MobilePackages(
    $condoId: String!
    $status: MobilePackageStatus
    $search: String
    $limit: Int
    $offset: Int
  ) {
    mobilePackages(
      condoId: $condoId
      status: $status
      search: $search
      limit: $limit
      offset: $offset
    ) {
      items {
        id
        condoId
        code
        status
        blockName
        unityName
        recipientName
        registeredAt
        waitingMinutes
        coverPhotoUrl
        photoCount
        emailStatus
      }
      counts {
        awaitingPickup
        pickedUp
        canceled
      }
      canCreate
      canUpdate
    }
  }
`)

export const MobilePackageDocument = graphql(`
  query MobilePackage($id: String!) {
    mobilePackage(id: $id) {
      id
      condoId
      blockId
      unityId
      blockName
      unityName
      recipientName
      recipientEmail
      code
      status
      registeredAt
      pickedUpAt
      pickedUpByName
      canceledAt
      cancellationReason
      derivedFromPackageId
      hasNotificationAttempt
      emailStatus
      waitingMinutes
      photos {
        id
        url
        position
        createdAt
      }
      events {
        id
        type
        recipientEmail
        occurredAt
      }
      canCreate
      canUpdate
    }
  }
`)

export const MobilePackageFormOptionsDocument = graphql(`
  query MobilePackageFormOptions($condoId: String!) {
    mobilePackageFormOptions(condoId: $condoId) {
      canCreate
      blocks {
        id
        name
        unities {
          id
          name
        }
      }
      residents {
        id
        name
        email
        blockId
        unityId
        blockName
        unityName
      }
    }
  }
`)

export const MobileRegisterPackageDocument = graphql(`
  mutation MobileRegisterPackage($data: MobileRegisterPackageInput!) {
    mobileRegisterPackage(data: $data) {
      id
      code
      recipientName
      recipientEmail
      emailStatus
    }
  }
`)

export const MobilePickupPackageDocument = graphql(`
  mutation MobilePickupPackage($id: String!, $pickedUpByName: String) {
    mobilePickupPackage(id: $id, pickedUpByName: $pickedUpByName) {
      id
      status
    }
  }
`)

export const MobileCancelPackageDocument = graphql(`
  mutation MobileCancelPackage($id: String!, $reason: String!) {
    mobileCancelPackage(id: $id, reason: $reason) {
      id
      status
    }
  }
`)

export const MobileDerivePackageDocument = graphql(`
  mutation MobileDerivePackage($data: MobileDerivePackageInput!) {
    mobileDerivePackage(data: $data) {
      id
      code
      recipientName
      recipientEmail
      emailStatus
    }
  }
`)
