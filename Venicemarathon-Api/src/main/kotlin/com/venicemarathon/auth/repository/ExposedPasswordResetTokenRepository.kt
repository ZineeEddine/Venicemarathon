package com.venicemarathon.com.venicemarathon.auth.repository

import com.venicemarathon.com.venicemarathon.auth.domain.PasswordResetToken
import com.venicemarathon.com.venicemarathon.auth.table.PasswordResetTokensTable
import com.venicemarathon.com.venicemarathon.database.dbQuery
import com.venicemarathon.com.venicemarathon.database.toDb
import org.jetbrains.exposed.sql.and
import org.jetbrains.exposed.sql.insert
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.update
import java.time.Instant
import java.util.*

class ExposedPasswordResetTokenRepository : PasswordResetTokenRepository {

    override suspend fun create(token: PasswordResetToken): Unit = dbQuery {
        PasswordResetTokensTable.insert {
            it[id] = token.id
            it[userId] = token.userId
            it[tokenHash] = token.tokenHash
            it[expiresAt] = token.expiresAt.toDb()
            it[createdAt] = token.createdAt.toDb()
        }
    }

    override suspend fun invalidateAllForUser(userId: UUID, at: Instant): Unit = dbQuery {
        PasswordResetTokensTable.update({
            (PasswordResetTokensTable.userId eq userId) and PasswordResetTokensTable.usedAt.isNull()
        }) { it[usedAt] = at.toDb() }
    }

    override suspend fun consume(tokenHash: String, now: Instant): UUID? = dbQuery {
        val updated = PasswordResetTokensTable.update({
            (PasswordResetTokensTable.tokenHash eq tokenHash) and
                    PasswordResetTokensTable.usedAt.isNull() and
                    (PasswordResetTokensTable.expiresAt greater now.toDb())
        }) { it[usedAt] = now.toDb() }

        if (updated != 1) {
            null
        } else {
            PasswordResetTokensTable.selectAll()
                .where { PasswordResetTokensTable.tokenHash eq tokenHash }
                .single()[PasswordResetTokensTable.userId]
        }
    }
}
