package com.venicemarathon.run.repository

import com.venicemarathon.run.domain.Run
import java.util.UUID

interface RunRepository {
    suspend fun create(run: Run): Run

    suspend fun findForUser(id: UUID, userId: UUID): Run?

    suspend fun listForUser(userId: UUID, limit: Int, offset: Long): List<Run>

    suspend fun delete(id: UUID, userId: UUID): Boolean
}