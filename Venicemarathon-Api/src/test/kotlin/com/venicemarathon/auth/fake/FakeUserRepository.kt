package com.venicemarathon.auth.fake

import com.venicemarathon.com.venicemarathon.auth.domain.EmailAlreadyUsedException
import com.venicemarathon.com.venicemarathon.auth.domain.User
import com.venicemarathon.com.venicemarathon.auth.repository.UserRepository
import java.time.Instant
import java.util.UUID

class FakeUserRepository : UserRepository {
    val users = mutableListOf<User>()

    override suspend fun findByEmail(email: String) = users.find { it.email == email }

    override suspend fun updateLastLogin(userId: UUID, at: Instant) {
        users.replaceAll { if (it.id == userId) it.copy(lastLoginAt = at) else it }
    }

    override suspend fun create(user: User): User {
        if (users.any { it.email == user.email }) throw EmailAlreadyUsedException()
        users += user
        return user
    }

    override suspend fun findById(id: UUID) = users.find { it.id == id }

    override suspend fun updatePassword(userId: UUID, passwordHash: String) {
        users.replaceAll { if (it.id == userId) it.copy(passwordHash = passwordHash) else it }
    }
}
