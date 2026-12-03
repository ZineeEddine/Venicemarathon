package com.venicemarathon.auth.fake

import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession
import com.venicemarathon.com.venicemarathon.auth.repository.SessionRepository
import java.time.Instant
import java.util.UUID

class FakeSessionRepository : SessionRepository {
    val sessions = mutableListOf<AuthSession>()

    override suspend fun create(session: AuthSession): AuthSession {
        sessions += session
        return session
    }

    override suspend fun findById(id: UUID) = sessions.find { it.id == id }

    override suspend fun revoke(id: UUID, at: Instant) {
        sessions.replaceAll { if (it.id == id && it.revokedAt == null) it.copy(revokedAt = at) else it }
    }

    override suspend fun revokeAllForUser(userId: UUID, at: Instant, exceptSessionId: UUID?) {
        sessions.replaceAll {
            if (it.userId == userId && it.id != exceptSessionId && it.revokedAt == null) it.copy(revokedAt = at) else it
        }
    }
}
