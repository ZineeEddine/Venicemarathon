package com.venicemarathon.run.repository

import com.venicemarathon.run.domain.RunPoint
import java.util.UUID

interface RunPointRepository {
    /** Tout ou rien. @throws com.venicemarathon.run.domain.DuplicatePointException si un seq existe déjà. */
    suspend fun addAll(runId: UUID, points: List<RunPoint>)

    /** Triés par seq. */
    suspend fun findByRun(runId: UUID): List<RunPoint>
}
