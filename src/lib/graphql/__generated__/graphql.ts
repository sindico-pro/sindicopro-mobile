/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export type CreateAuthInput = {
  email: string;
  password: string;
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

export type RefreshTokenClientSideInput = {
  refreshToken: string;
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


export type MobileMovingsQuery = { mobileMovings: { canUpdate: boolean, items: Array<{ id: string, condoId: string, blockId: string | null, unityId: string | null, blockName: string | null, unityName: string | null, personName: string, personPhone: string, movingType: MobileMovingType, status: MobileMovingStatus, scheduledAt: string, endsAt: string, durationMinutes: number, hasNotes: boolean }>, counts: { today: number, scheduled: number, completed: number, cancelled: number }, upcomingBlackouts: Array<{ id: string, reason: string, note: string | null, startsAt: string, endsAt: string }> } };

export type MobileMovingQueryVariables = Exact<{
  id: string;
}>;


export type MobileMovingQuery = { mobileMoving: { id: string, condoId: string, blockId: string | null, unityId: string | null, blockName: string | null, unityName: string | null, personName: string, personEmail: string, personPhone: string, whoAreYou: string, movingType: MobileMovingType, status: MobileMovingStatus, scheduledAt: string, endsAt: string, durationMinutes: number, notes: string | null, createdAt: string, canUpdate: boolean } };

export type MobileUpdateMovingStatusMutationVariables = Exact<{
  id: string;
  status: MobileMovingStatus;
}>;


export type MobileUpdateMovingStatusMutation = { mobileUpdateMovingStatus: { id: string, status: MobileMovingStatus } };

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
    `) as unknown as TypedDocumentString<MobileMovingsQuery, MobileMovingsQueryVariables>;
export const MobileMovingDocument = new TypedDocumentString(`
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
    `) as unknown as TypedDocumentString<MobileMovingQuery, MobileMovingQueryVariables>;
export const MobileUpdateMovingStatusDocument = new TypedDocumentString(`
    mutation MobileUpdateMovingStatus($id: String!, $status: MobileMovingStatus!) {
  mobileUpdateMovingStatus(id: $id, status: $status) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<MobileUpdateMovingStatusMutation, MobileUpdateMovingStatusMutationVariables>;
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