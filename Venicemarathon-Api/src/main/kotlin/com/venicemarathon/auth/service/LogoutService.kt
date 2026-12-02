package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.repository.SessionRepository
import java.time.Clock

class LogoutService(private val sessions: SessionRepository, private val clock: Clock) {
    suspend fun logout(principal: AuthPrincipal) {
        sessions.revoke(principal.sessionId, clock.instant())
    }
}
