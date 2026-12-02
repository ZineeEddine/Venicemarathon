package com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.mapper.principalFromClaims
import java.util.UUID
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class PrincipalMapperTest {

    @Test
    fun `lit les claims`() {
        val user = UUID.randomUUID()
        val sid = UUID.randomUUID()
        val principal = principalFromClaims(user.toString(), sid.toString())
        assertEquals(user, principal?.userId)
        assertEquals(sid, principal?.sessionId)
    }

    @Test
    fun `refuse des claims absents ou invalides`() {
        assertNull(principalFromClaims(null, UUID.randomUUID().toString()))
        assertNull(principalFromClaims(UUID.randomUUID().toString(), "abc"))
    }
}
