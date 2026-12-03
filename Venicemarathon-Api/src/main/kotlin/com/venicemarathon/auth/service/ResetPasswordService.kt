package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.domain.InvalidResetTokenException
import com.venicemarathon.com.venicemarathon.auth.domain.ResetPasswordCommand
import com.venicemarathon.com.venicemarathon.auth.repository.PasswordResetTokenRepository
import com.venicemarathon.com.venicemarathon.auth.repository.SessionRepository
import com.venicemarathon.com.venicemarathon.auth.repository.UserRepository
import com.venicemarathon.com.venicemarathon.auth.security.PasswordHasher
import com.venicemarathon.com.venicemarathon.auth.security.ResetTokenCodec
import com.venicemarathon.com.venicemarathon.auth.validator.ResetPasswordValidator
import java.time.Clock
import java.time.temporal.ChronoUnit

class ResetPasswordService(
    private val users: UserRepository,
    private val sessions: SessionRepository,
    private val resetTokens: PasswordResetTokenRepository,
    private val hasher: PasswordHasher,
    private val clock: Clock,
) {
    suspend fun resetPassword(command: ResetPasswordCommand) {
        ResetPasswordValidator.validate(command) // avant de consommer le token
        val now = clock.instant().truncatedTo(ChronoUnit.MICROS)
        val userId = resetTokens.consume(ResetTokenCodec.hash(command.token), now)
            ?: throw InvalidResetTokenException()

        users.updatePassword(userId, hasher.hash(command.newPassword))
        sessions.revokeAllForUser(userId, now)
    }
}
