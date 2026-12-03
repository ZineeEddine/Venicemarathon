package com.venicemarathon.run.di

import com.venicemarathon.run.repository.ExposedRunRepository
import com.venicemarathon.run.service.CreateRunService
import com.venicemarathon.run.service.DeleteRunService
import com.venicemarathon.run.service.GetRunsService
import java.time.Clock

/** Injection de dépendances manuelle de la partie Run. */
class RunDependencies(clock: Clock = Clock.systemUTC()) {
    private val runs = ExposedRunRepository()

    val createRunService = CreateRunService(runs, clock)
    val getRunsService = GetRunsService(runs)
    val deleteRunService = DeleteRunService(runs)
}