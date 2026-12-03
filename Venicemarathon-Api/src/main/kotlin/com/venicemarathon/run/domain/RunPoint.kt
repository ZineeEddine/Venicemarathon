package com.venicemarathon.run.domain

import java.time.Instant

data class RunPoint(
    val seq: Int,
    val recordedAt: Instant,
    val latitude: Double,
    val longitude: Double,
    val altitudeM: Float? = null,
    val accuracyM: Float? = null,
    val speedMps: Float? = null,
)
