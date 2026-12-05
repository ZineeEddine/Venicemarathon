package com.venicemarathon.run.domain

import java.time.Instant
import java.util.UUID

data class CreateRunCommand(
    val userId: UUID,
    val title: String?,
    val startedAt: Instant,
    val endedAt: Instant,
    val distanceM: Double,
    val durationS: Int,
    val caloriesKcal: Int?,
    val points: List<RunPoint> = emptyList(),
)
