package com.venicemarathon.run.dto.request

import kotlinx.serialization.Serializable

@Serializable
data class CreateRunPointRequest(
    val seq: Int? = null,
    val recordedAt: String? = null,
    val latitude: Double,
    val longitude: Double,
    val altitudeM: Float? = null,
    val accuracyM: Float? = null,
    val speedMps: Float? = null,
)

@Serializable
data class CreateRunRequest(
    val title: String? = null,
    val startedAt: String,
    val endedAt: String,
    val distanceM: Double,
    val durationS: Int,
    val caloriesKcal: Int? = null,
    val points: List<CreateRunPointRequest> = emptyList(),
)
