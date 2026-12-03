package com.venicemarathon.run.table

import org.jetbrains.exposed.sql.ReferenceOption
import org.jetbrains.exposed.sql.Table
import org.jetbrains.exposed.sql.javatime.timestampWithTimeZone

object RunPointsTable : Table("run_points") {
    val id = long("id").autoIncrement() // GENERATED ALWAYS : jamais renseigné à l'insertion
    val runId = uuid("run_id").references(RunsTable.id, onDelete = ReferenceOption.CASCADE)
    val seq = integer("seq")
    val recordedAt = timestampWithTimeZone("recorded_at")
    val latitude = double("latitude")
    val longitude = double("longitude")
    val altitudeM = float("altitude_m").nullable()
    val accuracyM = float("accuracy_m").nullable()
    val speedMps = float("speed_mps").nullable()

    override val primaryKey = PrimaryKey(id)

    init {
        uniqueIndex("run_points_run_seq_uq", runId, seq)
    }
}
