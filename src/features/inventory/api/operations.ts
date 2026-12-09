import { graphql } from '@/lib/graphql/__generated__/gql'

export const MobileInventoryPlacesDocument = graphql(`
  query MobileInventoryPlaces($condoId: String!) {
    mobileInventoryPlaces(condoId: $condoId) {
      canCreate
      canUpdate
      consumablePlacesCount
      places {
        id
        name
        placeTypeName
        deviceCount
        inProgressCount
        lastCompletedAt
      }
      activeInspections {
        id
        placeId
        placeName
        type
        status
        residentName
        recipientName
        startedAt
        completedAt
        totalItems
        reviewedItems
        nonconformingItems
        isLegacy
      }
    }
  }
`)

export const MobilePlaceInspectionsDocument = graphql(`
  query MobilePlaceInspections($placeId: String!, $limit: Int, $offset: Int) {
    mobilePlaceInspections(placeId: $placeId, limit: $limit, offset: $offset) {
      placeId
      placeName
      deviceCount
      canCreate
      canUpdate
      inspections {
        id
        placeId
        placeName
        type
        status
        residentName
        recipientName
        startedAt
        completedAt
        totalItems
        reviewedItems
        nonconformingItems
        isLegacy
      }
    }
  }
`)

export const MobileInventoryFormOptionsDocument = graphql(`
  query MobileInventoryFormOptions($condoId: String!) {
    mobileInventoryFormOptions(condoId: $condoId) {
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

export const MobileInventoryInspectionDocument = graphql(`
  query MobileInventoryInspection($id: String!) {
    mobileInventoryInspection(id: $id) {
      id
      placeId
      condoId
      placeName
      type
      status
      signoffStatus
      residentId
      residentName
      blockId
      blockName
      unityId
      unityName
      recipientName
      recipientEmail
      sendReceipt
      performedByName
      version
      startedAt
      completedAt
      canUpdate
      items {
        id
        deviceId
        position
        name
        expectedQuantity
        observedQuantity
        affectedQuantity
        result
        issueType
        observation
        evidence {
          id
          contentType
          sizeBytes
          createdAt
        }
      }
      signature {
        id
        signerName
        statementVersion
        signedAt
      }
    }
  }
`)

export const MobileStartInventoryInspectionDocument = graphql(`
  mutation MobileStartInventoryInspection($data: MobileStartInventoryInspectionInput!) {
    mobileStartInventoryInspection(data: $data) {
      id
    }
  }
`)

export const MobileUpdateInventoryInspectionItemDocument = graphql(`
  mutation MobileUpdateInventoryInspectionItem($data: MobileUpdateInventoryInspectionItemInput!) {
    mobileUpdateInventoryInspectionItem(data: $data) {
      id
      version
      status
      items {
        id
        result
        issueType
        observedQuantity
        affectedQuantity
        observation
        evidence {
          id
          contentType
          sizeBytes
          createdAt
        }
      }
    }
  }
`)

export const MobileRequestInventoryInspectionSignoffDocument = graphql(`
  mutation MobileRequestInventoryInspectionSignoff($id: String!, $expectedVersion: Int!) {
    mobileRequestInventoryInspectionSignoff(id: $id, expectedVersion: $expectedVersion) {
      id
      version
      status
    }
  }
`)
