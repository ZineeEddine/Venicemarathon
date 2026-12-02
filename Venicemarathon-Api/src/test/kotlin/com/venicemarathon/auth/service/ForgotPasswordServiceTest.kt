package com.venicemarathon.auth.service

import com.venicemarathon.auth.fake.*
import com.venicemarathon.com.venicemarathon.auth.domain.ForgotPasswordCommand
import com.venicemarathon.com.venicemarathon.auth.domain.RESET_TOKEN_TTL
import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.auth.security.ResetTokenCodec
import com.venicemarathon.com.venicemarathon.auth.service.ForgotPasswordService
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class ForgotPasswordServiceTest {

    private val users = FakeUserRepository()
    private val tokens = FakePasswordResetTokenRepository()
    private val mails = FakeResetMailSender()
    private val register = RegisterService(users, FakePasswordHasher(), fixedClock)
    private val service = ForgotPasswordService(users, tokens, mails, fixedClock)
    private val command = ForgotPasswordCommand("anna@example.com")

    private suspend fun givenAccount() =
        register.register(RegisterCommand("anna@example.com", "motdepasse1", "Anna"))

    @Test
    fun `stocke le hash et envoie le token brut`() = runBlocking<Unit> {
        givenAccount()
        service.forgotPassword(command)
        val raw = mails.sent.single().second
        val stored = tokens.tokens.single()
        assertEquals(ResetTokenCodec.hash(raw), stored.tokenHash)
        assertEquals(NOW.plus(RESET_TOKEN_TTL), stored.expiresAt)
    }

    @Test
    fun `une nouvelle demande invalide l'ancien token`() = runBlocking<Unit> {
        givenAccount()
        service.forgotPassword(command)
        service.forgotPassword(command)
        assertNotNull(tokens.tokens.first().usedAt)
        assertEquals(1, tokens.tokens.count { it.usedAt == null })
    }

    @Test
    fun `reste silencieux pour un email inconnu`() = runBlocking<Unit> {
        service.forgotPassword(command)
        assertTrue(tokens.tokens.isEmpty() && mails.sent.isEmpty())
    }
}
