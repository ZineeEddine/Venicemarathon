package com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.dto.request.LoginRequest
import com.venicemarathon.com.venicemarathon.auth.mapper.asIpAddressOrNull
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class LoginMapperTest {

    @Test
    fun `construit la commande`() {
        val command = LoginRequest(" ANNA@example.com", "x").toCommand("Android", "192.168.1.10")
        assertEquals("anna@example.com", command.email)
        assertEquals("Android", command.userAgent)
        assertEquals("192.168.1.10", command.ipAddress)
    }

    @Test
    fun `garde les adresses IPv6`() {
        listOf("::1", "2001:db8::8a2e:370:7334", "0:0:0:0:0:0:0:1").forEach { assertEquals(it, it.asIpAddressOrNull()) }
    }

    @Test
    fun `ignore ce qui n'est pas une adresse IP`() {
        listOf("localhost", "999.1.1.1", "1:2", ":::", "1::2::3", "abc").forEach { assertNull(it.asIpAddressOrNull()) }
    }
}
