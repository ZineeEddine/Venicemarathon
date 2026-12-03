package com.venicemarathon.auth.service

import com.venicemarathon.auth.fake.*
import com.venicemarathon.com.venicemarathon.auth.domain.*
import com.venicemarathon.com.venicemarathon.auth.service.ChangePasswordService
import com.venicemarathon.com.venicemarathon.auth.service.LoginService
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import kotlinx.coroutines.runBlocking
import kotlin.test.*

class ChangePasswordServiceTest {

    private val users = FakeUserRepository()
    private val sessions = FakeSessionRepository()
    private val hasher = FakePasswordHasher()
    private val register = RegisterService(users, hasher, fixedClock)
    private val login = LoginService(users, sessions, hasher, FakeTokenService(), fixedClock)
    private val service = ChangePasswordService(users, sessions, hasher, fixedClock)

    private suspend fun givenTwoSessions(): Pair<AuthSession, AuthSession> {
        register.register(RegisterCommand("anna@example.com", "ancien123", "Anna"))
        val command = LoginCommand("anna@example.com", "ancien123", null, null)
        return login.login(command).session to login.login(command).session
    }

    @Test
    fun `change le hash et revoque les autres sessions`() = runBlocking<Unit> {
        val (current, other) = givenTwoSessions()
        service.changePassword(
            ChangePasswordCommand(
                AuthPrincipal(current.userId, current.id),
                "ancien123",
                "nouveau123"
            )
        )
        assertEquals("hashed:nouveau123", users.users.single().passwordHash)
        assertNull(sessions.findById(current.id)?.revokedAt)
        assertNotNull(sessions.findById(other.id)?.revokedAt)
    }

    @Test
    fun `refuse un mauvais mot de passe actuel`() = runBlocking<Unit> {
        val (current, _) = givenTwoSessions()
        assertFailsWith<WrongCurrentPasswordException> {
            service.changePassword(ChangePasswordCommand(AuthPrincipal(current.userId, current.id), "faux12345", "nouveau123"))
        }
        assertEquals("hashed:ancien123", users.users.single().passwordHash)
    }
}
