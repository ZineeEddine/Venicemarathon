package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.domain.ChangePasswordCommand
import com.venicemarathon.com.venicemarathon.auth.domain.UnauthorizedException
import com.venicemarathon.com.venicemarathon.auth.domain.WrongCurrentPasswordException
import com.venicemarathon.com.venicemarathon.auth.repository.SessionRepository
import com.venicemarathon.com.venicemarathon.auth.repository.UserRepository
import com.venicemarathon.com.venicemarathon.auth.security.PasswordHasher
import com.venicemarathon.com.venicemarathon.auth.validator.ChangePasswordValidator
import java.time.Clock

class ChangePasswordService(
    private val users: UserRepository,
    private val sessions: SessionRepository,
    private val hasher: PasswordHasher,
    private val clock: Clock,
) {
    suspend fun changePassword(command: ChangePasswordCommand) {
        ChangePasswordValidator.validate(command)
        val user = users.findById(command.principal.userId) ?: throw UnauthorizedException()
        if (!hasher.verify(command.currentPassword, user.passwordHash)) throw WrongCurrentPasswordException()

        users.updatePassword(user.id, hasher.hash(command.newPassword))
        // les autres appareils sont déconnectés, la session courante reste ouverte
        sessions.revokeAllForUser(user.id, clock.instant(), exceptSessionId = command.principal.sessionId)
    }
}
