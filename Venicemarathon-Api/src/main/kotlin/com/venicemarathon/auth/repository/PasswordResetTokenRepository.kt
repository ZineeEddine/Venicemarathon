package com.venicemarathon.com.venicemarathon.auth.repository

import com.venicemarathon.com.venicemarathon.auth.domain.PasswordResetToken
import java.time.Instant
import java.util.UUID

interface PasswordResetTokenRepository {
    suspend fun create(token: PasswordResetToken)

    /** Marque comme utilisés tous les tokens encore ouverts de l'utilisateur. */
    suspend fun invalidateAllForUser(userId: UUID, at: Instant)

    /** Consomme le token de façon atomique. Retourne l'utilisateur, ou null si inconnu, expiré ou déjà utilisé. */
    suspend fun consume(tokenHash: String, now: Instant): UUID?
}
