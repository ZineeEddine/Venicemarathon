package com.venicemarathon.run.dto.response

import com.venicemarathon.run.dto.RunDto
import com.venicemarathon.run.dto.RunPointDto
import kotlinx.serialization.Serializable

@Serializable
data class RunDetailsResponse(val run: RunDto, val points: List<RunPointDto>)
