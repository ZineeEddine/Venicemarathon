package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.repository.SessionRepository
import com.venicemarathon.com.venicemarathon.auth.repository.UserRepository
import com.venicemarathon.com.venicemarathon.auth.security.PasswordHasher
import com.venicemarathon.com.venicemarathon.auth.security.TokenService
import com.venicemarathon.com.venicemarathon.auth.validator.LoginValidator
import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession
import com.venicemarathon.com.venicemarathon.auth.domain.InvalidCredentialsException
import com.venicemarathon.com.venicemarathon.auth.domain.LoginCommand
import com.venicemarathon.com.venicemarathon.auth.domain.LoginResult
import com.venicemarathon.com.venicemarathon.auth.domain.SESSION_TTL
import java.time.Clock
import java.time.temporal.ChronoUnit
import java.util.UUID

class LoginService(
    private val users: UserRepository,
    private val sessions: SessionRepository,
    private val hasher: PasswordHasher,
    private val tokens: TokenService,
    private val clock: Clock,
) {
    // vérifié quand l'email est inconnu, pour que le temps de réponse ne révèle pas les comptes existants
    private val dummyHash by lazy { hasher.hash(UUID.randomUUID().toString()) }

    suspend fun login(command: LoginCommand): LoginResult {
        LoginValidator.validate(command)
        val user = users.findByEmail(command.email)
        val passwordOk = hasher.verify(command.password, user?.passwordHash ?: dummyHash)
        if (user == null || !passwordOk) throw InvalidCredentialsException()

        val now = clock.instant().truncatedTo(ChronoUnit.MICROS)
        val session = sessions.create(
            AuthSession(
                id = UUID.randomUUID(),
                userId = user.id,
                userAgent = command.userAgent,
                ipAddress = command.ipAddress,
                createdAt = now,
                expiresAt = now.plus(SESSION_TTL),
            ),
        )
        users.updateLastLogin(user.id, now)
        return LoginResult(tokens.issue(session), session, user.copy(lastLoginAt = now))
    }
}
