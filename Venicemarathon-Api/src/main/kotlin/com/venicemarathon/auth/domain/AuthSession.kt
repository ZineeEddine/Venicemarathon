package com.venicemarathon.com.venicemarathon.auth.domain

import java.time.Duration
import java.time.Instant
import java.util.UUID

val SESSION_TTL: Duration = Duration.ofDays(30)

data class AuthSession(
    val id: UUID,
    val userId: UUID,
    val userAgent: String?,
    val ipAddress: String?,
    val createdAt: Instant,
    val expiresAt: Instant,
    val revokedAt: Instant? = null,
) {
    /** Même règle que dans la base : non révoquée ET non expirée. */
    fun isActive(now: Instant) = revokedAt == null && expiresAt.isAfter(now)
}
