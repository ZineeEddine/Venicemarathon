package com.venicemarathon.run.service

import com.venicemarathon.com.venicemarathon.common.ValidationException
import com.venicemarathon.run.domain.ListRunsQuery
import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.domain.RunNotFoundException
import com.venicemarathon.run.domain.RunStatus
import com.venicemarathon.run.fake.FakeRunRepository
import kotlinx.coroutines.runBlocking
import java.time.Instant
import java.util.UUID
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class GetRunsServiceTest {
    private val repo = FakeRunRepository()
    private val service = GetRunsService(repo)
    private val userId = UUID.randomUUID()
    private val otherUser = UUID.randomUUID()

    private fun run(owner: UUID, startedAt: String) = Run(
        id = UUID.randomUUID(),
        userId = owner,
        title = null,
        status = RunStatus.COMPLETED,
        startedAt = Instant.parse(startedAt),
        createdAt = Instant.parse(startedAt),
        updatedAt = Instant.parse(startedAt),
    )

    @Test
    fun `liste uniquement mes courses, les plus recentes d'abord`() = runBlocking {
        val old = run(userId, "2026-12-01T10:00:00Z").also { repo.store += it }
        val recent = run(userId, "2026-12-02T10:00:00Z").also { repo.store += it }
        repo.store += run(otherUser, "2026-12-03T10:00:00Z")
        val result = service.list(ListRunsQuery(userId))
        assertEquals(listOf(recent.id, old.id), result.map { it.id })
    }

    @Test
    fun `pagination avec limit et offset`() = runBlocking {
        repeat(3) { repo.store += run(userId, "2026-12-0${it + 1}T10:00:00Z") }
        assertEquals(1, service.list(ListRunsQuery(userId, limit = 1, offset = 1)).size)
    }

    @Test
    fun `refuse limit hors 1 a 100 et offset negatif`() {
        assertFailsWith<ValidationException> { runBlocking { service.list(ListRunsQuery(userId, limit = 0)) } }
        assertFailsWith<ValidationException> { runBlocking { service.list(ListRunsQuery(userId, limit = 101)) } }
        assertFailsWith<ValidationException> { runBlocking { service.list(ListRunsQuery(userId, offset = -1)) } }
    }

    @Test
    fun `retourne le detail de ma course`() = runBlocking {
        val mine = run(userId, "2026-12-01T10:00:00Z").also { repo.store += it }
        assertEquals(mine.id, service.get(mine.id, userId).id)
    }

    @Test
    fun `404 pour la course d'un autre ou inconnue`() {
        val theirs = run(otherUser, "2026-12-01T10:00:00Z").also { repo.store += it }
        assertFailsWith<RunNotFoundException> { runBlocking { service.get(theirs.id, userId) } }
        assertFailsWith<RunNotFoundException> { runBlocking { service.get(UUID.randomUUID(), userId) } }
    }
}
