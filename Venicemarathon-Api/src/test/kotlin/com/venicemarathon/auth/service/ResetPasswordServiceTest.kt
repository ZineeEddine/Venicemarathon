package com.venicemarathon.auth.service

import com.venicemarathon.auth.fake.*
import com.venicemarathon.com.venicemarathon.auth.domain.*
import com.venicemarathon.com.venicemarathon.auth.service.ForgotPasswordService
import com.venicemarathon.com.venicemarathon.auth.service.LoginService
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import com.venicemarathon.com.venicemarathon.auth.service.ResetPasswordService
import kotlinx.coroutines.runBlocking
import java.time.Clock
import java.time.Duration
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNotNull

class ResetPasswordServiceTest {

    private val users = FakeUserRepository()
    private val sessions = FakeSessionRepository()
    private val tokens = FakePasswordResetTokenRepository()
    private val mails = FakeResetMailSender()
    private val hasher = FakePasswordHasher()
    private val register = RegisterService(users, hasher, fixedClock)
    private val login = LoginService(users, sessions, hasher, FakeTokenService(), fixedClock)
    private val forgot = ForgotPasswordService(users, tokens, mails, fixedClock)

    private fun reset(clock: Clock = fixedClock) = ResetPasswordService(users, sessions, tokens, hasher, clock)

    private suspend fun givenResetToken(): String {
        register.register(RegisterCommand("anna@example.com", "ancien123", "Anna"))
        login.login(LoginCommand("anna@example.com", "ancien123", null, null))
        forgot.forgotPassword(ForgotPasswordCommand("anna@example.com"))
        return mails.sent.single().second
    }

    @Test
    fun `change le mot de passe et ferme toutes les sessions`() = runBlocking<Unit> {
        val token = givenResetToken()
        reset().resetPassword(ResetPasswordCommand(token, "nouveau123"))
        assertEquals("hashed:nouveau123", users.users.single().passwordHash)
        assertNotNull(sessions.sessions.single().revokedAt)
    }

    @Test
    fun `un token ne sert qu'une fois`() = runBlocking<Unit> {
        val command = ResetPasswordCommand(givenResetToken(), "nouveau123")
        reset().resetPassword(command)
        assertFailsWith<InvalidResetTokenException> { reset().resetPassword(command) }
    }

    @Test
    fun `refuse un token expire`() = runBlocking<Unit> {
        val token = givenResetToken()
        val later = Clock.offset(fixedClock, Duration.ofHours(2))
        assertFailsWith<InvalidResetTokenException> { reset(later).resetPassword(ResetPasswordCommand(token, "nouveau123")) }
        assertEquals("hashed:ancien123", users.users.single().passwordHash)
    }
}
