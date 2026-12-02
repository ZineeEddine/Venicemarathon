package com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.dto.request.ResetPasswordRequest
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import kotlin.test.Test
import kotlin.test.assertEquals

class ResetPasswordMapperTest {

    @Test
    fun `retire les espaces autour du token`() =
        assertEquals("abc", ResetPasswordRequest(" abc\n", "nouveau123").toCommand().token)
}
