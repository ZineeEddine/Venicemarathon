package com.venicemarathon.run.mapper

import com.venicemarathon.run.domain.CreateRunCommand
import com.venicemarathon.run.dto.request.CreateRunRequest
import java.util.UUID

fun CreateRunRequest.toCommand(userId: UUID) = CreateRunCommand(
    userId = userId,
    title = title?.trim()?.ifEmpty { null },
    startedAt = startedAt.toInstant("startedAt"),
    endedAt = endedAt.toInstant("endedAt"),
    distanceM = distanceM,
    durationS = durationS,
    caloriesKcal = caloriesKcal,
)
