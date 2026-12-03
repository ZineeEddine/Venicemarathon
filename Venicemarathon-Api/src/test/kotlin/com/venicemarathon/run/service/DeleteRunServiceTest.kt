package com.venicemarathon.run.service

import com.venicemarathon.run.domain.DeleteRunCommand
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

class DeleteRunServiceTest {
    private val repo = FakeRunRepository()
    private val service = DeleteRunService(repo)
    private val userId = UUID.randomUUID()
    private val t = Instant.parse("2026-12-01T10:00:00Z")

    private fun run(owner: UUID) = Run(
        UUID.randomUUID(), owner, null, RunStatus.COMPLETED,
        t, createdAt = t, updatedAt = t,
    )

    @Test
    fun `supprime ma course`() = runBlocking {
        val mine = run(userId).also { repo.store += it }
        service.delete(DeleteRunCommand(userId, mine.id))
        assertEquals(0, repo.store.size)
    }

    @Test
    fun `404 sur la course d'un autre sans la supprimer`() {
        val theirs = run(UUID.randomUUID()).also { repo.store += it }
        assertFailsWith<RunNotFoundException> {
            runBlocking { service.delete(DeleteRunCommand(userId, theirs.id)) }
        }
        assertEquals(1, repo.store.size)
    }

    @Test
    fun `404 sur un id inconnu`() {
        assertFailsWith<RunNotFoundException> {
            runBlocking { service.delete(DeleteRunCommand(userId, UUID.randomUUID())) }
        }
    }
}
