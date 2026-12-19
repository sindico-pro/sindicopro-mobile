import { graphql } from '@/lib/graphql/__generated__/gql'

export const MobileMovingsDocument = graphql(`
  query MobileMovings(
    $condoId: String!
    $status: MobileMovingStatus
    $movingType: MobileMovingType
    $rangeStart: DateTime
    $rangeEnd: DateTime
    $search: String
    $limit: Int
    $offset: Int
  ) {
    mobileMovings(
      condoId: $condoId
      status: $status
      movingType: $movingType
      rangeStart: $rangeStart
      rangeEnd: $rangeEnd
      search: $search
      limit: $limit
      offset: $offset
    ) {
      items {
        id
        condoId
        protocol
        blockId
        unityId
        blockName
        unityName
        blockLabel
        unityLabel
        personName
        personPhone
        movingType
        status
        scheduledAt
        endsAt
        durationMinutes
        hasNotes
        carrierName
        vehiclePlate
        crewCount
        damageReported
      }
      counts {
        today
        scheduled
        completed
        cancelled
        inProgress
        pendingApproval
      }
      upcomingBlackouts {
        id
        reason
        note
        startsAt
        endsAt
      }
      canUpdate
    }
  }
`)

export const MobileMovingDocument = graphql(`
  query MobileMoving($id: String!) {
    mobileMoving(id: $id) {
      id
      condoId
      protocol
      blockId
      unityId
      blockName
      unityName
      blockLabel
      unityLabel
      personName
      personEmail
      personPhone
      whoAreYou
      movingType
      status
      scheduledAt
      endsAt
      durationMinutes
      notes
      internalNotes
      carrierName
      vehiclePlate
      crewMembers {
        name
        document
        checked
      }
      termsAcceptedAt
      checkedInAt
      elevatorProtected
      crewVerified
      checkedOutAt
      completionNotes
      damageReported
      damageNotes
      linkedOccurrenceId
      cancelReason
      rejectionReason
      photos {
        id
        stage
        url
        thumbUrl
        caption
        createdAt
      }
      events {
        id
        actorType
        actorName
        eventType
        summary
        createdAt
      }
      createdAt
      canUpdate
      canCreateOccurrence
    }
  }
`)

export const MobileLookupMovingByCodeDocument = graphql(`
  query MobileLookupMovingByCode($code: String!) {
    mobileLookupMovingByCode(code: $code) {
      id
      protocol
    }
  }
`)

export const MobileUpdateMovingStatusDocument = graphql(`
  mutation MobileUpdateMovingStatus(
    $id: String!
    $status: MobileMovingStatus!
    $reason: String
  ) {
    mobileUpdateMovingStatus(id: $id, status: $status, reason: $reason) {
      id
      status
    }
  }
`)

export const MobileCheckInMovingDocument = graphql(`
  mutation MobileCheckInMoving(
    $id: String!
    $elevatorProtected: Boolean
    $crewVerified: Boolean
    $carrierName: String
    $vehiclePlate: String
    $crewMembers: [MovingCrewMemberInput!]
    $internalNotes: String
  ) {
    mobileCheckInMoving(
      id: $id
      elevatorProtected: $elevatorProtected
      crewVerified: $crewVerified
      carrierName: $carrierName
      vehiclePlate: $vehiclePlate
      crewMembers: $crewMembers
      internalNotes: $internalNotes
    ) {
      id
      status
    }
  }
`)

export const MobileCompleteMovingDocument = graphql(`
  mutation MobileCompleteMoving(
    $id: String!
    $completionNotes: String
    $damageReported: Boolean
    $damageNotes: String
  ) {
    mobileCompleteMoving(
      id: $id
      completionNotes: $completionNotes
      damageReported: $damageReported
      damageNotes: $damageNotes
    ) {
      id
      status
      damageReported
    }
  }
`)

export const MobileApproveMovingDocument = graphql(`
  mutation MobileApproveMoving($id: String!) {
    mobileApproveMoving(id: $id) {
      id
      status
    }
  }
`)

export const MobileRejectMovingDocument = graphql(`
  mutation MobileRejectMoving($id: String!, $reason: String!) {
    mobileRejectMoving(id: $id, reason: $reason) {
      id
      status
    }
  }
`)

export const MobileCreateMovingOccurrenceDocument = graphql(`
  mutation MobileCreateMovingOccurrence(
    $id: String!
    $title: String
    $description: String
  ) {
    mobileCreateMovingOccurrence(
      id: $id
      title: $title
      description: $description
    ) {
      id
      linkedOccurrenceId
    }
  }
`)
