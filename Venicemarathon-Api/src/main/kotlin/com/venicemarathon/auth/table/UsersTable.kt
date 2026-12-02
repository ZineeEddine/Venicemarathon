package com.venicemarathon.com.venicemarathon.auth.table

import com.venicemarathon.com.venicemarathon.database.citext
import org.jetbrains.exposed.sql.Table
import org.jetbrains.exposed.sql.javatime.timestampWithTimeZone

object UsersTable : Table("users") {
    val id = uuid("id")
    val email = citext("email").uniqueIndex()
    val passwordHash = text("password_hash")
    val displayName = varchar("display_name", 50)
    val lastLoginAt = timestampWithTimeZone("last_login_at").nullable()
    val createdAt = timestampWithTimeZone("created_at")
    val updatedAt = timestampWithTimeZone("updated_at") // mis à jour par le trigger SQL

    override val primaryKey = PrimaryKey(id)
}
