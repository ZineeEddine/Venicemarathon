package com.venicemarathon.run.service

import com.venicemarathon.run.domain.ListRunsQuery
import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.domain.RunNotFoundException
import com.venicemarathon.run.domain.RunPoint
import com.venicemarathon.run.repository.RunPointRepository
import com.venicemarathon.run.repository.RunRepository
import com.venicemarathon.run.validator.ListRunsValidator
import java.util.UUID

class GetRunsService(
    private val runs: RunRepository,
    private val runPoints: RunPointRepository? = null,
) {
    /** Les plus récentes d'abord. */
    suspend fun list(query: ListRunsQuery): List<Run> {
        ListRunsValidator.validate(query)
        return runs.listForUser(query.userId, query.limit, query.offset)
    }

    suspend fun get(runId: UUID, userId: UUID): Run =
        runs.findForUser(runId, userId) ?: throw RunNotFoundException()

    suspend fun getPoints(runId: UUID): List<RunPoint> =
        runPoints?.findByRun(runId) ?: emptyList()
}
