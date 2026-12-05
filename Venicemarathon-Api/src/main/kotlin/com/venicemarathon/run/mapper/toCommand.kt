package com.venicemarathon.run.mapper

import com.venicemarathon.run.domain.CreateRunCommand
import com.venicemarathon.run.domain.RunPoint
import com.venicemarathon.run.dto.request.CreateRunRequest
import java.util.UUID

fun CreateRunRequest.toCommand(userId: UUID): CreateRunCommand {
    val startInstant = startedAt.toInstant("startedAt")
    return CreateRunCommand(
        userId = userId,
        title = title?.trim()?.ifEmpty { null },
        startedAt = startInstant,
        endedAt = endedAt.toInstant("endedAt"),
        distanceM = distanceM,
        durationS = durationS,
        caloriesKcal = caloriesKcal,
        points = points.mapIndexed { index, p ->
            RunPoint(
                seq = p.seq ?: index,
                recordedAt = p.recordedAt.toInstantOrNull() ?: startInstant,
                latitude = p.latitude,
                longitude = p.longitude,
                altitudeM = p.altitudeM,
                accuracyM = p.accuracyM,
                speedMps = p.speedMps,
            )
        },
    )
}
