package com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.dto.request.ForgotPasswordRequest
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import kotlin.test.Test
import kotlin.test.assertEquals

class ForgotPasswordMapperTest {

    @Test
    fun `normalise l'email`() =
        assertEquals("anna@example.com", ForgotPasswordRequest(" Anna@Example.com ").toCommand().email)
}
