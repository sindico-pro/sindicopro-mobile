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
        blockId
        unityId
        blockName
        unityName
        personName
        personPhone
        movingType
        status
        scheduledAt
        endsAt
        durationMinutes
        hasNotes
      }
      counts {
        today
        scheduled
        completed
        cancelled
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
      blockId
      unityId
      blockName
      unityName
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
      createdAt
      canUpdate
    }
  }
`)

export const MobileUpdateMovingStatusDocument = graphql(`
  mutation MobileUpdateMovingStatus($id: String!, $status: MobileMovingStatus!) {
    mobileUpdateMovingStatus(id: $id, status: $status) {
      id
      status
    }
  }
`)
