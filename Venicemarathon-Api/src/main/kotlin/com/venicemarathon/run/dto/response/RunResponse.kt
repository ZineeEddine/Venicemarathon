package com.venicemarathon.run.dto.response

import com.venicemarathon.run.dto.RunDto
import kotlinx.serialization.Serializable

@Serializable
data class RunResponse(val run: RunDto)
