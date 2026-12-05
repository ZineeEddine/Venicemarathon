package com.venicemarathon.run.service

import com.venicemarathon.run.domain.CreateRunCommand
import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.domain.RunStatus
import com.venicemarathon.run.repository.RunPointRepository
import com.venicemarathon.run.repository.RunRepository
import com.venicemarathon.run.validator.CreateRunValidator
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.Clock
import java.time.temporal.ChronoUnit
import java.util.UUID

class CreateRunService(
    private val runs: RunRepository,
    private val runPoints: RunPointRepository? = null,
    private val clock: Clock = Clock.systemUTC(),
) {
    constructor(runs: RunRepository, clock: Clock) : this(runs, null, clock)

    suspend fun create(command: CreateRunCommand): Run {
        val now = clock.instant().truncatedTo(ChronoUnit.MICROS)
        CreateRunValidator.validate(command, now)

        val run = runs.create(
            Run(
                id = UUID.randomUUID(),
                userId = command.userId,
                title = command.title,
                status = RunStatus.COMPLETED,
                startedAt = command.startedAt,
                endedAt = command.endedAt,
                distanceM = command.distanceM.round(2),
                durationS = command.durationS,
                avgSpeedMps = command.durationS.takeIf { it > 0 }?.let { (command.distanceM / it).round(3) },
                caloriesKcal = command.caloriesKcal,
                createdAt = now,
                updatedAt = now,
            ),
        )

        if (command.points.isNotEmpty() && runPoints != null) {
            runPoints.addAll(run.id, command.points)
        }

        return run
    }

    private fun Double.round(scale: Int) = BigDecimal.valueOf(this).setScale(scale, RoundingMode.HALF_UP).toDouble()
}
