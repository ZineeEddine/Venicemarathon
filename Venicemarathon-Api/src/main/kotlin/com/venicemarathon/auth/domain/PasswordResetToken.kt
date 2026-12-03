package com.venicemarathon.com.venicemarathon.auth.domain

import java.time.Duration
import java.time.Instant
import java.util.UUID

val RESET_TOKEN_TTL: Duration = Duration.ofHours(1)

data class PasswordResetToken(
    val id: UUID,
    val userId: UUID,
    val tokenHash: String,
    val expiresAt: Instant,
    val createdAt: Instant,
    val usedAt: Instant? = null,
)
