package com.venicemarathon.auth.service

import com.venicemarathon.auth.fake.FakePasswordHasher
import com.venicemarathon.auth.fake.FakeUserRepository
import com.venicemarathon.auth.fake.NOW
import com.venicemarathon.auth.fake.fixedClock
import com.venicemarathon.com.venicemarathon.auth.domain.EmailAlreadyUsedException
import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import com.venicemarathon.com.venicemarathon.common.ValidationException
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

class RegisterServiceTest {

    private val users = FakeUserRepository()
    private val service = RegisterService(users, FakePasswordHasher(), fixedClock)
    private val command = RegisterCommand("anna@example.com", "motdepasse1", "Anna")

    @Test
    fun `cree l'utilisateur avec un mot de passe hache`() = runBlocking<Unit> {
        val user = service.register(command)
        assertEquals("hashed:motdepasse1", user.passwordHash)
        assertEquals(NOW, user.createdAt)
        assertEquals(listOf(user), users.users)
    }

    @Test
    fun `refuse un email deja utilise`() = runBlocking<Unit> {
        service.register(command)
        assertFailsWith<EmailAlreadyUsedException> { service.register(command) }
        assertEquals(1, users.users.size)
    }

    @Test
    fun `n'enregistre rien si la requete est invalide`() = runBlocking<Unit> {
        assertFailsWith<ValidationException> { service.register(command.copy(password = "x")) }
        assertTrue(users.users.isEmpty())
    }
}
