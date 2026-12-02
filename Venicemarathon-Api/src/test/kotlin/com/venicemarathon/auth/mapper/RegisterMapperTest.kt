package com.venicemarathon.auth.mapper

import com.venicemarathon.auth.fake.NOW
import com.venicemarathon.com.venicemarathon.auth.domain.User
import com.venicemarathon.com.venicemarathon.auth.dto.request.RegisterRequest
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import com.venicemarathon.com.venicemarathon.auth.mapper.toRegisterResponse
import java.util.*
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

class RegisterMapperTest {

    @Test
    fun `normalise l'email et le nom`() {
        val command = RegisterRequest("  Anna@Example.COM ", "motdepasse1", " Anna ").toCommand()
        assertEquals("anna@example.com", command.email)
        assertEquals("Anna", command.displayName)
        assertEquals("motdepasse1", command.password)
    }

    @Test
    fun `la reponse n'expose pas le hash`() {
        val user = User(UUID.randomUUID(), "anna@example.com", "SECRET", "Anna", null, NOW, NOW)
        val response = user.toRegisterResponse()
        assertEquals(user.id.toString(), response.user.id)
        assertFalse(response.toString().contains("SECRET"))
    }
}
