import { graphql } from '@/lib/graphql/__generated__/gql'

export const PatrolListDocument = graphql(`
  query MobilePatrolsList($input: FetchPatrolsPaginatedInput!) {
    fetchPatrolsPaginated(input: $input) {
      total
      has_more
      items {
        id
        status
        condo_id
        responsible_id
        route_id
        expected_checkpoints_count
        total_distance_meters
        checkpoints_count
        manual_checkpoints_count
        incidents_count
        open_incidents_count
        critical_incidents_count
        started_at
        ended_at
        net_duration_seconds
        is_stale
        observations
        condo {
          id
          name
        }
        responsible {
          id
          name
        }
        route {
          id
          name
          points_count
        }
      }
    }
  }
`)

export const MobileMyActivePatrolDocument = graphql(`
  query MobileMyActivePatrol($condo_id: String) {
    getMyActivePatrol(condo_id: $condo_id) {
      id
      status
      condo_id
      responsible_id
      started_at
      net_duration_seconds
      manual_checkpoints_count
      incidents_count
      condo {
        id
        name
      }
    }
  }
`)

export const MobilePatrolDetailDocument = graphql(`
  query MobilePatrolDetail($patrol_id: String!) {
    getPatrolById(patrol_id: $patrol_id) {
      id
      status
      condo_id
      responsible_id
      route_id
      expected_checkpoints_count
      total_distance_meters
      checkpoints_count
      manual_checkpoints_count
      incidents_count
      open_incidents_count
      critical_incidents_count
      started_at
      ended_at
      paused_at
      total_paused_seconds
      net_duration_seconds
      is_stale
      observations
      condo {
        id
        name
      }
      responsible {
        id
        name
      }
      route {
        id
        name
        points_count
        points {
          id
          name
          order_index
          qr_token
        }
      }
      checkpoints {
        id
        kind
        route_point_id
        route_point_name
        latitude
        longitude
        accuracy_meters
        label
        observations
        recorded_at
      }
      incidents {
        id
        title
        description
        category
        severity
        status
        latitude
        longitude
        location_label
        audio_url
        audio_duration_seconds
        audio_transcript
        transcription_status
        linked_occurrence_id
        recorded_at
        photos {
          url
          thumb_url
          canonical_ref
        }
        reported_by {
          id
          name
        }
      }
    }
  }
`)

export const MobilePatrolRoutesDocument = graphql(`
  query MobilePatrolRoutes($condo_id: String!) {
    listPatrolRoutes(condo_id: $condo_id) {
      id
      name
      description
      expected_duration_minutes
      is_active
      points_count
      points {
        id
        name
        order_index
        qr_token
      }
    }
  }
`)

export const MobilePatrolAiAccessDocument = graphql(`
  query MobilePatrolAiAccess {
    getPatrolAiAccess {
      audio_transcription_enabled
      reason
    }
  }
`)

export const MobileStartPatrolDocument = graphql(`
  mutation MobileStartPatrol($input: StartPatrolInput!) {
    startPatrol(input: $input) {
      id
      status
      condo_id
      started_at
    }
  }
`)

export const MobileAddPatrolCheckpointDocument = graphql(`
  mutation MobileAddPatrolCheckpoint($input: AddPatrolCheckpointInput!) {
    addPatrolCheckpoint(input: $input) {
      id
      patrol_id
      kind
      latitude
      longitude
      label
      recorded_at
    }
  }
`)

export const MobileScanPatrolQrDocument = graphql(`
  mutation MobileScanPatrolQr($input: ScanPatrolQrInput!) {
    scanPatrolQr(input: $input) {
      id
      patrol_id
      kind
      route_point_id
      route_point_name
      label
      recorded_at
    }
  }
`)

export const MobileCreatePatrolIncidentDocument = graphql(`
  mutation MobileCreatePatrolIncident($input: CreatePatrolIncidentInput!) {
    createPatrolIncident(input: $input) {
      id
      title
      severity
      category
      linked_occurrence_id
      recorded_at
    }
  }
`)

export const MobileUpdatePatrolStatusDocument = graphql(`
  mutation MobileUpdatePatrolStatus($input: UpdatePatrolStatusInput!) {
    updatePatrolStatus(input: $input) {
      id
      status
      paused_at
      total_paused_seconds
      ended_at
    }
  }
`)

export const MobileEndPatrolDocument = graphql(`
  mutation MobileEndPatrol($input: EndPatrolInput!) {
    endPatrol(input: $input) {
      id
      status
      ended_at
    }
  }
`)

export const MobileSyncPatrolEventsDocument = graphql(`
  mutation MobileSyncPatrolEvents($input: SyncPatrolEventsInput!) {
    syncPatrolEvents(input: $input) {
      synced_checkpoints
      synced_incidents
      skipped_duplicates
    }
  }
`)
