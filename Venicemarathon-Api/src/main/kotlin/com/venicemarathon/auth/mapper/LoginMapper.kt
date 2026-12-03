package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.LoginCommand
import com.venicemarathon.com.venicemarathon.auth.domain.LoginResult
import com.venicemarathon.com.venicemarathon.auth.dto.request.LoginRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.LoginResponse

private val IPV4 = Regex("^((25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(25[0-5]|2[0-4]\\d|1?\\d?\\d)$")
private val IPV6 = Regex("^(?=.*:.*:)[0-9a-fA-F:]{2,39}$")

/** La colonne ip_address est de type INET : on ignore tout ce qui n'est pas une adresse IP. */
fun String.asIpAddressOrNull(): String? = takeIf { IPV4.matches(it) || isIpv6(it) }

private fun isIpv6(value: String): Boolean {
    if (!IPV6.matches(value) || ":::" in value) return false
    val groups = value.split(":")
    if (groups.any { it.length > 4 }) return false
    return if ("::" in value) {
        value.indexOf("::") == value.lastIndexOf("::") && groups.count { it.isNotEmpty() } <= 7 &&
            (!value.startsWith(":") || value.startsWith("::")) && (!value.endsWith(":") || value.endsWith("::"))
    } else {
        groups.size == 8 && groups.all { it.isNotEmpty() }
    }
}

fun LoginRequest.toCommand(userAgent: String?, remoteAddress: String?) = LoginCommand(
    email = email.normalizeEmail(),
    password = password,
    userAgent = userAgent?.take(500),
    ipAddress = remoteAddress?.asIpAddressOrNull(),
)

fun LoginResult.toResponse() = LoginResponse(token, session.expiresAt.toString(), user.toDto())
