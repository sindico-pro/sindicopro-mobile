/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  mutation CreateMobileSession($data: CreateAuthInput!) {\n    createMobileSession(data: $data) {\n      accessToken\n      refreshToken\n      person {\n        id\n        name\n        email\n        status\n      }\n    }\n  }\n": typeof types.CreateMobileSessionDocument,
    "\n  mutation RefreshMobileSession($data: RefreshTokenClientSideInput!) {\n    refreshMobileSession(data: $data) {\n      accessToken\n      refreshToken\n    }\n  }\n": typeof types.RefreshMobileSessionDocument,
    "\n  mutation RevokeMobileSession($refreshToken: String!) {\n    revokeMobileSession(refreshToken: $refreshToken)\n  }\n": typeof types.RevokeMobileSessionDocument,
    "\n  query MobileMe {\n    mobileMe {\n      id\n      name\n      email\n      status\n    }\n  }\n": typeof types.MobileMeDocument,
    "\n  query MobileCondos {\n    mobileCondos {\n      id\n      name\n      features\n    }\n  }\n": typeof types.MobileCondosDocument,
    "\n  query MobileHome($condoId: String!) {\n    mobileHome(condoId: $condoId) {\n      occurrences {\n        open\n        withoutResponse\n        pendingManager\n        closed\n      }\n      tasks {\n        overdue\n        dueToday\n        dueTomorrow\n      }\n      recentRealizations {\n        id\n        title\n        heldIn\n        coverImageUrl\n      }\n      movings {\n        today\n        upcomingWeek\n      }\n      packages {\n        awaitingPickup\n      }\n      inventory {\n        inProgress\n      }\n    }\n  }\n": typeof types.MobileHomeDocument,
    "\n  query MobileInventoryPlaces($condoId: String!) {\n    mobileInventoryPlaces(condoId: $condoId) {\n      canCreate\n      canUpdate\n      consumablePlacesCount\n      places {\n        id\n        name\n        placeTypeName\n        deviceCount\n        inProgressCount\n        lastCompletedAt\n      }\n      activeInspections {\n        id\n        placeId\n        placeName\n        type\n        status\n        residentName\n        recipientName\n        startedAt\n        completedAt\n        totalItems\n        reviewedItems\n        nonconformingItems\n        isLegacy\n      }\n    }\n  }\n": typeof types.MobileInventoryPlacesDocument,
    "\n  query MobilePlaceInspections($placeId: String!, $limit: Int, $offset: Int) {\n    mobilePlaceInspections(placeId: $placeId, limit: $limit, offset: $offset) {\n      placeId\n      placeName\n      deviceCount\n      canCreate\n      canUpdate\n      inspections {\n        id\n        placeId\n        placeName\n        type\n        status\n        residentName\n        recipientName\n        startedAt\n        completedAt\n        totalItems\n        reviewedItems\n        nonconformingItems\n        isLegacy\n      }\n    }\n  }\n": typeof types.MobilePlaceInspectionsDocument,
    "\n  query MobileInventoryFormOptions($condoId: String!) {\n    mobileInventoryFormOptions(condoId: $condoId) {\n      canCreate\n      blocks {\n        id\n        name\n        unities {\n          id\n          name\n        }\n      }\n      residents {\n        id\n        name\n        email\n        blockId\n        unityId\n        blockName\n        unityName\n      }\n    }\n  }\n": typeof types.MobileInventoryFormOptionsDocument,
    "\n  query MobileInventoryInspection($id: String!) {\n    mobileInventoryInspection(id: $id) {\n      id\n      placeId\n      condoId\n      placeName\n      type\n      status\n      signoffStatus\n      residentId\n      residentName\n      blockId\n      blockName\n      unityId\n      unityName\n      recipientName\n      recipientEmail\n      sendReceipt\n      performedByName\n      version\n      startedAt\n      completedAt\n      canUpdate\n      items {\n        id\n        deviceId\n        position\n        name\n        expectedQuantity\n        observedQuantity\n        affectedQuantity\n        result\n        issueType\n        observation\n        evidence {\n          id\n          contentType\n          sizeBytes\n          createdAt\n        }\n      }\n      signature {\n        id\n        signerName\n        statementVersion\n        signedAt\n      }\n    }\n  }\n": typeof types.MobileInventoryInspectionDocument,
    "\n  mutation MobileStartInventoryInspection($data: MobileStartInventoryInspectionInput!) {\n    mobileStartInventoryInspection(data: $data) {\n      id\n    }\n  }\n": typeof types.MobileStartInventoryInspectionDocument,
    "\n  mutation MobileUpdateInventoryInspectionItem($data: MobileUpdateInventoryInspectionItemInput!) {\n    mobileUpdateInventoryInspectionItem(data: $data) {\n      id\n      version\n      status\n      items {\n        id\n        result\n        issueType\n        observedQuantity\n        affectedQuantity\n        observation\n        evidence {\n          id\n          contentType\n          sizeBytes\n          createdAt\n        }\n      }\n    }\n  }\n": typeof types.MobileUpdateInventoryInspectionItemDocument,
    "\n  mutation MobileRequestInventoryInspectionSignoff($id: String!, $expectedVersion: Int!) {\n    mobileRequestInventoryInspectionSignoff(id: $id, expectedVersion: $expectedVersion) {\n      id\n      version\n      status\n    }\n  }\n": typeof types.MobileRequestInventoryInspectionSignoffDocument,
    "\n  query MobileMovings(\n    $condoId: String!\n    $status: MobileMovingStatus\n    $movingType: MobileMovingType\n    $rangeStart: DateTime\n    $rangeEnd: DateTime\n    $search: String\n    $limit: Int\n    $offset: Int\n  ) {\n    mobileMovings(\n      condoId: $condoId\n      status: $status\n      movingType: $movingType\n      rangeStart: $rangeStart\n      rangeEnd: $rangeEnd\n      search: $search\n      limit: $limit\n      offset: $offset\n    ) {\n      items {\n        id\n        condoId\n        blockId\n        unityId\n        blockName\n        unityName\n        personName\n        personPhone\n        movingType\n        status\n        scheduledAt\n        endsAt\n        durationMinutes\n        hasNotes\n      }\n      counts {\n        today\n        scheduled\n        completed\n        cancelled\n      }\n      upcomingBlackouts {\n        id\n        reason\n        note\n        startsAt\n        endsAt\n      }\n      canUpdate\n    }\n  }\n": typeof types.MobileMovingsDocument,
    "\n  query MobileMoving($id: String!) {\n    mobileMoving(id: $id) {\n      id\n      condoId\n      blockId\n      unityId\n      blockName\n      unityName\n      personName\n      personEmail\n      personPhone\n      whoAreYou\n      movingType\n      status\n      scheduledAt\n      endsAt\n      durationMinutes\n      notes\n      createdAt\n      canUpdate\n    }\n  }\n": typeof types.MobileMovingDocument,
    "\n  mutation MobileUpdateMovingStatus($id: String!, $status: MobileMovingStatus!) {\n    mobileUpdateMovingStatus(id: $id, status: $status) {\n      id\n      status\n    }\n  }\n": typeof types.MobileUpdateMovingStatusDocument,
    "\n  query MobileOccurrences($condoId: String!, $filter: MobileOccurrenceFilter!) {\n    mobileOccurrences(condoId: $condoId, filter: $filter) {\n      id\n      title\n      status\n      occurredAt\n      createdAt\n    }\n  }\n": typeof types.MobileOccurrencesDocument,
    "\n  query MobileOccurrence($id: String!) {\n    mobileOccurrence(id: $id) {\n      id\n      title\n      description\n      status\n      occurredAt\n      authorName\n      fileUrls\n      responses {\n        id\n        content\n        fromManager\n        authorName\n        fileUrls\n        createdAt\n      }\n      canRespond\n      canClose\n    }\n  }\n": typeof types.MobileOccurrenceDocument,
    "\n  query MobileOccurrenceAccess($condoId: String!) {\n    mobileOccurrenceAccess(condoId: $condoId) {\n      canCreate\n    }\n  }\n": typeof types.MobileOccurrenceAccessDocument,
    "\n  mutation MobileCreateOccurrence($data: MobileCreateOccurrenceInput!) {\n    mobileCreateOccurrence(data: $data) {\n      id\n      title\n    }\n  }\n": typeof types.MobileCreateOccurrenceDocument,
    "\n  mutation MobileRespondOccurrence($id: String!, $content: String!, $fileUrls: [String!]) {\n    mobileRespondOccurrence(id: $id, content: $content, fileUrls: $fileUrls) {\n      id\n    }\n  }\n": typeof types.MobileRespondOccurrenceDocument,
    "\n  mutation MobileCloseOccurrence($id: String!) {\n    mobileCloseOccurrence(id: $id) {\n      id\n    }\n  }\n": typeof types.MobileCloseOccurrenceDocument,
    "\n  query MobilePackages(\n    $condoId: String!\n    $status: MobilePackageStatus\n    $search: String\n    $limit: Int\n    $offset: Int\n  ) {\n    mobilePackages(\n      condoId: $condoId\n      status: $status\n      search: $search\n      limit: $limit\n      offset: $offset\n    ) {\n      items {\n        id\n        condoId\n        code\n        status\n        blockName\n        unityName\n        recipientName\n        registeredAt\n        waitingMinutes\n        coverPhotoUrl\n        photoCount\n        emailStatus\n      }\n      counts {\n        awaitingPickup\n        pickedUp\n        canceled\n      }\n      canCreate\n      canUpdate\n    }\n  }\n": typeof types.MobilePackagesDocument,
    "\n  query MobilePackage($id: String!) {\n    mobilePackage(id: $id) {\n      id\n      condoId\n      blockId\n      unityId\n      blockName\n      unityName\n      recipientName\n      recipientEmail\n      code\n      status\n      registeredAt\n      pickedUpAt\n      pickedUpByName\n      canceledAt\n      cancellationReason\n      derivedFromPackageId\n      hasNotificationAttempt\n      emailStatus\n      waitingMinutes\n      photos {\n        id\n        url\n        position\n        createdAt\n      }\n      events {\n        id\n        type\n        recipientEmail\n        occurredAt\n      }\n      canCreate\n      canUpdate\n    }\n  }\n": typeof types.MobilePackageDocument,
    "\n  query MobilePackageFormOptions($condoId: String!) {\n    mobilePackageFormOptions(condoId: $condoId) {\n      canCreate\n      blocks {\n        id\n        name\n        unities {\n          id\n          name\n        }\n      }\n      residents {\n        id\n        name\n        email\n        blockId\n        unityId\n        blockName\n        unityName\n      }\n    }\n  }\n": typeof types.MobilePackageFormOptionsDocument,
    "\n  mutation MobileRegisterPackage($data: MobileRegisterPackageInput!) {\n    mobileRegisterPackage(data: $data) {\n      id\n      code\n      recipientName\n      recipientEmail\n      emailStatus\n    }\n  }\n": typeof types.MobileRegisterPackageDocument,
    "\n  mutation MobilePickupPackage($id: String!, $pickedUpByName: String) {\n    mobilePickupPackage(id: $id, pickedUpByName: $pickedUpByName) {\n      id\n      status\n    }\n  }\n": typeof types.MobilePickupPackageDocument,
    "\n  mutation MobileCancelPackage($id: String!, $reason: String!) {\n    mobileCancelPackage(id: $id, reason: $reason) {\n      id\n      status\n    }\n  }\n": typeof types.MobileCancelPackageDocument,
    "\n  mutation MobileDerivePackage($data: MobileDerivePackageInput!) {\n    mobileDerivePackage(data: $data) {\n      id\n      code\n      recipientName\n      recipientEmail\n      emailStatus\n    }\n  }\n": typeof types.MobileDerivePackageDocument,
    "\n  query MobilePatrolsList($input: FetchPatrolsPaginatedInput!) {\n    fetchPatrolsPaginated(input: $input) {\n      total\n      has_more\n      items {\n        id\n        status\n        condo_id\n        responsible_id\n        route_id\n        expected_checkpoints_count\n        total_distance_meters\n        checkpoints_count\n        manual_checkpoints_count\n        incidents_count\n        open_incidents_count\n        critical_incidents_count\n        started_at\n        ended_at\n        net_duration_seconds\n        is_stale\n        observations\n        condo {\n          id\n          name\n        }\n        responsible {\n          id\n          name\n        }\n        route {\n          id\n          name\n          points_count\n        }\n      }\n    }\n  }\n": typeof types.MobilePatrolsListDocument,
    "\n  query MobileMyActivePatrol($condo_id: String) {\n    getMyActivePatrol(condo_id: $condo_id) {\n      id\n      status\n      condo_id\n      responsible_id\n      started_at\n      net_duration_seconds\n      manual_checkpoints_count\n      incidents_count\n      condo {\n        id\n        name\n      }\n    }\n  }\n": typeof types.MobileMyActivePatrolDocument,
    "\n  query MobilePatrolDetail($patrol_id: String!) {\n    getPatrolById(patrol_id: $patrol_id) {\n      id\n      status\n      condo_id\n      responsible_id\n      route_id\n      expected_checkpoints_count\n      total_distance_meters\n      checkpoints_count\n      manual_checkpoints_count\n      incidents_count\n      open_incidents_count\n      critical_incidents_count\n      started_at\n      ended_at\n      paused_at\n      total_paused_seconds\n      net_duration_seconds\n      is_stale\n      observations\n      condo {\n        id\n        name\n      }\n      responsible {\n        id\n        name\n      }\n      route {\n        id\n        name\n        points_count\n        points {\n          id\n          name\n          order_index\n          qr_token\n        }\n      }\n      checkpoints {\n        id\n        kind\n        route_point_id\n        route_point_name\n        latitude\n        longitude\n        accuracy_meters\n        label\n        observations\n        recorded_at\n      }\n      incidents {\n        id\n        title\n        description\n        category\n        severity\n        status\n        latitude\n        longitude\n        location_label\n        audio_url\n        audio_duration_seconds\n        audio_transcript\n        transcription_status\n        linked_occurrence_id\n        recorded_at\n        photos {\n          url\n          thumb_url\n          canonical_ref\n        }\n        reported_by {\n          id\n          name\n        }\n      }\n    }\n  }\n": typeof types.MobilePatrolDetailDocument,
    "\n  query MobilePatrolRoutes($condo_id: String!) {\n    listPatrolRoutes(condo_id: $condo_id) {\n      id\n      name\n      description\n      expected_duration_minutes\n      is_active\n      points_count\n      points {\n        id\n        name\n        order_index\n        qr_token\n      }\n    }\n  }\n": typeof types.MobilePatrolRoutesDocument,
    "\n  query MobilePatrolAiAccess {\n    getPatrolAiAccess {\n      audio_transcription_enabled\n      reason\n    }\n  }\n": typeof types.MobilePatrolAiAccessDocument,
    "\n  mutation MobileStartPatrol($input: StartPatrolInput!) {\n    startPatrol(input: $input) {\n      id\n      status\n      condo_id\n      started_at\n    }\n  }\n": typeof types.MobileStartPatrolDocument,
    "\n  mutation MobileAddPatrolCheckpoint($input: AddPatrolCheckpointInput!) {\n    addPatrolCheckpoint(input: $input) {\n      id\n      patrol_id\n      kind\n      latitude\n      longitude\n      label\n      recorded_at\n    }\n  }\n": typeof types.MobileAddPatrolCheckpointDocument,
    "\n  mutation MobileScanPatrolQr($input: ScanPatrolQrInput!) {\n    scanPatrolQr(input: $input) {\n      id\n      patrol_id\n      kind\n      route_point_id\n      route_point_name\n      label\n      recorded_at\n    }\n  }\n": typeof types.MobileScanPatrolQrDocument,
    "\n  mutation MobileCreatePatrolIncident($input: CreatePatrolIncidentInput!) {\n    createPatrolIncident(input: $input) {\n      id\n      title\n      severity\n      category\n      linked_occurrence_id\n      recorded_at\n    }\n  }\n": typeof types.MobileCreatePatrolIncidentDocument,
    "\n  mutation MobileUpdatePatrolStatus($input: UpdatePatrolStatusInput!) {\n    updatePatrolStatus(input: $input) {\n      id\n      status\n      paused_at\n      total_paused_seconds\n      ended_at\n    }\n  }\n": typeof types.MobileUpdatePatrolStatusDocument,
    "\n  mutation MobileEndPatrol($input: EndPatrolInput!) {\n    endPatrol(input: $input) {\n      id\n      status\n      ended_at\n    }\n  }\n": typeof types.MobileEndPatrolDocument,
    "\n  mutation MobileSyncPatrolEvents($input: SyncPatrolEventsInput!) {\n    syncPatrolEvents(input: $input) {\n      synced_checkpoints\n      synced_incidents\n      skipped_duplicates\n    }\n  }\n": typeof types.MobileSyncPatrolEventsDocument,
    "\n  query MobileRealizations($condoId: String!, $limit: Int, $offset: Int) {\n    mobileRealizations(condoId: $condoId, limit: $limit, offset: $offset) {\n      id\n      title\n      heldIn\n      coverImageUrl\n    }\n  }\n": typeof types.MobileRealizationsDocument,
    "\n  query MobileRealization($id: String!) {\n    mobileRealization(id: $id) {\n      id\n      title\n      description\n      heldIn\n      photoUrls\n      beforePhotoUrls\n      canCreate\n    }\n  }\n": typeof types.MobileRealizationDocument,
    "\n  query MobileRealizationAccess($condoId: String!) {\n    mobileRealizationAccess(condoId: $condoId) {\n      canCreate\n    }\n  }\n": typeof types.MobileRealizationAccessDocument,
    "\n  mutation MobileCreateRealization($data: MobileCreateRealizationInput!) {\n    mobileCreateRealization(data: $data) {\n      id\n      title\n    }\n  }\n": typeof types.MobileCreateRealizationDocument,
    "\n  query MobileTaskCounts($condoId: String!) {\n    mobileTaskCounts(condoId: $condoId) {\n      todo\n      doing\n      done\n      overdue\n      canCreate\n      canExecute\n      mineLocked\n    }\n  }\n": typeof types.MobileTaskCountsDocument,
    "\n  query MobileTaskList(\n    $condoId: String!\n    $status: MobileTaskStatus!\n    $due: MobileTaskDue\n    $mine: Boolean\n    $limit: Int\n    $offset: Int\n  ) {\n    mobileTaskList(\n      condoId: $condoId\n      status: $status\n      due: $due\n      mine: $mine\n      limit: $limit\n      offset: $offset\n    ) {\n      id\n      title\n      priority\n      dueDate\n      isOverdue\n      responsibleName\n      status\n      photoCount\n      commentCount\n    }\n  }\n": typeof types.MobileTaskListDocument,
    "\n  query MobileTask($id: String!) {\n    mobileTask(id: $id) {\n      id\n      title\n      description\n      priority\n      dueDate\n      isOverdue\n      status\n      responsibleId\n      responsibleName\n      beforePhotoUrls\n      afterPhotoUrls\n      comments {\n        id\n        content\n        authorName\n        createdAt\n      }\n      startedByName\n      startedAt\n      completedByName\n      completedAt\n      occurrenceId\n      occurrenceTitle\n      canExecute\n      canEdit\n      canCreate\n    }\n  }\n": typeof types.MobileTaskDocument,
    "\n  query MobileTaskFormOptions($condoId: String!) {\n    mobileTaskFormOptions(condoId: $condoId) {\n      canCreate\n      responsibles {\n        id\n        name\n      }\n      categories {\n        id\n        name\n      }\n    }\n  }\n": typeof types.MobileTaskFormOptionsDocument,
    "\n  mutation MobileMoveTask($id: String!, $status: MobileTaskStatus!) {\n    mobileMoveTask(id: $id, status: $status) {\n      id\n      status\n    }\n  }\n": typeof types.MobileMoveTaskDocument,
    "\n  mutation MobileAddTaskComment($id: String!, $content: String!) {\n    mobileAddTaskComment(id: $id, content: $content) {\n      id\n    }\n  }\n": typeof types.MobileAddTaskCommentDocument,
    "\n  mutation MobileAddTaskPhotos($id: String!, $kind: MobileTaskPhotoKind!, $urls: [String!]!) {\n    mobileAddTaskPhotos(id: $id, kind: $kind, urls: $urls) {\n      id\n    }\n  }\n": typeof types.MobileAddTaskPhotosDocument,
    "\n  mutation MobileRemoveTaskPhoto($id: String!, $url: String!) {\n    mobileRemoveTaskPhoto(id: $id, url: $url) {\n      id\n    }\n  }\n": typeof types.MobileRemoveTaskPhotoDocument,
    "\n  mutation MobileCreateTask($data: MobileCreateTaskInput!) {\n    mobileCreateTask(data: $data) {\n      id\n      title\n    }\n  }\n": typeof types.MobileCreateTaskDocument,
};
const documents: Documents = {
    "\n  mutation CreateMobileSession($data: CreateAuthInput!) {\n    createMobileSession(data: $data) {\n      accessToken\n      refreshToken\n      person {\n        id\n        name\n        email\n        status\n      }\n    }\n  }\n": types.CreateMobileSessionDocument,
    "\n  mutation RefreshMobileSession($data: RefreshTokenClientSideInput!) {\n    refreshMobileSession(data: $data) {\n      accessToken\n      refreshToken\n    }\n  }\n": types.RefreshMobileSessionDocument,
    "\n  mutation RevokeMobileSession($refreshToken: String!) {\n    revokeMobileSession(refreshToken: $refreshToken)\n  }\n": types.RevokeMobileSessionDocument,
    "\n  query MobileMe {\n    mobileMe {\n      id\n      name\n      email\n      status\n    }\n  }\n": types.MobileMeDocument,
    "\n  query MobileCondos {\n    mobileCondos {\n      id\n      name\n      features\n    }\n  }\n": types.MobileCondosDocument,
    "\n  query MobileHome($condoId: String!) {\n    mobileHome(condoId: $condoId) {\n      occurrences {\n        open\n        withoutResponse\n        pendingManager\n        closed\n      }\n      tasks {\n        overdue\n        dueToday\n        dueTomorrow\n      }\n      recentRealizations {\n        id\n        title\n        heldIn\n        coverImageUrl\n      }\n      movings {\n        today\n        upcomingWeek\n      }\n      packages {\n        awaitingPickup\n      }\n      inventory {\n        inProgress\n      }\n    }\n  }\n": types.MobileHomeDocument,
    "\n  query MobileInventoryPlaces($condoId: String!) {\n    mobileInventoryPlaces(condoId: $condoId) {\n      canCreate\n      canUpdate\n      consumablePlacesCount\n      places {\n        id\n        name\n        placeTypeName\n        deviceCount\n        inProgressCount\n        lastCompletedAt\n      }\n      activeInspections {\n        id\n        placeId\n        placeName\n        type\n        status\n        residentName\n        recipientName\n        startedAt\n        completedAt\n        totalItems\n        reviewedItems\n        nonconformingItems\n        isLegacy\n      }\n    }\n  }\n": types.MobileInventoryPlacesDocument,
    "\n  query MobilePlaceInspections($placeId: String!, $limit: Int, $offset: Int) {\n    mobilePlaceInspections(placeId: $placeId, limit: $limit, offset: $offset) {\n      placeId\n      placeName\n      deviceCount\n      canCreate\n      canUpdate\n      inspections {\n        id\n        placeId\n        placeName\n        type\n        status\n        residentName\n        recipientName\n        startedAt\n        completedAt\n        totalItems\n        reviewedItems\n        nonconformingItems\n        isLegacy\n      }\n    }\n  }\n": types.MobilePlaceInspectionsDocument,
    "\n  query MobileInventoryFormOptions($condoId: String!) {\n    mobileInventoryFormOptions(condoId: $condoId) {\n      canCreate\n      blocks {\n        id\n        name\n        unities {\n          id\n          name\n        }\n      }\n      residents {\n        id\n        name\n        email\n        blockId\n        unityId\n        blockName\n        unityName\n      }\n    }\n  }\n": types.MobileInventoryFormOptionsDocument,
    "\n  query MobileInventoryInspection($id: String!) {\n    mobileInventoryInspection(id: $id) {\n      id\n      placeId\n      condoId\n      placeName\n      type\n      status\n      signoffStatus\n      residentId\n      residentName\n      blockId\n      blockName\n      unityId\n      unityName\n      recipientName\n      recipientEmail\n      sendReceipt\n      performedByName\n      version\n      startedAt\n      completedAt\n      canUpdate\n      items {\n        id\n        deviceId\n        position\n        name\n        expectedQuantity\n        observedQuantity\n        affectedQuantity\n        result\n        issueType\n        observation\n        evidence {\n          id\n          contentType\n          sizeBytes\n          createdAt\n        }\n      }\n      signature {\n        id\n        signerName\n        statementVersion\n        signedAt\n      }\n    }\n  }\n": types.MobileInventoryInspectionDocument,
    "\n  mutation MobileStartInventoryInspection($data: MobileStartInventoryInspectionInput!) {\n    mobileStartInventoryInspection(data: $data) {\n      id\n    }\n  }\n": types.MobileStartInventoryInspectionDocument,
    "\n  mutation MobileUpdateInventoryInspectionItem($data: MobileUpdateInventoryInspectionItemInput!) {\n    mobileUpdateInventoryInspectionItem(data: $data) {\n      id\n      version\n      status\n      items {\n        id\n        result\n        issueType\n        observedQuantity\n        affectedQuantity\n        observation\n        evidence {\n          id\n          contentType\n          sizeBytes\n          createdAt\n        }\n      }\n    }\n  }\n": types.MobileUpdateInventoryInspectionItemDocument,
    "\n  mutation MobileRequestInventoryInspectionSignoff($id: String!, $expectedVersion: Int!) {\n    mobileRequestInventoryInspectionSignoff(id: $id, expectedVersion: $expectedVersion) {\n      id\n      version\n      status\n    }\n  }\n": types.MobileRequestInventoryInspectionSignoffDocument,
    "\n  query MobileMovings(\n    $condoId: String!\n    $status: MobileMovingStatus\n    $movingType: MobileMovingType\n    $rangeStart: DateTime\n    $rangeEnd: DateTime\n    $search: String\n    $limit: Int\n    $offset: Int\n  ) {\n    mobileMovings(\n      condoId: $condoId\n      status: $status\n      movingType: $movingType\n      rangeStart: $rangeStart\n      rangeEnd: $rangeEnd\n      search: $search\n      limit: $limit\n      offset: $offset\n    ) {\n      items {\n        id\n        condoId\n        blockId\n        unityId\n        blockName\n        unityName\n        personName\n        personPhone\n        movingType\n        status\n        scheduledAt\n        endsAt\n        durationMinutes\n        hasNotes\n      }\n      counts {\n        today\n        scheduled\n        completed\n        cancelled\n      }\n      upcomingBlackouts {\n        id\n        reason\n        note\n        startsAt\n        endsAt\n      }\n      canUpdate\n    }\n  }\n": types.MobileMovingsDocument,
    "\n  query MobileMoving($id: String!) {\n    mobileMoving(id: $id) {\n      id\n      condoId\n      blockId\n      unityId\n      blockName\n      unityName\n      personName\n      personEmail\n      personPhone\n      whoAreYou\n      movingType\n      status\n      scheduledAt\n      endsAt\n      durationMinutes\n      notes\n      createdAt\n      canUpdate\n    }\n  }\n": types.MobileMovingDocument,
    "\n  mutation MobileUpdateMovingStatus($id: String!, $status: MobileMovingStatus!) {\n    mobileUpdateMovingStatus(id: $id, status: $status) {\n      id\n      status\n    }\n  }\n": types.MobileUpdateMovingStatusDocument,
    "\n  query MobileOccurrences($condoId: String!, $filter: MobileOccurrenceFilter!) {\n    mobileOccurrences(condoId: $condoId, filter: $filter) {\n      id\n      title\n      status\n      occurredAt\n      createdAt\n    }\n  }\n": types.MobileOccurrencesDocument,
    "\n  query MobileOccurrence($id: String!) {\n    mobileOccurrence(id: $id) {\n      id\n      title\n      description\n      status\n      occurredAt\n      authorName\n      fileUrls\n      responses {\n        id\n        content\n        fromManager\n        authorName\n        fileUrls\n        createdAt\n      }\n      canRespond\n      canClose\n    }\n  }\n": types.MobileOccurrenceDocument,
    "\n  query MobileOccurrenceAccess($condoId: String!) {\n    mobileOccurrenceAccess(condoId: $condoId) {\n      canCreate\n    }\n  }\n": types.MobileOccurrenceAccessDocument,
    "\n  mutation MobileCreateOccurrence($data: MobileCreateOccurrenceInput!) {\n    mobileCreateOccurrence(data: $data) {\n      id\n      title\n    }\n  }\n": types.MobileCreateOccurrenceDocument,
    "\n  mutation MobileRespondOccurrence($id: String!, $content: String!, $fileUrls: [String!]) {\n    mobileRespondOccurrence(id: $id, content: $content, fileUrls: $fileUrls) {\n      id\n    }\n  }\n": types.MobileRespondOccurrenceDocument,
    "\n  mutation MobileCloseOccurrence($id: String!) {\n    mobileCloseOccurrence(id: $id) {\n      id\n    }\n  }\n": types.MobileCloseOccurrenceDocument,
    "\n  query MobilePackages(\n    $condoId: String!\n    $status: MobilePackageStatus\n    $search: String\n    $limit: Int\n    $offset: Int\n  ) {\n    mobilePackages(\n      condoId: $condoId\n      status: $status\n      search: $search\n      limit: $limit\n      offset: $offset\n    ) {\n      items {\n        id\n        condoId\n        code\n        status\n        blockName\n        unityName\n        recipientName\n        registeredAt\n        waitingMinutes\n        coverPhotoUrl\n        photoCount\n        emailStatus\n      }\n      counts {\n        awaitingPickup\n        pickedUp\n        canceled\n      }\n      canCreate\n      canUpdate\n    }\n  }\n": types.MobilePackagesDocument,
    "\n  query MobilePackage($id: String!) {\n    mobilePackage(id: $id) {\n      id\n      condoId\n      blockId\n      unityId\n      blockName\n      unityName\n      recipientName\n      recipientEmail\n      code\n      status\n      registeredAt\n      pickedUpAt\n      pickedUpByName\n      canceledAt\n      cancellationReason\n      derivedFromPackageId\n      hasNotificationAttempt\n      emailStatus\n      waitingMinutes\n      photos {\n        id\n        url\n        position\n        createdAt\n      }\n      events {\n        id\n        type\n        recipientEmail\n        occurredAt\n      }\n      canCreate\n      canUpdate\n    }\n  }\n": types.MobilePackageDocument,
    "\n  query MobilePackageFormOptions($condoId: String!) {\n    mobilePackageFormOptions(condoId: $condoId) {\n      canCreate\n      blocks {\n        id\n        name\n        unities {\n          id\n          name\n        }\n      }\n      residents {\n        id\n        name\n        email\n        blockId\n        unityId\n        blockName\n        unityName\n      }\n    }\n  }\n": types.MobilePackageFormOptionsDocument,
    "\n  mutation MobileRegisterPackage($data: MobileRegisterPackageInput!) {\n    mobileRegisterPackage(data: $data) {\n      id\n      code\n      recipientName\n      recipientEmail\n      emailStatus\n    }\n  }\n": types.MobileRegisterPackageDocument,
    "\n  mutation MobilePickupPackage($id: String!, $pickedUpByName: String) {\n    mobilePickupPackage(id: $id, pickedUpByName: $pickedUpByName) {\n      id\n      status\n    }\n  }\n": types.MobilePickupPackageDocument,
    "\n  mutation MobileCancelPackage($id: String!, $reason: String!) {\n    mobileCancelPackage(id: $id, reason: $reason) {\n      id\n      status\n    }\n  }\n": types.MobileCancelPackageDocument,
    "\n  mutation MobileDerivePackage($data: MobileDerivePackageInput!) {\n    mobileDerivePackage(data: $data) {\n      id\n      code\n      recipientName\n      recipientEmail\n      emailStatus\n    }\n  }\n": types.MobileDerivePackageDocument,
    "\n  query MobilePatrolsList($input: FetchPatrolsPaginatedInput!) {\n    fetchPatrolsPaginated(input: $input) {\n      total\n      has_more\n      items {\n        id\n        status\n        condo_id\n        responsible_id\n        route_id\n        expected_checkpoints_count\n        total_distance_meters\n        checkpoints_count\n        manual_checkpoints_count\n        incidents_count\n        open_incidents_count\n        critical_incidents_count\n        started_at\n        ended_at\n        net_duration_seconds\n        is_stale\n        observations\n        condo {\n          id\n          name\n        }\n        responsible {\n          id\n          name\n        }\n        route {\n          id\n          name\n          points_count\n        }\n      }\n    }\n  }\n": types.MobilePatrolsListDocument,
    "\n  query MobileMyActivePatrol($condo_id: String) {\n    getMyActivePatrol(condo_id: $condo_id) {\n      id\n      status\n      condo_id\n      responsible_id\n      started_at\n      net_duration_seconds\n      manual_checkpoints_count\n      incidents_count\n      condo {\n        id\n        name\n      }\n    }\n  }\n": types.MobileMyActivePatrolDocument,
    "\n  query MobilePatrolDetail($patrol_id: String!) {\n    getPatrolById(patrol_id: $patrol_id) {\n      id\n      status\n      condo_id\n      responsible_id\n      route_id\n      expected_checkpoints_count\n      total_distance_meters\n      checkpoints_count\n      manual_checkpoints_count\n      incidents_count\n      open_incidents_count\n      critical_incidents_count\n      started_at\n      ended_at\n      paused_at\n      total_paused_seconds\n      net_duration_seconds\n      is_stale\n      observations\n      condo {\n        id\n        name\n      }\n      responsible {\n        id\n        name\n      }\n      route {\n        id\n        name\n        points_count\n        points {\n          id\n          name\n          order_index\n          qr_token\n        }\n      }\n      checkpoints {\n        id\n        kind\n        route_point_id\n        route_point_name\n        latitude\n        longitude\n        accuracy_meters\n        label\n        observations\n        recorded_at\n      }\n      incidents {\n        id\n        title\n        description\n        category\n        severity\n        status\n        latitude\n        longitude\n        location_label\n        audio_url\n        audio_duration_seconds\n        audio_transcript\n        transcription_status\n        linked_occurrence_id\n        recorded_at\n        photos {\n          url\n          thumb_url\n          canonical_ref\n        }\n        reported_by {\n          id\n          name\n        }\n      }\n    }\n  }\n": types.MobilePatrolDetailDocument,
    "\n  query MobilePatrolRoutes($condo_id: String!) {\n    listPatrolRoutes(condo_id: $condo_id) {\n      id\n      name\n      description\n      expected_duration_minutes\n      is_active\n      points_count\n      points {\n        id\n        name\n        order_index\n        qr_token\n      }\n    }\n  }\n": types.MobilePatrolRoutesDocument,
    "\n  query MobilePatrolAiAccess {\n    getPatrolAiAccess {\n      audio_transcription_enabled\n      reason\n    }\n  }\n": types.MobilePatrolAiAccessDocument,
    "\n  mutation MobileStartPatrol($input: StartPatrolInput!) {\n    startPatrol(input: $input) {\n      id\n      status\n      condo_id\n      started_at\n    }\n  }\n": types.MobileStartPatrolDocument,
    "\n  mutation MobileAddPatrolCheckpoint($input: AddPatrolCheckpointInput!) {\n    addPatrolCheckpoint(input: $input) {\n      id\n      patrol_id\n      kind\n      latitude\n      longitude\n      label\n      recorded_at\n    }\n  }\n": types.MobileAddPatrolCheckpointDocument,
    "\n  mutation MobileScanPatrolQr($input: ScanPatrolQrInput!) {\n    scanPatrolQr(input: $input) {\n      id\n      patrol_id\n      kind\n      route_point_id\n      route_point_name\n      label\n      recorded_at\n    }\n  }\n": types.MobileScanPatrolQrDocument,
    "\n  mutation MobileCreatePatrolIncident($input: CreatePatrolIncidentInput!) {\n    createPatrolIncident(input: $input) {\n      id\n      title\n      severity\n      category\n      linked_occurrence_id\n      recorded_at\n    }\n  }\n": types.MobileCreatePatrolIncidentDocument,
    "\n  mutation MobileUpdatePatrolStatus($input: UpdatePatrolStatusInput!) {\n    updatePatrolStatus(input: $input) {\n      id\n      status\n      paused_at\n      total_paused_seconds\n      ended_at\n    }\n  }\n": types.MobileUpdatePatrolStatusDocument,
    "\n  mutation MobileEndPatrol($input: EndPatrolInput!) {\n    endPatrol(input: $input) {\n      id\n      status\n      ended_at\n    }\n  }\n": types.MobileEndPatrolDocument,
    "\n  mutation MobileSyncPatrolEvents($input: SyncPatrolEventsInput!) {\n    syncPatrolEvents(input: $input) {\n      synced_checkpoints\n      synced_incidents\n      skipped_duplicates\n    }\n  }\n": types.MobileSyncPatrolEventsDocument,
    "\n  query MobileRealizations($condoId: String!, $limit: Int, $offset: Int) {\n    mobileRealizations(condoId: $condoId, limit: $limit, offset: $offset) {\n      id\n      title\n      heldIn\n      coverImageUrl\n    }\n  }\n": types.MobileRealizationsDocument,
    "\n  query MobileRealization($id: String!) {\n    mobileRealization(id: $id) {\n      id\n      title\n      description\n      heldIn\n      photoUrls\n      beforePhotoUrls\n      canCreate\n    }\n  }\n": types.MobileRealizationDocument,
    "\n  query MobileRealizationAccess($condoId: String!) {\n    mobileRealizationAccess(condoId: $condoId) {\n      canCreate\n    }\n  }\n": types.MobileRealizationAccessDocument,
    "\n  mutation MobileCreateRealization($data: MobileCreateRealizationInput!) {\n    mobileCreateRealization(data: $data) {\n      id\n      title\n    }\n  }\n": types.MobileCreateRealizationDocument,
    "\n  query MobileTaskCounts($condoId: String!) {\n    mobileTaskCounts(condoId: $condoId) {\n      todo\n      doing\n      done\n      overdue\n      canCreate\n      canExecute\n      mineLocked\n    }\n  }\n": types.MobileTaskCountsDocument,
    "\n  query MobileTaskList(\n    $condoId: String!\n    $status: MobileTaskStatus!\n    $due: MobileTaskDue\n    $mine: Boolean\n    $limit: Int\n    $offset: Int\n  ) {\n    mobileTaskList(\n      condoId: $condoId\n      status: $status\n      due: $due\n      mine: $mine\n      limit: $limit\n      offset: $offset\n    ) {\n      id\n      title\n      priority\n      dueDate\n      isOverdue\n      responsibleName\n      status\n      photoCount\n      commentCount\n    }\n  }\n": types.MobileTaskListDocument,
    "\n  query MobileTask($id: String!) {\n    mobileTask(id: $id) {\n      id\n      title\n      description\n      priority\n      dueDate\n      isOverdue\n      status\n      responsibleId\n      responsibleName\n      beforePhotoUrls\n      afterPhotoUrls\n      comments {\n        id\n        content\n        authorName\n        createdAt\n      }\n      startedByName\n      startedAt\n      completedByName\n      completedAt\n      occurrenceId\n      occurrenceTitle\n      canExecute\n      canEdit\n      canCreate\n    }\n  }\n": types.MobileTaskDocument,
    "\n  query MobileTaskFormOptions($condoId: String!) {\n    mobileTaskFormOptions(condoId: $condoId) {\n      canCreate\n      responsibles {\n        id\n        name\n      }\n      categories {\n        id\n        name\n      }\n    }\n  }\n": types.MobileTaskFormOptionsDocument,
    "\n  mutation MobileMoveTask($id: String!, $status: MobileTaskStatus!) {\n    mobileMoveTask(id: $id, status: $status) {\n      id\n      status\n    }\n  }\n": types.MobileMoveTaskDocument,
    "\n  mutation MobileAddTaskComment($id: String!, $content: String!) {\n    mobileAddTaskComment(id: $id, content: $content) {\n      id\n    }\n  }\n": types.MobileAddTaskCommentDocument,
    "\n  mutation MobileAddTaskPhotos($id: String!, $kind: MobileTaskPhotoKind!, $urls: [String!]!) {\n    mobileAddTaskPhotos(id: $id, kind: $kind, urls: $urls) {\n      id\n    }\n  }\n": types.MobileAddTaskPhotosDocument,
    "\n  mutation MobileRemoveTaskPhoto($id: String!, $url: String!) {\n    mobileRemoveTaskPhoto(id: $id, url: $url) {\n      id\n    }\n  }\n": types.MobileRemoveTaskPhotoDocument,
    "\n  mutation MobileCreateTask($data: MobileCreateTaskInput!) {\n    mobileCreateTask(data: $data) {\n      id\n      title\n    }\n  }\n": types.MobileCreateTaskDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateMobileSession($data: CreateAuthInput!) {\n    createMobileSession(data: $data) {\n      accessToken\n      refreshToken\n      person {\n        id\n        name\n        email\n        status\n      }\n    }\n  }\n"): typeof import('./graphql').CreateMobileSessionDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RefreshMobileSession($data: RefreshTokenClientSideInput!) {\n    refreshMobileSession(data: $data) {\n      accessToken\n      refreshToken\n    }\n  }\n"): typeof import('./graphql').RefreshMobileSessionDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RevokeMobileSession($refreshToken: String!) {\n    revokeMobileSession(refreshToken: $refreshToken)\n  }\n"): typeof import('./graphql').RevokeMobileSessionDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileMe {\n    mobileMe {\n      id\n      name\n      email\n      status\n    }\n  }\n"): typeof import('./graphql').MobileMeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileCondos {\n    mobileCondos {\n      id\n      name\n      features\n    }\n  }\n"): typeof import('./graphql').MobileCondosDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileHome($condoId: String!) {\n    mobileHome(condoId: $condoId) {\n      occurrences {\n        open\n        withoutResponse\n        pendingManager\n        closed\n      }\n      tasks {\n        overdue\n        dueToday\n        dueTomorrow\n      }\n      recentRealizations {\n        id\n        title\n        heldIn\n        coverImageUrl\n      }\n      movings {\n        today\n        upcomingWeek\n      }\n      packages {\n        awaitingPickup\n      }\n      inventory {\n        inProgress\n      }\n    }\n  }\n"): typeof import('./graphql').MobileHomeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileInventoryPlaces($condoId: String!) {\n    mobileInventoryPlaces(condoId: $condoId) {\n      canCreate\n      canUpdate\n      consumablePlacesCount\n      places {\n        id\n        name\n        placeTypeName\n        deviceCount\n        inProgressCount\n        lastCompletedAt\n      }\n      activeInspections {\n        id\n        placeId\n        placeName\n        type\n        status\n        residentName\n        recipientName\n        startedAt\n        completedAt\n        totalItems\n        reviewedItems\n        nonconformingItems\n        isLegacy\n      }\n    }\n  }\n"): typeof import('./graphql').MobileInventoryPlacesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePlaceInspections($placeId: String!, $limit: Int, $offset: Int) {\n    mobilePlaceInspections(placeId: $placeId, limit: $limit, offset: $offset) {\n      placeId\n      placeName\n      deviceCount\n      canCreate\n      canUpdate\n      inspections {\n        id\n        placeId\n        placeName\n        type\n        status\n        residentName\n        recipientName\n        startedAt\n        completedAt\n        totalItems\n        reviewedItems\n        nonconformingItems\n        isLegacy\n      }\n    }\n  }\n"): typeof import('./graphql').MobilePlaceInspectionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileInventoryFormOptions($condoId: String!) {\n    mobileInventoryFormOptions(condoId: $condoId) {\n      canCreate\n      blocks {\n        id\n        name\n        unities {\n          id\n          name\n        }\n      }\n      residents {\n        id\n        name\n        email\n        blockId\n        unityId\n        blockName\n        unityName\n      }\n    }\n  }\n"): typeof import('./graphql').MobileInventoryFormOptionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileInventoryInspection($id: String!) {\n    mobileInventoryInspection(id: $id) {\n      id\n      placeId\n      condoId\n      placeName\n      type\n      status\n      signoffStatus\n      residentId\n      residentName\n      blockId\n      blockName\n      unityId\n      unityName\n      recipientName\n      recipientEmail\n      sendReceipt\n      performedByName\n      version\n      startedAt\n      completedAt\n      canUpdate\n      items {\n        id\n        deviceId\n        position\n        name\n        expectedQuantity\n        observedQuantity\n        affectedQuantity\n        result\n        issueType\n        observation\n        evidence {\n          id\n          contentType\n          sizeBytes\n          createdAt\n        }\n      }\n      signature {\n        id\n        signerName\n        statementVersion\n        signedAt\n      }\n    }\n  }\n"): typeof import('./graphql').MobileInventoryInspectionDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileStartInventoryInspection($data: MobileStartInventoryInspectionInput!) {\n    mobileStartInventoryInspection(data: $data) {\n      id\n    }\n  }\n"): typeof import('./graphql').MobileStartInventoryInspectionDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileUpdateInventoryInspectionItem($data: MobileUpdateInventoryInspectionItemInput!) {\n    mobileUpdateInventoryInspectionItem(data: $data) {\n      id\n      version\n      status\n      items {\n        id\n        result\n        issueType\n        observedQuantity\n        affectedQuantity\n        observation\n        evidence {\n          id\n          contentType\n          sizeBytes\n          createdAt\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').MobileUpdateInventoryInspectionItemDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileRequestInventoryInspectionSignoff($id: String!, $expectedVersion: Int!) {\n    mobileRequestInventoryInspectionSignoff(id: $id, expectedVersion: $expectedVersion) {\n      id\n      version\n      status\n    }\n  }\n"): typeof import('./graphql').MobileRequestInventoryInspectionSignoffDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileMovings(\n    $condoId: String!\n    $status: MobileMovingStatus\n    $movingType: MobileMovingType\n    $rangeStart: DateTime\n    $rangeEnd: DateTime\n    $search: String\n    $limit: Int\n    $offset: Int\n  ) {\n    mobileMovings(\n      condoId: $condoId\n      status: $status\n      movingType: $movingType\n      rangeStart: $rangeStart\n      rangeEnd: $rangeEnd\n      search: $search\n      limit: $limit\n      offset: $offset\n    ) {\n      items {\n        id\n        condoId\n        blockId\n        unityId\n        blockName\n        unityName\n        personName\n        personPhone\n        movingType\n        status\n        scheduledAt\n        endsAt\n        durationMinutes\n        hasNotes\n      }\n      counts {\n        today\n        scheduled\n        completed\n        cancelled\n      }\n      upcomingBlackouts {\n        id\n        reason\n        note\n        startsAt\n        endsAt\n      }\n      canUpdate\n    }\n  }\n"): typeof import('./graphql').MobileMovingsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileMoving($id: String!) {\n    mobileMoving(id: $id) {\n      id\n      condoId\n      blockId\n      unityId\n      blockName\n      unityName\n      personName\n      personEmail\n      personPhone\n      whoAreYou\n      movingType\n      status\n      scheduledAt\n      endsAt\n      durationMinutes\n      notes\n      createdAt\n      canUpdate\n    }\n  }\n"): typeof import('./graphql').MobileMovingDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileUpdateMovingStatus($id: String!, $status: MobileMovingStatus!) {\n    mobileUpdateMovingStatus(id: $id, status: $status) {\n      id\n      status\n    }\n  }\n"): typeof import('./graphql').MobileUpdateMovingStatusDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileOccurrences($condoId: String!, $filter: MobileOccurrenceFilter!) {\n    mobileOccurrences(condoId: $condoId, filter: $filter) {\n      id\n      title\n      status\n      occurredAt\n      createdAt\n    }\n  }\n"): typeof import('./graphql').MobileOccurrencesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileOccurrence($id: String!) {\n    mobileOccurrence(id: $id) {\n      id\n      title\n      description\n      status\n      occurredAt\n      authorName\n      fileUrls\n      responses {\n        id\n        content\n        fromManager\n        authorName\n        fileUrls\n        createdAt\n      }\n      canRespond\n      canClose\n    }\n  }\n"): typeof import('./graphql').MobileOccurrenceDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileOccurrenceAccess($condoId: String!) {\n    mobileOccurrenceAccess(condoId: $condoId) {\n      canCreate\n    }\n  }\n"): typeof import('./graphql').MobileOccurrenceAccessDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileCreateOccurrence($data: MobileCreateOccurrenceInput!) {\n    mobileCreateOccurrence(data: $data) {\n      id\n      title\n    }\n  }\n"): typeof import('./graphql').MobileCreateOccurrenceDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileRespondOccurrence($id: String!, $content: String!, $fileUrls: [String!]) {\n    mobileRespondOccurrence(id: $id, content: $content, fileUrls: $fileUrls) {\n      id\n    }\n  }\n"): typeof import('./graphql').MobileRespondOccurrenceDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileCloseOccurrence($id: String!) {\n    mobileCloseOccurrence(id: $id) {\n      id\n    }\n  }\n"): typeof import('./graphql').MobileCloseOccurrenceDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePackages(\n    $condoId: String!\n    $status: MobilePackageStatus\n    $search: String\n    $limit: Int\n    $offset: Int\n  ) {\n    mobilePackages(\n      condoId: $condoId\n      status: $status\n      search: $search\n      limit: $limit\n      offset: $offset\n    ) {\n      items {\n        id\n        condoId\n        code\n        status\n        blockName\n        unityName\n        recipientName\n        registeredAt\n        waitingMinutes\n        coverPhotoUrl\n        photoCount\n        emailStatus\n      }\n      counts {\n        awaitingPickup\n        pickedUp\n        canceled\n      }\n      canCreate\n      canUpdate\n    }\n  }\n"): typeof import('./graphql').MobilePackagesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePackage($id: String!) {\n    mobilePackage(id: $id) {\n      id\n      condoId\n      blockId\n      unityId\n      blockName\n      unityName\n      recipientName\n      recipientEmail\n      code\n      status\n      registeredAt\n      pickedUpAt\n      pickedUpByName\n      canceledAt\n      cancellationReason\n      derivedFromPackageId\n      hasNotificationAttempt\n      emailStatus\n      waitingMinutes\n      photos {\n        id\n        url\n        position\n        createdAt\n      }\n      events {\n        id\n        type\n        recipientEmail\n        occurredAt\n      }\n      canCreate\n      canUpdate\n    }\n  }\n"): typeof import('./graphql').MobilePackageDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePackageFormOptions($condoId: String!) {\n    mobilePackageFormOptions(condoId: $condoId) {\n      canCreate\n      blocks {\n        id\n        name\n        unities {\n          id\n          name\n        }\n      }\n      residents {\n        id\n        name\n        email\n        blockId\n        unityId\n        blockName\n        unityName\n      }\n    }\n  }\n"): typeof import('./graphql').MobilePackageFormOptionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileRegisterPackage($data: MobileRegisterPackageInput!) {\n    mobileRegisterPackage(data: $data) {\n      id\n      code\n      recipientName\n      recipientEmail\n      emailStatus\n    }\n  }\n"): typeof import('./graphql').MobileRegisterPackageDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobilePickupPackage($id: String!, $pickedUpByName: String) {\n    mobilePickupPackage(id: $id, pickedUpByName: $pickedUpByName) {\n      id\n      status\n    }\n  }\n"): typeof import('./graphql').MobilePickupPackageDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileCancelPackage($id: String!, $reason: String!) {\n    mobileCancelPackage(id: $id, reason: $reason) {\n      id\n      status\n    }\n  }\n"): typeof import('./graphql').MobileCancelPackageDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileDerivePackage($data: MobileDerivePackageInput!) {\n    mobileDerivePackage(data: $data) {\n      id\n      code\n      recipientName\n      recipientEmail\n      emailStatus\n    }\n  }\n"): typeof import('./graphql').MobileDerivePackageDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePatrolsList($input: FetchPatrolsPaginatedInput!) {\n    fetchPatrolsPaginated(input: $input) {\n      total\n      has_more\n      items {\n        id\n        status\n        condo_id\n        responsible_id\n        route_id\n        expected_checkpoints_count\n        total_distance_meters\n        checkpoints_count\n        manual_checkpoints_count\n        incidents_count\n        open_incidents_count\n        critical_incidents_count\n        started_at\n        ended_at\n        net_duration_seconds\n        is_stale\n        observations\n        condo {\n          id\n          name\n        }\n        responsible {\n          id\n          name\n        }\n        route {\n          id\n          name\n          points_count\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').MobilePatrolsListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileMyActivePatrol($condo_id: String) {\n    getMyActivePatrol(condo_id: $condo_id) {\n      id\n      status\n      condo_id\n      responsible_id\n      started_at\n      net_duration_seconds\n      manual_checkpoints_count\n      incidents_count\n      condo {\n        id\n        name\n      }\n    }\n  }\n"): typeof import('./graphql').MobileMyActivePatrolDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePatrolDetail($patrol_id: String!) {\n    getPatrolById(patrol_id: $patrol_id) {\n      id\n      status\n      condo_id\n      responsible_id\n      route_id\n      expected_checkpoints_count\n      total_distance_meters\n      checkpoints_count\n      manual_checkpoints_count\n      incidents_count\n      open_incidents_count\n      critical_incidents_count\n      started_at\n      ended_at\n      paused_at\n      total_paused_seconds\n      net_duration_seconds\n      is_stale\n      observations\n      condo {\n        id\n        name\n      }\n      responsible {\n        id\n        name\n      }\n      route {\n        id\n        name\n        points_count\n        points {\n          id\n          name\n          order_index\n          qr_token\n        }\n      }\n      checkpoints {\n        id\n        kind\n        route_point_id\n        route_point_name\n        latitude\n        longitude\n        accuracy_meters\n        label\n        observations\n        recorded_at\n      }\n      incidents {\n        id\n        title\n        description\n        category\n        severity\n        status\n        latitude\n        longitude\n        location_label\n        audio_url\n        audio_duration_seconds\n        audio_transcript\n        transcription_status\n        linked_occurrence_id\n        recorded_at\n        photos {\n          url\n          thumb_url\n          canonical_ref\n        }\n        reported_by {\n          id\n          name\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').MobilePatrolDetailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePatrolRoutes($condo_id: String!) {\n    listPatrolRoutes(condo_id: $condo_id) {\n      id\n      name\n      description\n      expected_duration_minutes\n      is_active\n      points_count\n      points {\n        id\n        name\n        order_index\n        qr_token\n      }\n    }\n  }\n"): typeof import('./graphql').MobilePatrolRoutesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobilePatrolAiAccess {\n    getPatrolAiAccess {\n      audio_transcription_enabled\n      reason\n    }\n  }\n"): typeof import('./graphql').MobilePatrolAiAccessDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileStartPatrol($input: StartPatrolInput!) {\n    startPatrol(input: $input) {\n      id\n      status\n      condo_id\n      started_at\n    }\n  }\n"): typeof import('./graphql').MobileStartPatrolDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileAddPatrolCheckpoint($input: AddPatrolCheckpointInput!) {\n    addPatrolCheckpoint(input: $input) {\n      id\n      patrol_id\n      kind\n      latitude\n      longitude\n      label\n      recorded_at\n    }\n  }\n"): typeof import('./graphql').MobileAddPatrolCheckpointDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileScanPatrolQr($input: ScanPatrolQrInput!) {\n    scanPatrolQr(input: $input) {\n      id\n      patrol_id\n      kind\n      route_point_id\n      route_point_name\n      label\n      recorded_at\n    }\n  }\n"): typeof import('./graphql').MobileScanPatrolQrDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileCreatePatrolIncident($input: CreatePatrolIncidentInput!) {\n    createPatrolIncident(input: $input) {\n      id\n      title\n      severity\n      category\n      linked_occurrence_id\n      recorded_at\n    }\n  }\n"): typeof import('./graphql').MobileCreatePatrolIncidentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileUpdatePatrolStatus($input: UpdatePatrolStatusInput!) {\n    updatePatrolStatus(input: $input) {\n      id\n      status\n      paused_at\n      total_paused_seconds\n      ended_at\n    }\n  }\n"): typeof import('./graphql').MobileUpdatePatrolStatusDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileEndPatrol($input: EndPatrolInput!) {\n    endPatrol(input: $input) {\n      id\n      status\n      ended_at\n    }\n  }\n"): typeof import('./graphql').MobileEndPatrolDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileSyncPatrolEvents($input: SyncPatrolEventsInput!) {\n    syncPatrolEvents(input: $input) {\n      synced_checkpoints\n      synced_incidents\n      skipped_duplicates\n    }\n  }\n"): typeof import('./graphql').MobileSyncPatrolEventsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileRealizations($condoId: String!, $limit: Int, $offset: Int) {\n    mobileRealizations(condoId: $condoId, limit: $limit, offset: $offset) {\n      id\n      title\n      heldIn\n      coverImageUrl\n    }\n  }\n"): typeof import('./graphql').MobileRealizationsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileRealization($id: String!) {\n    mobileRealization(id: $id) {\n      id\n      title\n      description\n      heldIn\n      photoUrls\n      beforePhotoUrls\n      canCreate\n    }\n  }\n"): typeof import('./graphql').MobileRealizationDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileRealizationAccess($condoId: String!) {\n    mobileRealizationAccess(condoId: $condoId) {\n      canCreate\n    }\n  }\n"): typeof import('./graphql').MobileRealizationAccessDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileCreateRealization($data: MobileCreateRealizationInput!) {\n    mobileCreateRealization(data: $data) {\n      id\n      title\n    }\n  }\n"): typeof import('./graphql').MobileCreateRealizationDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileTaskCounts($condoId: String!) {\n    mobileTaskCounts(condoId: $condoId) {\n      todo\n      doing\n      done\n      overdue\n      canCreate\n      canExecute\n      mineLocked\n    }\n  }\n"): typeof import('./graphql').MobileTaskCountsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileTaskList(\n    $condoId: String!\n    $status: MobileTaskStatus!\n    $due: MobileTaskDue\n    $mine: Boolean\n    $limit: Int\n    $offset: Int\n  ) {\n    mobileTaskList(\n      condoId: $condoId\n      status: $status\n      due: $due\n      mine: $mine\n      limit: $limit\n      offset: $offset\n    ) {\n      id\n      title\n      priority\n      dueDate\n      isOverdue\n      responsibleName\n      status\n      photoCount\n      commentCount\n    }\n  }\n"): typeof import('./graphql').MobileTaskListDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileTask($id: String!) {\n    mobileTask(id: $id) {\n      id\n      title\n      description\n      priority\n      dueDate\n      isOverdue\n      status\n      responsibleId\n      responsibleName\n      beforePhotoUrls\n      afterPhotoUrls\n      comments {\n        id\n        content\n        authorName\n        createdAt\n      }\n      startedByName\n      startedAt\n      completedByName\n      completedAt\n      occurrenceId\n      occurrenceTitle\n      canExecute\n      canEdit\n      canCreate\n    }\n  }\n"): typeof import('./graphql').MobileTaskDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MobileTaskFormOptions($condoId: String!) {\n    mobileTaskFormOptions(condoId: $condoId) {\n      canCreate\n      responsibles {\n        id\n        name\n      }\n      categories {\n        id\n        name\n      }\n    }\n  }\n"): typeof import('./graphql').MobileTaskFormOptionsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileMoveTask($id: String!, $status: MobileTaskStatus!) {\n    mobileMoveTask(id: $id, status: $status) {\n      id\n      status\n    }\n  }\n"): typeof import('./graphql').MobileMoveTaskDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileAddTaskComment($id: String!, $content: String!) {\n    mobileAddTaskComment(id: $id, content: $content) {\n      id\n    }\n  }\n"): typeof import('./graphql').MobileAddTaskCommentDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileAddTaskPhotos($id: String!, $kind: MobileTaskPhotoKind!, $urls: [String!]!) {\n    mobileAddTaskPhotos(id: $id, kind: $kind, urls: $urls) {\n      id\n    }\n  }\n"): typeof import('./graphql').MobileAddTaskPhotosDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileRemoveTaskPhoto($id: String!, $url: String!) {\n    mobileRemoveTaskPhoto(id: $id, url: $url) {\n      id\n    }\n  }\n"): typeof import('./graphql').MobileRemoveTaskPhotoDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MobileCreateTask($data: MobileCreateTaskInput!) {\n    mobileCreateTask(data: $data) {\n      id\n      title\n    }\n  }\n"): typeof import('./graphql').MobileCreateTaskDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
