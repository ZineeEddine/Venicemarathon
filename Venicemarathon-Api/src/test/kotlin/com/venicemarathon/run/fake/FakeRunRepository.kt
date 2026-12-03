package com.venicemarathon.run.fake

import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.repository.RunRepository
import java.util.UUID

class FakeRunRepository : RunRepository {
    val store = mutableListOf<Run>()

    override suspend fun create(run: Run): Run = run.also { store += it }

    override suspend fun findForUser(id: UUID, userId: UUID): Run? =
        store.firstOrNull { it.id == id && it.userId == userId }

    override suspend fun listForUser(userId: UUID, limit: Int, offset: Long): List<Run> =
        store.filter { it.userId == userId }
            .sortedByDescending { it.startedAt }
            .drop(offset.toInt())
            .take(limit)

    override suspend fun delete(id: UUID, userId: UUID): Boolean =
        store.removeIf { it.id == id && it.userId == userId }
}
