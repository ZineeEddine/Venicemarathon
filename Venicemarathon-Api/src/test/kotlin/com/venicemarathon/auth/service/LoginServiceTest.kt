package com.venicemarathon.auth.service

import com.venicemarathon.auth.fake.*
import com.venicemarathon.com.venicemarathon.auth.domain.InvalidCredentialsException
import com.venicemarathon.com.venicemarathon.auth.domain.LoginCommand
import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.auth.domain.SESSION_TTL
import com.venicemarathon.com.venicemarathon.auth.service.LoginService
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

class LoginServiceTest {

    private val users = FakeUserRepository()
    private val sessions = FakeSessionRepository()
    private val hasher = FakePasswordHasher()
    private val register = RegisterService(users, hasher, fixedClock)
    private val login = LoginService(users, sessions, hasher, FakeTokenService(), fixedClock)

    private fun command(email: String = "anna@example.com", password: String = "motdepasse1") =
        LoginCommand(email, password, "Android", "127.0.0.1")

    private suspend fun givenAccount() =
        register.register(RegisterCommand("anna@example.com", "motdepasse1", "Anna"))

    @Test
    fun `ouvre une session de 30 jours`() = runBlocking<Unit> {
        val user = givenAccount()
        val result = login.login(command())
        assertEquals(user.id, result.session.userId)
        assertEquals(NOW.plus(SESSION_TTL), result.session.expiresAt)
        assertEquals("token:${result.session.id}", result.token)
        assertEquals(NOW, users.users.single().lastLoginAt)
    }

    @Test
    fun `refuse un mauvais mot de passe`() = runBlocking<Unit> {
        givenAccount()
        assertFailsWith<InvalidCredentialsException> { login.login(command(password = "mauvais123")) }
        assertTrue(sessions.sessions.isEmpty())
    }

    @Test
    fun `refuse un email inconnu avec la meme erreur`() = runBlocking<Unit> {
        assertFailsWith<InvalidCredentialsException> { login.login(command(email = "inconnu@example.com")) }
    }
}
