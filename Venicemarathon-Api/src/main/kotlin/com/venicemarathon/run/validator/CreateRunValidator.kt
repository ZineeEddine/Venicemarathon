package com.venicemarathon.run.validator

import com.venicemarathon.com.venicemarathon.common.validate
import com.venicemarathon.run.domain.CreateRunCommand
import java.time.Duration
import java.time.Instant

object CreateRunValidator {
    private const val MAX_DISTANCE_M = 99_999_999.99 // NUMERIC(10,2)
    private const val MAX_SPEED_MPS = 999.999        // NUMERIC(6,3)
    private val CLOCK_SKEW: Duration = Duration.ofMinutes(5)

    fun validate(command: CreateRunCommand, now: Instant) = validate {
        check((command.title?.length ?: 0) <= 100, "title", "100 caractères maximum") // VARCHAR(100)
        check(!command.startedAt.isAfter(now.plus(CLOCK_SKEW)), "startedAt", "Ne peut pas être dans le futur")
        check(!command.endedAt.isAfter(now.plus(CLOCK_SKEW)), "endedAt", "Ne peut pas être dans le futur")
        check(!command.endedAt.isBefore(command.startedAt), "endedAt", "Doit être après le départ")
        check(command.distanceM in 0.0..MAX_DISTANCE_M, "distanceM", "Entre 0 et $MAX_DISTANCE_M")
        check(command.durationS >= 0, "durationS", "Doit être positif")
        check(
            command.endedAt.isBefore(command.startedAt) ||
                command.durationS <= Duration.between(command.startedAt, command.endedAt).seconds + 1,
            "durationS", "Dépasse le temps écoulé",
        )
        check(
            command.durationS <= 0 || command.distanceM / command.durationS <= MAX_SPEED_MPS,
            "distanceM", "Vitesse moyenne irréaliste",
        )
        check(command.caloriesKcal == null || command.caloriesKcal in 0..100_000, "caloriesKcal", "Entre 0 et 100000")
    }
}