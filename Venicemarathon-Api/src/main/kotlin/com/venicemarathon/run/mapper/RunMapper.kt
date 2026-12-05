package com.venicemarathon.run.mapper

import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.domain.RunPoint
import com.venicemarathon.run.dto.RunDto
import com.venicemarathon.run.dto.response.RunDetailsResponse
import com.venicemarathon.run.dto.response.RunResponse

fun Run.toDto() = RunDto(
    id = id.toString(),
    title = title,
    status = status.dbValue,
    startedAt = startedAt.toString(),
    endedAt = endedAt?.toString(),
    distanceM = distanceM,
    durationS = durationS,
    avgSpeedMps = avgSpeedMps,
    caloriesKcal = caloriesKcal,
    createdAt = createdAt.toString(),
    updatedAt = updatedAt.toString(),
)

fun Run.toResponse() = RunResponse(toDto())

fun Run.toDetailsResponse(points: List<RunPoint>) = RunDetailsResponse(
    run = toDto(),
    points = points.map { it.toDto() },
)
