package com.venicemarathon.com.venicemarathon.auth.repository

import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession
import com.venicemarathon.com.venicemarathon.auth.table.AuthSessionsTable
import com.venicemarathon.com.venicemarathon.database.dbQuery
import com.venicemarathon.com.venicemarathon.database.toDb
import org.jetbrains.exposed.sql.*
import java.time.Instant
import java.util.*

class ExposedSessionRepository : SessionRepository {

    override suspend fun create(session: AuthSession): AuthSession = dbQuery {
        AuthSessionsTable.insert {
            it[id] = session.id
            it[userId] = session.userId
            it[userAgent] = session.userAgent
            it[ipAddress] = session.ipAddress
            it[createdAt] = session.createdAt.toDb()
            it[expiresAt] = session.expiresAt.toDb()
        }
        session
    }

    override suspend fun findById(id: UUID): AuthSession? = dbQuery {
        AuthSessionsTable.selectAll().where { AuthSessionsTable.id eq id }.singleOrNull()?.toSession()
    }

    override suspend fun revoke(id: UUID, at: Instant): Unit = dbQuery {
        AuthSessionsTable.update({ (AuthSessionsTable.id eq id) and AuthSessionsTable.revokedAt.isNull() }) {
            it[revokedAt] = at.toDb()
        }
    }

    override suspend fun revokeAllForUser(userId: UUID, at: Instant, exceptSessionId: UUID?): Unit = dbQuery {
        AuthSessionsTable.update({
            var condition = (AuthSessionsTable.userId eq userId) and AuthSessionsTable.revokedAt.isNull()
            if (exceptSessionId != null) condition = condition and (AuthSessionsTable.id neq exceptSessionId)
            condition
        }) { it[revokedAt] = at.toDb() }
    }

    private fun ResultRow.toSession() = AuthSession(
        id = this[AuthSessionsTable.id],
        userId = this[AuthSessionsTable.userId],
        userAgent = this[AuthSessionsTable.userAgent],
        ipAddress = this[AuthSessionsTable.ipAddress],
        createdAt = this[AuthSessionsTable.createdAt].toInstant(),
        expiresAt = this[AuthSessionsTable.expiresAt].toInstant(),
        revokedAt = this[AuthSessionsTable.revokedAt]?.toInstant(),
    )
}
