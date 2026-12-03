package com.venicemarathon.com.venicemarathon.auth.service

import com.venicemarathon.com.venicemarathon.auth.domain.EmailAlreadyUsedException
import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.auth.domain.User
import com.venicemarathon.com.venicemarathon.auth.repository.UserRepository
import com.venicemarathon.com.venicemarathon.auth.security.PasswordHasher
import com.venicemarathon.com.venicemarathon.auth.validator.RegisterValidator
import java.time.Clock
import java.time.temporal.ChronoUnit
import java.util.UUID

class RegisterService(
    private val users: UserRepository,
    private val hasher: PasswordHasher,
    private val clock: Clock,
) {
    suspend fun register(command: RegisterCommand): User {
        RegisterValidator.validate(command)
        if (users.findByEmail(command.email) != null) throw EmailAlreadyUsedException()

        val now = clock.instant().truncatedTo(ChronoUnit.MICROS) // précision de TIMESTAMPTZ
        return users.create(
            User(
                id = UUID.randomUUID(),
                email = command.email,
                passwordHash = hasher.hash(command.password),
                displayName = command.displayName,
                createdAt = now,
                updatedAt = now,
            ),
        )
    }
}
