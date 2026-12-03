package com.venicemarathon.com.venicemarathon.auth.repository

import com.venicemarathon.com.venicemarathon.auth.domain.EmailAlreadyUsedException
import com.venicemarathon.com.venicemarathon.auth.domain.User
import com.venicemarathon.com.venicemarathon.auth.table.UsersTable
import com.venicemarathon.com.venicemarathon.database.dbQuery
import com.venicemarathon.com.venicemarathon.database.toDb
import org.jetbrains.exposed.exceptions.ExposedSQLException
import org.jetbrains.exposed.sql.ResultRow
import org.jetbrains.exposed.sql.insert
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.update
import java.time.Instant
import java.util.*

private const val UNIQUE_VIOLATION = "23505"

class ExposedUserRepository : UserRepository {

    override suspend fun findByEmail(email: String): User? = dbQuery {
        UsersTable.selectAll().where { UsersTable.email eq email }.singleOrNull()?.toUser()
    }

    override suspend fun create(user: User): User = try {
        dbQuery {
            UsersTable.insert {
                it[id] = user.id
                it[email] = user.email
                it[passwordHash] = user.passwordHash
                it[displayName] = user.displayName
                it[createdAt] = user.createdAt.toDb()
                it[updatedAt] = user.updatedAt.toDb()
            }
            user
        }
    } catch (e: ExposedSQLException) {
        if (e.sqlState == UNIQUE_VIOLATION) throw EmailAlreadyUsedException()
        throw e
    }

    override suspend fun updateLastLogin(userId: UUID, at: Instant): Unit = dbQuery {
        UsersTable.update({ UsersTable.id eq userId }) { it[lastLoginAt] = at.toDb() }
    }

    override suspend fun findById(id: UUID): User? = dbQuery {
        UsersTable.selectAll().where { UsersTable.id eq id }.singleOrNull()?.toUser()
    }

    override suspend fun updatePassword(userId: UUID, passwordHash: String): Unit = dbQuery {
        UsersTable.update({ UsersTable.id eq userId }) { it[UsersTable.passwordHash] = passwordHash }
    }

    private fun ResultRow.toUser() = User(
        id = this[UsersTable.id],
        email = this[UsersTable.email],
        passwordHash = this[UsersTable.passwordHash],
        displayName = this[UsersTable.displayName],
        lastLoginAt = this[UsersTable.lastLoginAt]?.toInstant(),
        createdAt = this[UsersTable.createdAt].toInstant(),
        updatedAt = this[UsersTable.updatedAt].toInstant(),
    )
}
