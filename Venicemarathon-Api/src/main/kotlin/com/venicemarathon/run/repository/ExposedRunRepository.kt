package com.venicemarathon.run.repository

import com.venicemarathon.com.venicemarathon.database.dbQuery
import com.venicemarathon.com.venicemarathon.database.toDb
import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.domain.RunStatus
import com.venicemarathon.run.table.RunsTable
import java.util.UUID
import org.jetbrains.exposed.sql.ResultRow
import org.jetbrains.exposed.sql.SortOrder
import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.and
import org.jetbrains.exposed.sql.deleteWhere
import org.jetbrains.exposed.sql.insert
import org.jetbrains.exposed.sql.selectAll

class ExposedRunRepository : RunRepository {

    override suspend fun create(run: Run): Run = dbQuery {
        RunsTable.insert {
            it[id] = run.id
            it[userId] = run.userId
            it[title] = run.title
            it[status] = run.status.dbValue
            it[startedAt] = run.startedAt.toDb()
            it[endedAt] = run.endedAt?.toDb()
            it[distanceM] = run.distanceM.toBigDecimal()
            it[durationS] = run.durationS
            it[avgSpeedMps] = run.avgSpeedMps?.toBigDecimal()
            it[caloriesKcal] = run.caloriesKcal
            it[createdAt] = run.createdAt.toDb()
            it[updatedAt] = run.updatedAt.toDb()
        }
        run
    }

    override suspend fun findForUser(id: UUID, userId: UUID): Run? = dbQuery {
        RunsTable.selectAll()
            .where { (RunsTable.id eq id) and (RunsTable.userId eq userId) }
            .singleOrNull()?.toRun()
    }

    override suspend fun listForUser(userId: UUID, limit: Int, offset: Long): List<Run> = dbQuery {
        RunsTable.selectAll()
            .where { RunsTable.userId eq userId }
            .orderBy(RunsTable.startedAt, SortOrder.DESC)
            .limit(limit)
            .offset(offset)
            .map { it.toRun() }
    }

    override suspend fun delete(id: UUID, userId: UUID): Boolean = dbQuery {
        RunsTable.deleteWhere { (RunsTable.id eq id) and (RunsTable.userId eq userId) } == 1
    }

    private fun ResultRow.toRun() = Run(
        id = this[RunsTable.id],
        userId = this[RunsTable.userId],
        title = this[RunsTable.title],
        status = RunStatus.fromDb(this[RunsTable.status]),
        startedAt = this[RunsTable.startedAt].toInstant(),
        endedAt = this[RunsTable.endedAt]?.toInstant(),
        distanceM = this[RunsTable.distanceM].toDouble(),
        durationS = this[RunsTable.durationS],
        avgSpeedMps = this[RunsTable.avgSpeedMps]?.toDouble(),
        caloriesKcal = this[RunsTable.caloriesKcal],
        createdAt = this[RunsTable.createdAt].toInstant(),
        updatedAt = this[RunsTable.updatedAt].toInstant(),
    )
}