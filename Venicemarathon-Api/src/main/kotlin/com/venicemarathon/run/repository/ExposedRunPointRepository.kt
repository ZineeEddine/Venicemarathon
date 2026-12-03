package com.venicemarathon.run.repository

import com.venicemarathon.com.venicemarathon.database.dbQuery
import com.venicemarathon.com.venicemarathon.database.toDb
import com.venicemarathon.run.domain.RunPoint
import com.venicemarathon.run.table.RunPointsTable
import java.sql.SQLException
import java.util.UUID
import org.jetbrains.exposed.exceptions.ExposedSQLException
import org.jetbrains.exposed.sql.SortOrder
import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.batchInsert
import org.jetbrains.exposed.sql.selectAll

private const val UNIQUE_VIOLATION = "23505"

class ExposedRunPointRepository : RunPointRepository {

    override suspend fun addAll(runId: UUID, points: List<RunPoint>) {
        try {
            dbQuery {
                RunPointsTable.batchInsert(points, shouldReturnGeneratedValues = false) { point ->
                    this[RunPointsTable.runId] = runId
                    this[RunPointsTable.seq] = point.seq
                    this[RunPointsTable.recordedAt] = point.recordedAt.toDb()
                    this[RunPointsTable.latitude] = point.latitude
                    this[RunPointsTable.longitude] = point.longitude
                    this[RunPointsTable.altitudeM] = point.altitudeM
                    this[RunPointsTable.accuracyM] = point.accuracyM
                    this[RunPointsTable.speedMps] = point.speedMps
                }
            }
        } catch (e: ExposedSQLException) {
            if (e.sqlState == UNIQUE_VIOLATION || (e.cause as? SQLException)?.sqlState == UNIQUE_VIOLATION) {
               // throw DuplicatePointException() as Throwable
            }
            throw e
        }
    }

    override suspend fun findByRun(runId: UUID): List<RunPoint> = dbQuery {
        RunPointsTable.selectAll()
            .where { RunPointsTable.runId eq runId }
            .orderBy(RunPointsTable.seq, SortOrder.ASC)
            .map {
                RunPoint(
                    seq = it[RunPointsTable.seq],
                    recordedAt = it[RunPointsTable.recordedAt].toInstant(),
                    latitude = it[RunPointsTable.latitude],
                    longitude = it[RunPointsTable.longitude],
                    altitudeM = it[RunPointsTable.altitudeM],
                    accuracyM = it[RunPointsTable.accuracyM],
                    speedMps = it[RunPointsTable.speedMps],
                )
            }
    }
}
