package com.venicemarathon.run.mapper

import com.venicemarathon.run.domain.AddPointsCommand
import com.venicemarathon.run.domain.RunPoint
import com.venicemarathon.run.dto.RunPointDto
import com.venicemarathon.run.dto.request.AddPointsRequest
import java.util.UUID

fun RunPointDto.toDomain(field: String = "recordedAt") =
    RunPoint(seq, recordedAt.toInstant(field), latitude, longitude, altitudeM, accuracyM, speedMps)

fun RunPoint.toDto() =
    RunPointDto(seq, recordedAt.toString(), latitude, longitude, altitudeM, accuracyM, speedMps)

fun AddPointsRequest.toCommand(userId: UUID, runId: UUID) = AddPointsCommand(
    userId = userId,
    runId = runId,
    points = points.mapIndexed { index, point -> point.toDomain("points[$index].recordedAt") },
)
