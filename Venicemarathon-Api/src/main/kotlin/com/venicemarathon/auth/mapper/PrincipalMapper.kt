package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import java.util.UUID

fun String.toUuidOrNull(): UUID? = runCatching { UUID.fromString(this) }.getOrNull()

/** Claims "sub" et "sid" du JWT vers le principal. null = token inutilisable. */
fun principalFromClaims(subject: String?, sessionId: String?): AuthPrincipal? {
    val userId = subject?.toUuidOrNull() ?: return null
    val sid = sessionId?.toUuidOrNull() ?: return null
    return AuthPrincipal(userId, sid)
}
