package com.venicemarathon.run.domain

import java.util.UUID

data class DeleteRunCommand(val userId: UUID, val runId: UUID)
