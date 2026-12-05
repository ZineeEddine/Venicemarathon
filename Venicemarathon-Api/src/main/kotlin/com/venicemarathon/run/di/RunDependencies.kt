package com.venicemarathon.run.di

import com.venicemarathon.run.repository.ExposedRunPointRepository
import com.venicemarathon.run.repository.ExposedRunRepository
import com.venicemarathon.run.service.CreateRunService
import com.venicemarathon.run.service.DeleteRunService
import com.venicemarathon.run.service.GetRunsService
import java.time.Clock

/** Injection de dépendances manuelle de la partie Run. */
class RunDependencies(clock: Clock = Clock.systemUTC()) {
    private val runs = ExposedRunRepository()
    private val runPoints = ExposedRunPointRepository()

    val createRunService = CreateRunService(runs, runPoints, clock)
    val getRunsService = GetRunsService(runs, runPoints)
    val deleteRunService = DeleteRunService(runs)
}
