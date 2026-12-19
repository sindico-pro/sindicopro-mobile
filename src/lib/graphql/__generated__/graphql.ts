/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export type AddPatrolCheckpointInput = {
  accuracy_meters?: number | null | undefined;
  battery_level?: number | null | undefined;
  client_event_id?: string | null | undefined;
  is_mocked?: boolean | null | undefined;
  kind?: string | null | undefined;
  label?: string | null | undefined;
  latitude: number;
  longitude: number;
  observations?: string | null | undefined;
  patrol_id: string;
  photo_url?: string | null | undefined;
  qr_token?: string | null | undefined;
  recorded_at?: string | null | undefined;
  route_point_id?: string | null | undefined;
  speed_mps?: number | null | undefined;
};

export type CreateAuthInput = {
  email: string;
  password: string;
};

export type CreatePatrolIncidentInput = {
  accuracy_meters?: number | null | undefined;
  audio_canonical_ref?: string | null | undefined;
  audio_duration_seconds?: number | null | undefined;
  audio_mime_type?: string | null | undefined;
  audio_transcript?: string | null | undefined;
  auto_create_occurrence?: boolean | null | undefined;
  category?: string | null | undefined;
  checkpoint_id?: string | null | undefined;
  client_event_id?: string | null | undefined;
  description?: string | null | undefined;
  latitude?: number | null | undefined;
  location_label?: string | null | undefined;
  longitude?: number | null | undefined;
  patrol_id: string;
  photos?: Array<PatrolIncidentPhotoInput> | null | undefined;
  recorded_at?: string | null | undefined;
  severity?: string | null | undefined;
  title?: string | null | undefined;
  transcription_status?: string | null | undefined;
};

export type EndPatrolInput = {
  observations?: string | null | undefined;
  patrol_id: string;
};

export type FetchPatrolsPaginatedInput = {
  condo_id?: string | null | undefined;
  has_incidents?: boolean | null | undefined;
  incident_severity?: string | null | undefined;
  open_incidents_only?: boolean | null | undefined;
  page?: number | null | undefined;
  page_size?: number | null | undefined;
  responsible_id?: string | null | undefined;
  route_id?: string | null | undefined;
  search?: string | null | undefined;
  sort?: string | null | undefined;
  stale_only?: boolean | null | undefined;
  started_after?: string | null | undefined;
  started_before?: string | null | undefined;
  status?: string | null | undefined;
};

export type InventoryInspectionResult =
  | 'CONFORMING'
  | 'NONCONFORMING'
  | 'PENDING';

export type InventoryInspectionStatus =
  | 'AWAITING_SIGNATURE'
  | 'CANCELED'
  | 'COMPLETED'
  | 'DRAFT'
  | 'IN_PROGRESS';

export type InventoryInspectionType =
  | 'HANDOVER'
  | 'RETURN'
  | 'ROUTINE';

export type InventoryIssueType =
  | 'DAMAGED'
  | 'DIRTY'
  | 'MISSING'
  | 'OTHER';

export type InventorySignoffStatus =
  | 'PENDING'
  | 'REFUSED'
  | 'SIGNED'
  | 'WAIVED';

export type MobileCreateOccurrenceInput = {
  condoId: string;
  description: string;
  fileUrls?: Array<string> | null | undefined;
  occurredAt: string;
  title: string;
};

export type MobileCreateRealizationInput = {
  beforePhotoUrls?: Array<string> | null | undefined;
  condoId: string;
  description: string;
  heldIn: string;
  photoUrls: Array<string>;
  title: string;
};

export type MobileCreateTaskInput = {
  condoId: string;
  description?: string | null | undefined;
  dueDate?: string | null | undefined;
  photoUrls?: Array<string> | null | undefined;
  priority: string;
  responsibleId?: string | null | undefined;
  title: string;
};

export type MobileDerivePackageInput = {
  blockId: string;
  originalPackageId: string;
  recipientEmail: string;
  recipientName: string;
  unityId: string;
};

export type MobileMovingStatus =
  | 'CANCELLED'
  | 'COMPLETED'
  | 'IN_PROGRESS'
  | 'NO_SHOW'
  | 'PENDING_APPROVAL'
  | 'REJECTED'
  | 'SCHEDULED';

export type MobileMovingType =
  | 'IN'
  | 'OUT';

export type MobileOccurrenceFilter =
  | 'CLOSED'
  | 'OPEN'
  | 'PENDING_MANAGER'
  | 'WITHOUT_RESPONSE';

export type MobilePackageEmailStatus =
  | 'FAILED'
  | 'PENDING'
  | 'SENT';

export type MobilePackageStatus =
  | 'AWAITING_PICKUP'
  | 'CANCELED'
  | 'PICKED_UP';

export type MobileRegisterPackageInput = {
  blockId: string;
  condoId: string;
  photoUrls?: Array<string> | null | undefined;
  recipientEmail: string;
  recipientName: string;
  unityId: string;
};

export type MobileStartInventoryInspectionInput = {
  blockId?: string | null | undefined;
  placeId: string;
  recipientEmail?: string | null | undefined;
  recipientName?: string | null | undefined;
  residentId?: string | null | undefined;
  sendReceipt?: boolean | null | undefined;
  type: InventoryInspectionType;
  unityId?: string | null | undefined;
};

export type MobileTaskDue =
  | 'OVERDUE'
  | 'TODAY'
  | 'TOMORROW';

export type MobileTaskPhotoKind =
  | 'AFTER'
  | 'BEFORE';

export type MobileTaskStatus =
  | 'DONE'
  | 'IN_PROGRESS'
  | 'TODO';

export type MobileUpdateInventoryInspectionItemInput = {
  affectedQuantity?: number | null | undefined;
  expectedVersion: number;
  inspectionId: string;
  issueType?: InventoryIssueType | null | undefined;
  itemId: string;
  observation?: string | null | undefined;
  observedQuantity?: number | null | undefined;
  result: InventoryInspectionResult;
};

export type MovingCrewMemberInput = {
  checked?: boolean | null | undefined;
  document?: string | null | undefined;
  name: string;
};

export type PatrolIncidentPhotoInput = {
  canonical_ref: string;
  file_name?: string | null | undefined;
  mime_type?: string | null | undefined;
  size_bytes?: number | null | undefined;
};

export type RefreshTokenClientSideInput = {
  refreshToken: string;
};

export type ScanPatrolQrInput = {
  accuracy_meters?: number | null | undefined;
  client_event_id?: string | null | undefined;
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
  observations?: string | null | undefined;
  patrol_id: string;
  photo_url?: string | null | undefined;
  qr_token: string;
  recorded_at?: string | null | undefined;
};

export type StartPatrolInput = {
  condo_id: string;
  observations?: string | null | undefined;
  responsible_id?: string | null | undefined;
  route_id?: string | null | undefined;
  scheduled_at?: string | null | undefined;
  started_from?: string | null | undefined;
};

export type SyncPatrolEventsInput = {
  checkpoints?: Array<AddPatrolCheckpointInput> | null | undefined;
  incidents?: Array<CreatePatrolIncidentInput> | null | undefined;
  patrol_id: string;
};

export type UpdatePatrolStatusInput = {
  patrol_id: string;
  status: string;
};

export type CreateMobileSessionMutationVariables = Exact<{
  data: CreateAuthInput;
}>;


export type CreateMobileSessionMutation = { createMobileSession: { accessToken: string, refreshToken: string, person: { id: string, name: string, email: string, status: string } } };

export type RefreshMobileSessionMutationVariables = Exact<{
  data: RefreshTokenClientSideInput;
}>;


export type RefreshMobileSessionMutation = { refreshMobileSession: { accessToken: string, refreshToken: string } };

export type RevokeMobileSessionMutationVariables = Exact<{
  refreshToken: string;
}>;


export type RevokeMobileSessionMutation = { revokeMobileSession: boolean };

export type MobileMeQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileMeQuery = { mobileMe: { id: string, name: string, email: string, status: string } };

export type MobileCondosQueryVariables = Exact<{ [key: string]: never; }>;


export type MobileCondosQuery = { mobileCondos: Array<{ id: string, name: string, features: Array<string> }> };

export type MobileHomeQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileHomeQuery = { mobileHome: { occurrences: { open: number, withoutResponse: number, pendingManager: number, closed: number } | null, tasks: { overdue: number, dueToday: number, dueTomorrow: number } | null, recentRealizations: Array<{ id: string, title: string, heldIn: string | null, coverImageUrl: string | null }> | null, movings: { today: number, upcomingWeek: number } | null, packages: { awaitingPickup: number } | null, inventory: { inProgress: number } | null } };

export type MobileInventoryPlacesQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileInventoryPlacesQuery = { mobileInventoryPlaces: { canCreate: boolean, canUpdate: boolean, consumablePlacesCount: number, places: Array<{ id: string, name: string, placeTypeName: string | null, deviceCount: number, inProgressCount: number, lastCompletedAt: string | null }>, activeInspections: Array<{ id: string, placeId: string, placeName: string, type: InventoryInspectionType, status: InventoryInspectionStatus, residentName: string | null, recipientName: string | null, startedAt: string, completedAt: string | null, totalItems: number, reviewedItems: number, nonconformingItems: number, isLegacy: boolean }> } };

export type MobilePlaceInspectionsQueryVariables = Exact<{
  placeId: string;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type MobilePlaceInspectionsQuery = { mobilePlaceInspections: { placeId: string, placeName: string, deviceCount: number, canCreate: boolean, canUpdate: boolean, inspections: Array<{ id: string, placeId: string, placeName: string, type: InventoryInspectionType, status: InventoryInspectionStatus, residentName: string | null, recipientName: string | null, startedAt: string, completedAt: string | null, totalItems: number, reviewedItems: number, nonconformingItems: number, isLegacy: boolean }> } };

export type MobileInventoryFormOptionsQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileInventoryFormOptionsQuery = { mobileInventoryFormOptions: { canCreate: boolean, blocks: Array<{ id: string, name: string, unities: Array<{ id: string, name: string }> }>, residents: Array<{ id: string, name: string, email: string, blockId: string, unityId: string, blockName: string, unityName: string }> } };

export type MobileInventoryInspectionQueryVariables = Exact<{
  id: string;
}>;


export type MobileInventoryInspectionQuery = { mobileInventoryInspection: { id: string, placeId: string, condoId: string, placeName: string, type: InventoryInspectionType, status: InventoryInspectionStatus, signoffStatus: InventorySignoffStatus, residentId: string | null, residentName: string | null, blockId: string | null, blockName: string | null, unityId: string | null, unityName: string | null, recipientName: string | null, recipientEmail: string | null, sendReceipt: boolean, performedByName: string | null, version: number, startedAt: string, completedAt: string | null, canUpdate: boolean, items: Array<{ id: string, deviceId: string | null, position: number, name: string, expectedQuantity: number, observedQuantity: number | null, affectedQuantity: number | null, result: InventoryInspectionResult, issueType: InventoryIssueType | null, observation: string | null, evidence: Array<{ id: string, contentType: string, sizeBytes: number, createdAt: string }> }>, signature: { id: string, signerName: string, statementVersion: string, signedAt: string } | null } };

export type MobileStartInventoryInspectionMutationVariables = Exact<{
  data: MobileStartInventoryInspectionInput;
}>;


export type MobileStartInventoryInspectionMutation = { mobileStartInventoryInspection: { id: string } };

export type MobileUpdateInventoryInspectionItemMutationVariables = Exact<{
  data: MobileUpdateInventoryInspectionItemInput;
}>;


export type MobileUpdateInventoryInspectionItemMutation = { mobileUpdateInventoryInspectionItem: { id: string, version: number, status: InventoryInspectionStatus, items: Array<{ id: string, result: InventoryInspectionResult, issueType: InventoryIssueType | null, observedQuantity: number | null, affectedQuantity: number | null, observation: string | null, evidence: Array<{ id: string, contentType: string, sizeBytes: number, createdAt: string }> }> } };

export type MobileRequestInventoryInspectionSignoffMutationVariables = Exact<{
  id: string;
  expectedVersion: number;
}>;


export type MobileRequestInventoryInspectionSignoffMutation = { mobileRequestInventoryInspectionSignoff: { id: string, version: number, status: InventoryInspectionStatus } };

export type MobileMovingsQueryVariables = Exact<{
  condoId: string;
  status?: MobileMovingStatus | null | undefined;
  movingType?: MobileMovingType | null | undefined;
  rangeStart?: string | null | undefined;
  rangeEnd?: string | null | undefined;
  search?: string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type MobileMovingsQuery = { mobileMovings: { canUpdate: boolean, items: Array<{ id: string, condoId: string, protocol: string | null, blockId: string | null, unityId: string | null, blockName: string | null, unityName: string | null, blockLabel: string, unityLabel: string, personName: string, personPhone: string, movingType: MobileMovingType, status: MobileMovingStatus, scheduledAt: string, endsAt: string, durationMinutes: number, hasNotes: boolean, carrierName: string | null, vehiclePlate: string | null, crewCount: number, damageReported: boolean }>, counts: { today: number, scheduled: number, completed: number, cancelled: number, inProgress: number, pendingApproval: number }, upcomingBlackouts: Array<{ id: string, reason: string, note: string | null, startsAt: string, endsAt: string }> } };

export type MobileMovingQueryVariables = Exact<{
  id: string;
}>;


export type MobileMovingQuery = { mobileMoving: { id: string, condoId: string, protocol: string | null, blockId: string | null, unityId: string | null, blockName: string | null, unityName: string | null, blockLabel: string, unityLabel: string, personName: string, personEmail: string, personPhone: string, whoAreYou: string, movingType: MobileMovingType, status: MobileMovingStatus, scheduledAt: string, endsAt: string, durationMinutes: number, notes: string | null, internalNotes: string | null, carrierName: string | null, vehiclePlate: string | null, termsAcceptedAt: string | null, checkedInAt: string | null, elevatorProtected: boolean | null, crewVerified: boolean | null, checkedOutAt: string | null, completionNotes: string | null, damageReported: boolean, damageNotes: string | null, linkedOccurrenceId: string | null, cancelReason: string | null, rejectionReason: string | null, createdAt: string, canUpdate: boolean, canCreateOccurrence: boolean, crewMembers: Array<{ name: string, document: string | null, checked: boolean }>, photos: Array<{ id: string, stage: string, url: string, thumbUrl: string, caption: string | null, createdAt: string }>, events: Array<{ id: string, actorType: string, actorName: string | null, eventType: string, summary: string, createdAt: string }> } };

export type MobileLookupMovingByCodeQueryVariables = Exact<{
  code: string;
}>;


export type MobileLookupMovingByCodeQuery = { mobileLookupMovingByCode: { id: string, protocol: string | null } };

export type MobileUpdateMovingStatusMutationVariables = Exact<{
  id: string;
  status: MobileMovingStatus;
  reason?: string | null | undefined;
}>;


export type MobileUpdateMovingStatusMutation = { mobileUpdateMovingStatus: { id: string, status: MobileMovingStatus } };

export type MobileCheckInMovingMutationVariables = Exact<{
  id: string;
  elevatorProtected?: boolean | null | undefined;
  crewVerified?: boolean | null | undefined;
  carrierName?: string | null | undefined;
  vehiclePlate?: string | null | undefined;
  crewMembers?: Array<MovingCrewMemberInput> | MovingCrewMemberInput | null | undefined;
  internalNotes?: string | null | undefined;
}>;


export type MobileCheckInMovingMutation = { mobileCheckInMoving: { id: string, status: MobileMovingStatus } };

export type MobileCompleteMovingMutationVariables = Exact<{
  id: string;
  completionNotes?: string | null | undefined;
  damageReported?: boolean | null | undefined;
  damageNotes?: string | null | undefined;
}>;


export type MobileCompleteMovingMutation = { mobileCompleteMoving: { id: string, status: MobileMovingStatus, damageReported: boolean } };

export type MobileApproveMovingMutationVariables = Exact<{
  id: string;
}>;


export type MobileApproveMovingMutation = { mobileApproveMoving: { id: string, status: MobileMovingStatus } };

export type MobileRejectMovingMutationVariables = Exact<{
  id: string;
  reason: string;
}>;


export type MobileRejectMovingMutation = { mobileRejectMoving: { id: string, status: MobileMovingStatus } };

export type MobileCreateMovingOccurrenceMutationVariables = Exact<{
  id: string;
  title?: string | null | undefined;
  description?: string | null | undefined;
}>;


export type MobileCreateMovingOccurrenceMutation = { mobileCreateMovingOccurrence: { id: string, linkedOccurrenceId: string | null } };

export type MobileOccurrencesQueryVariables = Exact<{
  condoId: string;
  filter: MobileOccurrenceFilter;
}>;


export type MobileOccurrencesQuery = { mobileOccurrences: Array<{ id: string, title: string, status: string, occurredAt: string | null, createdAt: string | null }> };

export type MobileOccurrenceQueryVariables = Exact<{
  id: string;
}>;


export type MobileOccurrenceQuery = { mobileOccurrence: { id: string, title: string, description: string, status: string, occurredAt: string | null, authorName: string, fileUrls: Array<string>, canRespond: boolean, canClose: boolean, responses: Array<{ id: string, content: string, fromManager: boolean, authorName: string, fileUrls: Array<string>, createdAt: string }> } };

export type MobileOccurrenceAccessQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileOccurrenceAccessQuery = { mobileOccurrenceAccess: { canCreate: boolean } };

export type MobileCreateOccurrenceMutationVariables = Exact<{
  data: MobileCreateOccurrenceInput;
}>;


export type MobileCreateOccurrenceMutation = { mobileCreateOccurrence: { id: string, title: string } };

export type MobileRespondOccurrenceMutationVariables = Exact<{
  id: string;
  content: string;
  fileUrls?: Array<string> | string | null | undefined;
}>;


export type MobileRespondOccurrenceMutation = { mobileRespondOccurrence: { id: string } };

export type MobileCloseOccurrenceMutationVariables = Exact<{
  id: string;
}>;


export type MobileCloseOccurrenceMutation = { mobileCloseOccurrence: { id: string } };

export type MobilePackagesQueryVariables = Exact<{
  condoId: string;
  status?: MobilePackageStatus | null | undefined;
  search?: string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type MobilePackagesQuery = { mobilePackages: { canCreate: boolean, canUpdate: boolean, items: Array<{ id: string, condoId: string, code: string, status: MobilePackageStatus, blockName: string | null, unityName: string | null, recipientName: string, registeredAt: string, waitingMinutes: number, coverPhotoUrl: string | null, photoCount: number, emailStatus: MobilePackageEmailStatus }>, counts: { awaitingPickup: number, pickedUp: number, canceled: number } } };

export type MobilePackageQueryVariables = Exact<{
  id: string;
}>;


export type MobilePackageQuery = { mobilePackage: { id: string, condoId: string, blockId: string, unityId: string, blockName: string | null, unityName: string | null, recipientName: string, recipientEmail: string, code: string, status: MobilePackageStatus, registeredAt: string, pickedUpAt: string | null, pickedUpByName: string | null, canceledAt: string | null, cancellationReason: string | null, derivedFromPackageId: string | null, hasNotificationAttempt: boolean, emailStatus: MobilePackageEmailStatus, waitingMinutes: number, canCreate: boolean, canUpdate: boolean, photos: Array<{ id: string, url: string, position: number, createdAt: string }>, events: Array<{ id: string, type: string, recipientEmail: string | null, occurredAt: string }> } };

export type MobilePackageFormOptionsQueryVariables = Exact<{
  condoId: string;
}>;


export type MobilePackageFormOptionsQuery = { mobilePackageFormOptions: { canCreate: boolean, blocks: Array<{ id: string, name: string, unities: Array<{ id: string, name: string }> }>, residents: Array<{ id: string, name: string, email: string, blockId: string, unityId: string, blockName: string, unityName: string }> } };

export type MobileRegisterPackageMutationVariables = Exact<{
  data: MobileRegisterPackageInput;
}>;


export type MobileRegisterPackageMutation = { mobileRegisterPackage: { id: string, code: string, recipientName: string, recipientEmail: string, emailStatus: MobilePackageEmailStatus } };

export type MobilePickupPackageMutationVariables = Exact<{
  id: string;
  pickedUpByName?: string | null | undefined;
}>;


export type MobilePickupPackageMutation = { mobilePickupPackage: { id: string, status: MobilePackageStatus } };

export type MobileCancelPackageMutationVariables = Exact<{
  id: string;
  reason: string;
}>;


export type MobileCancelPackageMutation = { mobileCancelPackage: { id: string, status: MobilePackageStatus } };

export type MobileDerivePackageMutationVariables = Exact<{
  data: MobileDerivePackageInput;
}>;


export type MobileDerivePackageMutation = { mobileDerivePackage: { id: string, code: string, recipientName: string, recipientEmail: string, emailStatus: MobilePackageEmailStatus } };

export type MobilePatrolsListQueryVariables = Exact<{
  input: FetchPatrolsPaginatedInput;
}>;


export type MobilePatrolsListQuery = { fetchPatrolsPaginated: { total: number, has_more: boolean, items: Array<{ id: string, status: string, condo_id: string, responsible_id: string, route_id: string | null, expected_checkpoints_count: number | null, total_distance_meters: number | null, checkpoints_count: number, manual_checkpoints_count: number, incidents_count: number, open_incidents_count: number, critical_incidents_count: number, started_at: string, ended_at: string | null, net_duration_seconds: number, is_stale: boolean, observations: string | null, condo: { id: string, name: string } | null, responsible: { id: string, name: string } | null, route: { id: string, name: string, points_count: number } | null }> } };

export type MobileMyActivePatrolQueryVariables = Exact<{
  condo_id?: string | null | undefined;
}>;


export type MobileMyActivePatrolQuery = { getMyActivePatrol: { id: string, status: string, condo_id: string, responsible_id: string, started_at: string, net_duration_seconds: number, manual_checkpoints_count: number, incidents_count: number, condo: { id: string, name: string } | null } | null };

export type MobilePatrolDetailQueryVariables = Exact<{
  patrol_id: string;
}>;


export type MobilePatrolDetailQuery = { getPatrolById: { id: string, status: string, condo_id: string, responsible_id: string, route_id: string | null, expected_checkpoints_count: number | null, total_distance_meters: number | null, checkpoints_count: number, manual_checkpoints_count: number, incidents_count: number, open_incidents_count: number, critical_incidents_count: number, started_at: string, ended_at: string | null, paused_at: string | null, total_paused_seconds: number, net_duration_seconds: number, is_stale: boolean, observations: string | null, condo: { id: string, name: string } | null, responsible: { id: string, name: string } | null, route: { id: string, name: string, points_count: number, points: Array<{ id: string, name: string, order_index: number, qr_token: string }> } | null, checkpoints: Array<{ id: string, kind: string, route_point_id: string | null, route_point_name: string | null, latitude: number, longitude: number, accuracy_meters: number | null, label: string | null, observations: string | null, recorded_at: string }> | null, incidents: Array<{ id: string, title: string, description: string | null, category: string, severity: string, status: string, latitude: number | null, longitude: number | null, location_label: string | null, audio_url: string | null, audio_duration_seconds: number | null, audio_transcript: string | null, transcription_status: string, linked_occurrence_id: string | null, recorded_at: string, photos: Array<{ url: string, thumb_url: string | null, canonical_ref: string }>, reported_by: { id: string, name: string } | null }> | null } };

export type MobilePatrolRoutesQueryVariables = Exact<{
  condo_id: string;
}>;


export type MobilePatrolRoutesQuery = { listPatrolRoutes: Array<{ id: string, name: string, description: string | null, expected_duration_minutes: number | null, is_active: boolean, points_count: number, points: Array<{ id: string, name: string, order_index: number, qr_token: string }> }> };

export type MobilePatrolAiAccessQueryVariables = Exact<{ [key: string]: never; }>;


export type MobilePatrolAiAccessQuery = { getPatrolAiAccess: { audio_transcription_enabled: boolean, reason: string | null } };

export type MobileStartPatrolMutationVariables = Exact<{
  input: StartPatrolInput;
}>;


export type MobileStartPatrolMutation = { startPatrol: { id: string, status: string, condo_id: string, started_at: string } };

export type MobileAddPatrolCheckpointMutationVariables = Exact<{
  input: AddPatrolCheckpointInput;
}>;


export type MobileAddPatrolCheckpointMutation = { addPatrolCheckpoint: { id: string, patrol_id: string, kind: string, latitude: number, longitude: number, label: string | null, recorded_at: string } };

export type MobileScanPatrolQrMutationVariables = Exact<{
  input: ScanPatrolQrInput;
}>;


export type MobileScanPatrolQrMutation = { scanPatrolQr: { id: string, patrol_id: string, kind: string, route_point_id: string | null, route_point_name: string | null, label: string | null, recorded_at: string } };

export type MobileCreatePatrolIncidentMutationVariables = Exact<{
  input: CreatePatrolIncidentInput;
}>;


export type MobileCreatePatrolIncidentMutation = { createPatrolIncident: { id: string, title: string, severity: string, category: string, linked_occurrence_id: string | null, recorded_at: string } };

export type MobileUpdatePatrolStatusMutationVariables = Exact<{
  input: UpdatePatrolStatusInput;
}>;


export type MobileUpdatePatrolStatusMutation = { updatePatrolStatus: { id: string, status: string, paused_at: string | null, total_paused_seconds: number, ended_at: string | null } };

export type MobileEndPatrolMutationVariables = Exact<{
  input: EndPatrolInput;
}>;


export type MobileEndPatrolMutation = { endPatrol: { id: string, status: string, ended_at: string | null } };

export type MobileSyncPatrolEventsMutationVariables = Exact<{
  input: SyncPatrolEventsInput;
}>;


export type MobileSyncPatrolEventsMutation = { syncPatrolEvents: { synced_checkpoints: number, synced_incidents: number, skipped_duplicates: number } };

export type MobileRealizationsQueryVariables = Exact<{
  condoId: string;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type MobileRealizationsQuery = { mobileRealizations: Array<{ id: string, title: string, heldIn: string | null, coverImageUrl: string | null }> };

export type MobileRealizationQueryVariables = Exact<{
  id: string;
}>;


export type MobileRealizationQuery = { mobileRealization: { id: string, title: string, description: string, heldIn: string | null, photoUrls: Array<string>, beforePhotoUrls: Array<string>, canCreate: boolean } };

export type MobileRealizationAccessQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileRealizationAccessQuery = { mobileRealizationAccess: { canCreate: boolean } };

export type MobileCreateRealizationMutationVariables = Exact<{
  data: MobileCreateRealizationInput;
}>;


export type MobileCreateRealizationMutation = { mobileCreateRealization: { id: string, title: string } };

export type MobileTaskCountsQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileTaskCountsQuery = { mobileTaskCounts: { todo: number, doing: number, done: number, overdue: number, canCreate: boolean, canExecute: boolean, mineLocked: boolean } };

export type MobileTaskListQueryVariables = Exact<{
  condoId: string;
  status: MobileTaskStatus;
  due?: MobileTaskDue | null | undefined;
  mine?: boolean | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type MobileTaskListQuery = { mobileTaskList: Array<{ id: string, title: string, priority: string, dueDate: string | null, isOverdue: boolean, responsibleName: string | null, status: MobileTaskStatus, photoCount: number, commentCount: number }> };

export type MobileTaskQueryVariables = Exact<{
  id: string;
}>;


export type MobileTaskQuery = { mobileTask: { id: string, title: string, description: string, priority: string, dueDate: string | null, isOverdue: boolean, status: MobileTaskStatus, responsibleId: string | null, responsibleName: string | null, beforePhotoUrls: Array<string>, afterPhotoUrls: Array<string>, startedByName: string | null, startedAt: string | null, completedByName: string | null, completedAt: string | null, occurrenceId: string | null, occurrenceTitle: string | null, canExecute: boolean, canEdit: boolean, canCreate: boolean, comments: Array<{ id: string, content: string, authorName: string, createdAt: string }> } };

export type MobileTaskFormOptionsQueryVariables = Exact<{
  condoId: string;
}>;


export type MobileTaskFormOptionsQuery = { mobileTaskFormOptions: { canCreate: boolean, responsibles: Array<{ id: string, name: string }>, categories: Array<{ id: string, name: string }> } };

export type MobileMoveTaskMutationVariables = Exact<{
  id: string;
  status: MobileTaskStatus;
}>;


export type MobileMoveTaskMutation = { mobileMoveTask: { id: string, status: MobileTaskStatus } };

export type MobileAddTaskCommentMutationVariables = Exact<{
  id: string;
  content: string;
}>;


export type MobileAddTaskCommentMutation = { mobileAddTaskComment: { id: string } };

export type MobileAddTaskPhotosMutationVariables = Exact<{
  id: string;
  kind: MobileTaskPhotoKind;
  urls: Array<string> | string;
}>;


export type MobileAddTaskPhotosMutation = { mobileAddTaskPhotos: { id: string } };

export type MobileRemoveTaskPhotoMutationVariables = Exact<{
  id: string;
  url: string;
}>;


export type MobileRemoveTaskPhotoMutation = { mobileRemoveTaskPhoto: { id: string } };

export type MobileCreateTaskMutationVariables = Exact<{
  data: MobileCreateTaskInput;
}>;


export type MobileCreateTaskMutation = { mobileCreateTask: { id: string, title: string } };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const CreateMobileSessionDocument = new TypedDocumentString(`
    mutation CreateMobileSession($data: CreateAuthInput!) {
  createMobileSession(data: $data) {
    accessToken
    refreshToken
    person {
      id
      name
      email
      status
    }
  }
}
    `) as unknown as TypedDocumentString<CreateMobileSessionMutation, CreateMobileSessionMutationVariables>;
export const RefreshMobileSessionDocument = new TypedDocumentString(`
    mutation RefreshMobileSession($data: RefreshTokenClientSideInput!) {
  refreshMobileSession(data: $data) {
    accessToken
    refreshToken
  }
}
    `) as unknown as TypedDocumentString<RefreshMobileSessionMutation, RefreshMobileSessionMutationVariables>;
export const RevokeMobileSessionDocument = new TypedDocumentString(`
    mutation RevokeMobileSession($refreshToken: String!) {
  revokeMobileSession(refreshToken: $refreshToken)
}
    `) as unknown as TypedDocumentString<RevokeMobileSessionMutation, RevokeMobileSessionMutationVariables>;
export const MobileMeDocument = new TypedDocumentString(`
    query MobileMe {
  mobileMe {
    id
    name
    email
    status
  }
}
    `) as unknown as TypedDocumentString<MobileMeQuery, MobileMeQueryVariables>;
export const MobileCondosDocument = new TypedDocumentString(`
    query MobileCondos {
  mobileCondos {
    id
    name
    features
  }
}
    `) as unknown as TypedDocumentString<MobileCondosQuery, MobileCondosQueryVariables>;
export const MobileHomeDocument = new TypedDocumentString(`
    query MobileHome($condoId: String!) {
  mobileHome(condoId: $condoId) {
    occurrences {
      open
      withoutResponse
      pendingManager
      closed
    }
    tasks {
      overdue
      dueToday
      dueTomorrow
    }
    recentRealizations {
      id
      title
      heldIn
      coverImageUrl
    }
    movings {
      today
      upcomingWeek
    }
    packages {
      awaitingPickup
    }
    inventory {
      inProgress
    }
  }
}
    `) as unknown as TypedDocumentString<MobileHomeQuery, MobileHomeQueryVariables>;
export const MobileInventoryPlacesDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileInventoryPlacesQuery, MobileInventoryPlacesQueryVariables>;
export const MobilePlaceInspectionsDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobilePlaceInspectionsQuery, MobilePlaceInspectionsQueryVariables>;
export const MobileInventoryFormOptionsDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileInventoryFormOptionsQuery, MobileInventoryFormOptionsQueryVariables>;
export const MobileInventoryInspectionDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileInventoryInspectionQuery, MobileInventoryInspectionQueryVariables>;
export const MobileStartInventoryInspectionDocument = new TypedDocumentString(`
    mutation MobileStartInventoryInspection($data: MobileStartInventoryInspectionInput!) {
  mobileStartInventoryInspection(data: $data) {
    id
  }
}
    `) as unknown as TypedDocumentString<MobileStartInventoryInspectionMutation, MobileStartInventoryInspectionMutationVariables>;
export const MobileUpdateInventoryInspectionItemDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileUpdateInventoryInspectionItemMutation, MobileUpdateInventoryInspectionItemMutationVariables>;
export const MobileRequestInventoryInspectionSignoffDocument = new TypedDocumentString(`
    mutation MobileRequestInventoryInspectionSignoff($id: String!, $expectedVersion: Int!) {
  mobileRequestInventoryInspectionSignoff(
    id: $id
    expectedVersion: $expectedVersion
  ) {
    id
    version
    status
  }
}
    `) as unknown as TypedDocumentString<MobileRequestInventoryInspectionSignoffMutation, MobileRequestInventoryInspectionSignoffMutationVariables>;
export const MobileMovingsDocument = new TypedDocumentString(`
    query MobileMovings($condoId: String!, $status: MobileMovingStatus, $movingType: MobileMovingType, $rangeStart: DateTime, $rangeEnd: DateTime, $search: String, $limit: Int, $offset: Int) {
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
    `) as unknown as TypedDocumentString<MobileMovingsQuery, MobileMovingsQueryVariables>;
export const MobileMovingDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileMovingQuery, MobileMovingQueryVariables>;
export const MobileLookupMovingByCodeDocument = new TypedDocumentString(`
    query MobileLookupMovingByCode($code: String!) {
  mobileLookupMovingByCode(code: $code) {
    id
    protocol
  }
}
    `) as unknown as TypedDocumentString<MobileLookupMovingByCodeQuery, MobileLookupMovingByCodeQueryVariables>;
export const MobileUpdateMovingStatusDocument = new TypedDocumentString(`
    mutation MobileUpdateMovingStatus($id: String!, $status: MobileMovingStatus!, $reason: String) {
  mobileUpdateMovingStatus(id: $id, status: $status, reason: $reason) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobileUpdateMovingStatusMutation, MobileUpdateMovingStatusMutationVariables>;
export const MobileCheckInMovingDocument = new TypedDocumentString(`
    mutation MobileCheckInMoving($id: String!, $elevatorProtected: Boolean, $crewVerified: Boolean, $carrierName: String, $vehiclePlate: String, $crewMembers: [MovingCrewMemberInput!], $internalNotes: String) {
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
    `) as unknown as TypedDocumentString<MobileCheckInMovingMutation, MobileCheckInMovingMutationVariables>;
export const MobileCompleteMovingDocument = new TypedDocumentString(`
    mutation MobileCompleteMoving($id: String!, $completionNotes: String, $damageReported: Boolean, $damageNotes: String) {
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
    `) as unknown as TypedDocumentString<MobileCompleteMovingMutation, MobileCompleteMovingMutationVariables>;
export const MobileApproveMovingDocument = new TypedDocumentString(`
    mutation MobileApproveMoving($id: String!) {
  mobileApproveMoving(id: $id) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobileApproveMovingMutation, MobileApproveMovingMutationVariables>;
export const MobileRejectMovingDocument = new TypedDocumentString(`
    mutation MobileRejectMoving($id: String!, $reason: String!) {
  mobileRejectMoving(id: $id, reason: $reason) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobileRejectMovingMutation, MobileRejectMovingMutationVariables>;
export const MobileCreateMovingOccurrenceDocument = new TypedDocumentString(`
    mutation MobileCreateMovingOccurrence($id: String!, $title: String, $description: String) {
  mobileCreateMovingOccurrence(id: $id, title: $title, description: $description) {
    id
    linkedOccurrenceId
  }
}
    `) as unknown as TypedDocumentString<MobileCreateMovingOccurrenceMutation, MobileCreateMovingOccurrenceMutationVariables>;
export const MobileOccurrencesDocument = new TypedDocumentString(`
    query MobileOccurrences($condoId: String!, $filter: MobileOccurrenceFilter!) {
  mobileOccurrences(condoId: $condoId, filter: $filter) {
    id
    title
    status
    occurredAt
    createdAt
  }
}
    `) as unknown as TypedDocumentString<MobileOccurrencesQuery, MobileOccurrencesQueryVariables>;
export const MobileOccurrenceDocument = new TypedDocumentString(`
    query MobileOccurrence($id: String!) {
  mobileOccurrence(id: $id) {
    id
    title
    description
    status
    occurredAt
    authorName
    fileUrls
    responses {
      id
      content
      fromManager
      authorName
      fileUrls
      createdAt
    }
    canRespond
    canClose
  }
}
    `) as unknown as TypedDocumentString<MobileOccurrenceQuery, MobileOccurrenceQueryVariables>;
export const MobileOccurrenceAccessDocument = new TypedDocumentString(`
    query MobileOccurrenceAccess($condoId: String!) {
  mobileOccurrenceAccess(condoId: $condoId) {
    canCreate
  }
}
    `) as unknown as TypedDocumentString<MobileOccurrenceAccessQuery, MobileOccurrenceAccessQueryVariables>;
export const MobileCreateOccurrenceDocument = new TypedDocumentString(`
    mutation MobileCreateOccurrence($data: MobileCreateOccurrenceInput!) {
  mobileCreateOccurrence(data: $data) {
    id
    title
  }
}
    `) as unknown as TypedDocumentString<MobileCreateOccurrenceMutation, MobileCreateOccurrenceMutationVariables>;
export const MobileRespondOccurrenceDocument = new TypedDocumentString(`
    mutation MobileRespondOccurrence($id: String!, $content: String!, $fileUrls: [String!]) {
  mobileRespondOccurrence(id: $id, content: $content, fileUrls: $fileUrls) {
    id
  }
}
    `) as unknown as TypedDocumentString<MobileRespondOccurrenceMutation, MobileRespondOccurrenceMutationVariables>;
export const MobileCloseOccurrenceDocument = new TypedDocumentString(`
    mutation MobileCloseOccurrence($id: String!) {
  mobileCloseOccurrence(id: $id) {
    id
  }
}
    `) as unknown as TypedDocumentString<MobileCloseOccurrenceMutation, MobileCloseOccurrenceMutationVariables>;
export const MobilePackagesDocument = new TypedDocumentString(`
    query MobilePackages($condoId: String!, $status: MobilePackageStatus, $search: String, $limit: Int, $offset: Int) {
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
    `) as unknown as TypedDocumentString<MobilePackagesQuery, MobilePackagesQueryVariables>;
export const MobilePackageDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobilePackageQuery, MobilePackageQueryVariables>;
export const MobilePackageFormOptionsDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobilePackageFormOptionsQuery, MobilePackageFormOptionsQueryVariables>;
export const MobileRegisterPackageDocument = new TypedDocumentString(`
    mutation MobileRegisterPackage($data: MobileRegisterPackageInput!) {
  mobileRegisterPackage(data: $data) {
    id
    code
    recipientName
    recipientEmail
    emailStatus
  }
}
    `) as unknown as TypedDocumentString<MobileRegisterPackageMutation, MobileRegisterPackageMutationVariables>;
export const MobilePickupPackageDocument = new TypedDocumentString(`
    mutation MobilePickupPackage($id: String!, $pickedUpByName: String) {
  mobilePickupPackage(id: $id, pickedUpByName: $pickedUpByName) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobilePickupPackageMutation, MobilePickupPackageMutationVariables>;
export const MobileCancelPackageDocument = new TypedDocumentString(`
    mutation MobileCancelPackage($id: String!, $reason: String!) {
  mobileCancelPackage(id: $id, reason: $reason) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobileCancelPackageMutation, MobileCancelPackageMutationVariables>;
export const MobileDerivePackageDocument = new TypedDocumentString(`
    mutation MobileDerivePackage($data: MobileDerivePackageInput!) {
  mobileDerivePackage(data: $data) {
    id
    code
    recipientName
    recipientEmail
    emailStatus
  }
}
    `) as unknown as TypedDocumentString<MobileDerivePackageMutation, MobileDerivePackageMutationVariables>;
export const MobilePatrolsListDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobilePatrolsListQuery, MobilePatrolsListQueryVariables>;
export const MobileMyActivePatrolDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileMyActivePatrolQuery, MobileMyActivePatrolQueryVariables>;
export const MobilePatrolDetailDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobilePatrolDetailQuery, MobilePatrolDetailQueryVariables>;
export const MobilePatrolRoutesDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobilePatrolRoutesQuery, MobilePatrolRoutesQueryVariables>;
export const MobilePatrolAiAccessDocument = new TypedDocumentString(`
    query MobilePatrolAiAccess {
  getPatrolAiAccess {
    audio_transcription_enabled
    reason
  }
}
    `) as unknown as TypedDocumentString<MobilePatrolAiAccessQuery, MobilePatrolAiAccessQueryVariables>;
export const MobileStartPatrolDocument = new TypedDocumentString(`
    mutation MobileStartPatrol($input: StartPatrolInput!) {
  startPatrol(input: $input) {
    id
    status
    condo_id
    started_at
  }
}
    `) as unknown as TypedDocumentString<MobileStartPatrolMutation, MobileStartPatrolMutationVariables>;
export const MobileAddPatrolCheckpointDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileAddPatrolCheckpointMutation, MobileAddPatrolCheckpointMutationVariables>;
export const MobileScanPatrolQrDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileScanPatrolQrMutation, MobileScanPatrolQrMutationVariables>;
export const MobileCreatePatrolIncidentDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileCreatePatrolIncidentMutation, MobileCreatePatrolIncidentMutationVariables>;
export const MobileUpdatePatrolStatusDocument = new TypedDocumentString(`
    mutation MobileUpdatePatrolStatus($input: UpdatePatrolStatusInput!) {
  updatePatrolStatus(input: $input) {
    id
    status
    paused_at
    total_paused_seconds
    ended_at
  }
}
    `) as unknown as TypedDocumentString<MobileUpdatePatrolStatusMutation, MobileUpdatePatrolStatusMutationVariables>;
export const MobileEndPatrolDocument = new TypedDocumentString(`
    mutation MobileEndPatrol($input: EndPatrolInput!) {
  endPatrol(input: $input) {
    id
    status
    ended_at
  }
}
    `) as unknown as TypedDocumentString<MobileEndPatrolMutation, MobileEndPatrolMutationVariables>;
export const MobileSyncPatrolEventsDocument = new TypedDocumentString(`
    mutation MobileSyncPatrolEvents($input: SyncPatrolEventsInput!) {
  syncPatrolEvents(input: $input) {
    synced_checkpoints
    synced_incidents
    skipped_duplicates
  }
}
    `) as unknown as TypedDocumentString<MobileSyncPatrolEventsMutation, MobileSyncPatrolEventsMutationVariables>;
export const MobileRealizationsDocument = new TypedDocumentString(`
    query MobileRealizations($condoId: String!, $limit: Int, $offset: Int) {
  mobileRealizations(condoId: $condoId, limit: $limit, offset: $offset) {
    id
    title
    heldIn
    coverImageUrl
  }
}
    `) as unknown as TypedDocumentString<MobileRealizationsQuery, MobileRealizationsQueryVariables>;
export const MobileRealizationDocument = new TypedDocumentString(`
    query MobileRealization($id: String!) {
  mobileRealization(id: $id) {
    id
    title
    description
    heldIn
    photoUrls
    beforePhotoUrls
    canCreate
  }
}
    `) as unknown as TypedDocumentString<MobileRealizationQuery, MobileRealizationQueryVariables>;
export const MobileRealizationAccessDocument = new TypedDocumentString(`
    query MobileRealizationAccess($condoId: String!) {
  mobileRealizationAccess(condoId: $condoId) {
    canCreate
  }
}
    `) as unknown as TypedDocumentString<MobileRealizationAccessQuery, MobileRealizationAccessQueryVariables>;
export const MobileCreateRealizationDocument = new TypedDocumentString(`
    mutation MobileCreateRealization($data: MobileCreateRealizationInput!) {
  mobileCreateRealization(data: $data) {
    id
    title
  }
}
    `) as unknown as TypedDocumentString<MobileCreateRealizationMutation, MobileCreateRealizationMutationVariables>;
export const MobileTaskCountsDocument = new TypedDocumentString(`
    query MobileTaskCounts($condoId: String!) {
  mobileTaskCounts(condoId: $condoId) {
    todo
    doing
    done
    overdue
    canCreate
    canExecute
    mineLocked
  }
}
    `) as unknown as TypedDocumentString<MobileTaskCountsQuery, MobileTaskCountsQueryVariables>;
export const MobileTaskListDocument = new TypedDocumentString(`
    query MobileTaskList($condoId: String!, $status: MobileTaskStatus!, $due: MobileTaskDue, $mine: Boolean, $limit: Int, $offset: Int) {
  mobileTaskList(
    condoId: $condoId
    status: $status
    due: $due
    mine: $mine
    limit: $limit
    offset: $offset
  ) {
    id
    title
    priority
    dueDate
    isOverdue
    responsibleName
    status
    photoCount
    commentCount
  }
}
    `) as unknown as TypedDocumentString<MobileTaskListQuery, MobileTaskListQueryVariables>;
export const MobileTaskDocument = new TypedDocumentString(`
    query MobileTask($id: String!) {
  mobileTask(id: $id) {
    id
    title
    description
    priority
    dueDate
    isOverdue
    status
    responsibleId
    responsibleName
    beforePhotoUrls
    afterPhotoUrls
    comments {
      id
      content
      authorName
      createdAt
    }
    startedByName
    startedAt
    completedByName
    completedAt
    occurrenceId
    occurrenceTitle
    canExecute
    canEdit
    canCreate
  }
}
    `) as unknown as TypedDocumentString<MobileTaskQuery, MobileTaskQueryVariables>;
export const MobileTaskFormOptionsDocument = new TypedDocumentString(`
    query MobileTaskFormOptions($condoId: String!) {
  mobileTaskFormOptions(condoId: $condoId) {
    canCreate
    responsibles {
      id
      name
    }
    categories {
      id
      name
    }
  }
}
    `) as unknown as TypedDocumentString<MobileTaskFormOptionsQuery, MobileTaskFormOptionsQueryVariables>;
export const MobileMoveTaskDocument = new TypedDocumentString(`
    mutation MobileMoveTask($id: String!, $status: MobileTaskStatus!) {
  mobileMoveTask(id: $id, status: $status) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobileMoveTaskMutation, MobileMoveTaskMutationVariables>;
export const MobileAddTaskCommentDocument = new TypedDocumentString(`
    mutation MobileAddTaskComment($id: String!, $content: String!) {
  mobileAddTaskComment(id: $id, content: $content) {
    id
  }
}
    `) as unknown as TypedDocumentString<MobileAddTaskCommentMutation, MobileAddTaskCommentMutationVariables>;
export const MobileAddTaskPhotosDocument = new TypedDocumentString(`
    mutation MobileAddTaskPhotos($id: String!, $kind: MobileTaskPhotoKind!, $urls: [String!]!) {
  mobileAddTaskPhotos(id: $id, kind: $kind, urls: $urls) {
    id
  }
}
    `) as unknown as TypedDocumentString<MobileAddTaskPhotosMutation, MobileAddTaskPhotosMutationVariables>;
export const MobileRemoveTaskPhotoDocument = new TypedDocumentString(`
    mutation MobileRemoveTaskPhoto($id: String!, $url: String!) {
  mobileRemoveTaskPhoto(id: $id, url: $url) {
    id
  }
}
    `) as unknown as TypedDocumentString<MobileRemoveTaskPhotoMutation, MobileRemoveTaskPhotoMutationVariables>;
export const MobileCreateTaskDocument = new TypedDocumentString(`
    mutation MobileCreateTask($data: MobileCreateTaskInput!) {
  mobileCreateTask(data: $data) {
    id
    title
  }
}
    `) as unknown as TypedDocumentString<MobileCreateTaskMutation, MobileCreateTaskMutationVariables>;