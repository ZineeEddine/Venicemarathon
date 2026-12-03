package com.venicemarathon.run.domain

import java.util.UUID

data class ListRunsQuery(val userId: UUID, val limit: Int = 20, val offset: Long = 0)