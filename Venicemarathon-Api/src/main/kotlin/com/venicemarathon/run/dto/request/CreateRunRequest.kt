package com.venicemarathon.run.dto.request

import kotlinx.serialization.Serializable

@Serializable
data class CreateRunRequest(
    val title: String? = null,
    val startedAt: String,
    val endedAt: String,
    val distanceM: Double,
    val durationS: Int,
    val caloriesKcal: Int? = null,
)