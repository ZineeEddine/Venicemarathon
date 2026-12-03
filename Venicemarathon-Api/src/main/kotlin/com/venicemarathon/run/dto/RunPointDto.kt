package com.venicemarathon.run.dto

import kotlinx.serialization.Serializable

@Serializable
data class RunPointDto(
    val seq: Int,
    val recordedAt: String,
    val latitude: Double,
    val longitude: Double,
    val altitudeM: Float? = null,
    val accuracyM: Float? = null,
    val speedMps: Float? = null,
)
