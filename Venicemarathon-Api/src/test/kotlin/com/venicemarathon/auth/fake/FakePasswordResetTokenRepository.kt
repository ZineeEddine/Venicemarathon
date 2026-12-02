package com.venicemarathon.auth.fake

import com.venicemarathon.com.venicemarathon.auth.domain.PasswordResetToken
import com.venicemarathon.com.venicemarathon.auth.repository.PasswordResetTokenRepository
import java.time.Instant
import java.util.UUID

class FakePasswordResetTokenRepository : PasswordResetTokenRepository {
    val tokens = mutableListOf<PasswordResetToken>()

    override suspend fun create(token: PasswordResetToken) {
        tokens += token
    }

    override suspend fun invalidateAllForUser(userId: UUID, at: Instant) {
        tokens.replaceAll { if (it.userId == userId && it.usedAt == null) it.copy(usedAt = at) else it }
    }

    override suspend fun consume(tokenHash: String, now: Instant): UUID? {
        val token = tokens.find { it.tokenHash == tokenHash && it.usedAt == null && it.expiresAt.isAfter(now) }
            ?: return null
        tokens.replaceAll { if (it.id == token.id) it.copy(usedAt = now) else it }
        return token.userId
    }
}
