package com.venicemarathon.auth.service

import com.venicemarathon.auth.fake.FakeSessionRepository
import com.venicemarathon.auth.fake.NOW
import com.venicemarathon.auth.fake.fixedClock
import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession
import com.venicemarathon.com.venicemarathon.auth.service.LogoutService
import com.venicemarathon.com.venicemarathon.auth.service.SessionValidationService
import kotlinx.coroutines.runBlocking
import java.util.*
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class LogoutServiceTest {

    private val sessions = FakeSessionRepository()
    private val validation = SessionValidationService(sessions, fixedClock)
    private val logout = LogoutService(sessions, fixedClock)

    private suspend fun givenSession(expiresInDays: Long = 30) = sessions.create(
        AuthSession(
            UUID.randomUUID(),
            UUID.randomUUID(),
            null,
            null,
            NOW.minusSeconds(86_400 * 40),
            NOW.plusSeconds(86_400 * expiresInDays)
        ),
    )

    private fun AuthSession.principal() = AuthPrincipal(userId, id)

    @Test
    fun `revoque la session courante uniquement`() = runBlocking<Unit> {
        val current = givenSession()
        val other = givenSession()
        logout.logout(current.principal())
        assertFalse(validation.isValid(current.principal()))
        assertTrue(validation.isValid(other.principal()))
        assertEquals(NOW, sessions.findById(current.id)?.revokedAt)
    }

    @Test
    fun `refuse une session expiree`() = runBlocking<Unit> {
        assertFalse(validation.isValid(givenSession(expiresInDays = -1).principal()))
    }

    @Test
    fun `refuse une session inconnue ou d'un autre utilisateur`() = runBlocking<Unit> {
        val session = givenSession()
        assertFalse(validation.isValid(AuthPrincipal(UUID.randomUUID(), session.id)))
        assertFalse(validation.isValid(AuthPrincipal(session.userId, UUID.randomUUID())))
    }
}
