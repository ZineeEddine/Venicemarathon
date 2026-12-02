package com.venicemarathon.com.venicemarathon.auth.repository

import com.venicemarathon.com.venicemarathon.auth.domain.User
import java.time.Instant
import java.util.UUID

interface UserRepository {
    suspend fun findByEmail(email: String): User?

    suspend fun updateLastLogin(userId: UUID, at: Instant)

    /** @throws com.venicemarathon.com.venicemarathon.auth.domain.EmailAlreadyUsedException si l'email existe déjà. */
    suspend fun create(user: User): User

    suspend fun findById(id: UUID): User?

    suspend fun updatePassword(userId: UUID, passwordHash: String)
}
