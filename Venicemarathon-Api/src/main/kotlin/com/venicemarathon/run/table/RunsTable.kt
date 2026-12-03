package com.venicemarathon.run.table

import com.venicemarathon.com.venicemarathon.auth.table.UsersTable
import org.jetbrains.exposed.sql.ReferenceOption
import org.jetbrains.exposed.sql.Table
import org.jetbrains.exposed.sql.javatime.timestampWithTimeZone

object RunsTable : Table("runs") {
    val id = uuid("id")
    val userId = uuid("user_id").references(UsersTable.id, onDelete = ReferenceOption.CASCADE)
    val title = varchar("title", 100).nullable()
    val status = varchar("status", 20)
    val startedAt = timestampWithTimeZone("started_at")
    val endedAt = timestampWithTimeZone("ended_at").nullable()
    val distanceM = decimal("distance_m", 10, 2)
    val durationS = integer("duration_s")
    val avgSpeedMps = decimal("avg_speed_mps", 6, 3).nullable()
    val caloriesKcal = integer("calories_kcal").nullable()
    val createdAt = timestampWithTimeZone("created_at")
    val updatedAt = timestampWithTimeZone("updated_at") // mis à jour par le trigger SQL

    override val primaryKey = PrimaryKey(id)
}
