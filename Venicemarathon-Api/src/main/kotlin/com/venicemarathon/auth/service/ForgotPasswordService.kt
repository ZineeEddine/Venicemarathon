package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.domain.ForgotPasswordCommand
import com.venicemarathon.com.venicemarathon.auth.domain.PasswordResetToken
import com.venicemarathon.com.venicemarathon.auth.domain.RESET_TOKEN_TTL
import com.venicemarathon.com.venicemarathon.auth.repository.PasswordResetTokenRepository
import com.venicemarathon.com.venicemarathon.auth.repository.UserRepository
import com.venicemarathon.com.venicemarathon.auth.security.ResetTokenCodec
import com.venicemarathon.com.venicemarathon.auth.validator.ForgotPasswordValidator
import java.time.Clock
import java.time.temporal.ChronoUnit
import java.util.UUID

class ForgotPasswordService(
    private val users: UserRepository,
    private val resetTokens: PasswordResetTokenRepository,
    private val mailSender: ResetMailSender,
    private val clock: Clock,
) {
    /** Ne signale jamais si le compte existe. */
    suspend fun forgotPassword(command: ForgotPasswordCommand) {
        ForgotPasswordValidator.validate(command)
        val user = users.findByEmail(command.email) ?: return

        val now = clock.instant().truncatedTo(ChronoUnit.MICROS)
        val rawToken = ResetTokenCodec.generate()
        resetTokens.invalidateAllForUser(user.id, now)
        resetTokens.create(
            PasswordResetToken(
                UUID.randomUUID(),
                user.id,
                ResetTokenCodec.hash(rawToken),
                now.plus(RESET_TOKEN_TTL),
                now
            ),
        )
        mailSender.send(user.email, rawToken)
    }
}
