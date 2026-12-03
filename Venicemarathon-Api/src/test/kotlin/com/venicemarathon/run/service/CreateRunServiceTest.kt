package com.venicemarathon.run.service

import com.venicemarathon.com.venicemarathon.common.ValidationException
import com.venicemarathon.run.domain.CreateRunCommand
import com.venicemarathon.run.domain.RunStatus
import com.venicemarathon.run.fake.FakeRunRepository
import kotlinx.coroutines.runBlocking
import java.time.Clock
import java.time.Instant
import java.time.ZoneOffset
import java.util.UUID
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

class CreateRunServiceTest {
    private val now = Instant.parse("2026-12-03T12:00:00Z")
    private val repo = FakeRunRepository()
    private val service = CreateRunService(repo, Clock.fixed(now, ZoneOffset.UTC))
    private val userId = UUID.randomUUID()

    private fun command(
        startedAt: Instant = Instant.parse("2026-12-03T10:00:00Z"),
        endedAt: Instant = Instant.parse("2026-12-03T10:30:00Z"),
        distanceM: Double = 5000.0,
        durationS: Int = 1800,
        caloriesKcal: Int? = 350,
        title: String? = "Sortie",
    ) = CreateRunCommand(userId, title, startedAt, endedAt, distanceM, durationS, caloriesKcal)

    private fun errorFields(block: suspend () -> Unit): Set<String> =
        assertFailsWith<ValidationException> { runBlocking { block() } }.details.map { it.field }.toSet()

    @Test
    fun `cree une course completed avec vitesse moyenne`() = runBlocking {
        val run = service.create(command())
        assertEquals(RunStatus.COMPLETED, run.status)
        assertEquals(2.778, run.avgSpeedMps)
        assertEquals(5000.0, run.distanceM)
        assertEquals(1800, run.durationS)
        assertEquals(350, run.caloriesKcal)
        assertEquals(1, repo.store.size)
    }

    @Test
    fun `accepte calories et titre absents`() = runBlocking {
        val run = service.create(command(caloriesKcal = null, title = null))
        assertEquals(null, run.caloriesKcal)
        assertEquals(null, run.title)
    }

    @Test
    fun `duree zero donne pas de vitesse moyenne`() = runBlocking {
        val run = service.create(command(distanceM = 0.0, durationS = 0))
        assertEquals(null, run.avgSpeedMps)
    }

    @Test
    fun `refuse un depart dans le futur`() {
        val fields = errorFields {
            service.create(command(
                startedAt = Instant.parse("2026-12-04T10:00:00Z"),
                endedAt = Instant.parse("2026-12-04T10:30:00Z"),
            ))
        }
        assertTrue("startedAt" in fields)
        assertTrue(repo.store.isEmpty())
    }

    @Test
    fun `refuse une fin avant le depart`() {
        val fields = errorFields {
            service.create(command(
                startedAt = Instant.parse("2026-12-03T10:30:00Z"),
                endedAt = Instant.parse("2026-12-03T10:00:00Z"),
            ))
        }
        assertTrue("endedAt" in fields)
    }

    @Test
    fun `refuse une duree superieure au temps ecoule`() {
        assertTrue("durationS" in errorFields { service.create(command(durationS = 999_999)) })
    }

    @Test
    fun `refuse distance negative et duree negative`() {
        val fields = errorFields { service.create(command(distanceM = -1.0, durationS = -5)) }
        assertTrue("distanceM" in fields)
        assertTrue("durationS" in fields)
    }

    @Test
    fun `refuse une vitesse irrealiste`() {
        assertTrue("distanceM" in errorFields {
            service.create(command(
                distanceM = 5_000_000.0,
                durationS = 10,
                endedAt = Instant.parse("2026-12-03T10:00:10Z"),
            ))
        })
    }

    @Test
    fun `refuse calories hors limites`() {
        assertTrue("caloriesKcal" in errorFields { service.create(command(caloriesKcal = -1)) })
        assertTrue("caloriesKcal" in errorFields { service.create(command(caloriesKcal = 100_001)) })
    }

    @Test
    fun `refuse un titre de plus de 100 caracteres`() {
        assertTrue("title" in errorFields { service.create(command(title = "a".repeat(101))) })
    }
}
