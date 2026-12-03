package com.venicemarathon.com.venicemarathon.auth.repository

import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession
import java.time.Instant
import java.util.UUID

interface SessionRepository {
    suspend fun create(session: AuthSession): AuthSession

    suspend fun findById(id: UUID): AuthSession?

    /** Sans effet si la session est déjà révoquée. */
    suspend fun revoke(id: UUID, at: Instant)

    suspend fun revokeAllForUser(userId: UUID, at: Instant, exceptSessionId: UUID? = null)
}
