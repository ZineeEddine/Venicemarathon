package com.venicemarathon.run.service

import com.venicemarathon.run.domain.DeleteRunCommand
import com.venicemarathon.run.domain.RunNotFoundException
import com.venicemarathon.run.repository.RunRepository

class DeleteRunService(private val runs: RunRepository) {
    /** Les points sont supprimés par la base (ON DELETE CASCADE). */
    suspend fun delete(command: DeleteRunCommand) {
        if (!runs.delete(command.runId, command.userId)) throw RunNotFoundException()
    }
}
