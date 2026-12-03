package com.venicemarathon.run.domain

import java.util.UUID

data class AddPointsCommand(val userId: UUID, val runId: UUID, val points: List<RunPoint>)
