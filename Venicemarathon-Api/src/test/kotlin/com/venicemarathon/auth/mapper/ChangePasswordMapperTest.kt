package com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.dto.request.ChangePasswordRequest
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import java.util.*
import kotlin.test.Test
import kotlin.test.assertEquals

class ChangePasswordMapperTest {

    @Test
    fun `construit la commande avec le principal`() {
        val principal = AuthPrincipal(UUID.randomUUID(), UUID.randomUUID())
        val command = ChangePasswordRequest("ancien123", "nouveau123").toCommand(principal)
        assertEquals(principal, command.principal)
        assertEquals("ancien123", command.currentPassword)
        assertEquals("nouveau123", command.newPassword)
    }
}
