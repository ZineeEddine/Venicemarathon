package com.venicemarathon.run.dto.response

import com.venicemarathon.run.dto.RunDto
import kotlinx.serialization.Serializable

@Serializable
data class RunListResponse(val runs: List<RunDto>, val limit: Int, val offset: Long)
