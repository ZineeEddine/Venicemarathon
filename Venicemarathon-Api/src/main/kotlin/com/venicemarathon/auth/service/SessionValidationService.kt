package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.repository.SessionRepository
import java.time.Clock

/** Un JWT bien signé ne suffit pas : la session en base doit être active (logout = révocation). */
class SessionValidationService(private val sessions: SessionRepository, private val clock: Clock) {
    suspend fun isValid(principal: AuthPrincipal): Boolean {
        val session = sessions.findById(principal.sessionId) ?: return false
        return session.userId == principal.userId && session.isActive(clock.instant())
    }
}
