package com.venicemarathon.run.domain

import java.time.Instant
import java.util.UUID

/** Valeurs identiques à la contrainte runs_status_chk. */
enum class RunStatus(val dbValue: String) {
    IN_PROGRESS("in_progress"),
    COMPLETED("completed"),
    CANCELLED("cancelled");

    companion object {
        fun fromDb(value: String) = entries.first { it.dbValue == value }
    }
}

data class Run(
    val id: UUID,
    val userId: UUID,
    val title: String?,
    val status: RunStatus,
    val startedAt: Instant,
    val endedAt: Instant? = null,
    val distanceM: Double = 0.0,
    val durationS: Int = 0,
    val avgSpeedMps: Double? = null,
    val caloriesKcal: Int? = null,
    val createdAt: Instant,
    val updatedAt: Instant,
)
