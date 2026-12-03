package com.venicemarathon.run.dto

import kotlinx.serialization.Serializable

@Serializable
data class RunDto(
    val id: String,
    val title: String? = null,
    val status: String,
    val startedAt: String,
    val endedAt: String? = null,
    val distanceM: Double,
    val durationS: Int,
    val avgSpeedMps: Double? = null,
    val caloriesKcal: Int? = null,
    val createdAt: String,
    val updatedAt: String,
)
