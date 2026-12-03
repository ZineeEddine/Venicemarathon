package com.venicemarathon.run.dto.request

import com.venicemarathon.run.dto.RunPointDto
import kotlinx.serialization.Serializable

@Serializable
data class AddPointsRequest(val points: List<RunPointDto>)
