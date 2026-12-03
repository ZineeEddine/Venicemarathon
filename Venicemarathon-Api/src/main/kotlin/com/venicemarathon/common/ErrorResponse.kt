package com.venicemarathon.com.venicemarathon.common

import kotlinx.serialization.Serializable

@Serializable
data class ErrorResponse(
    val code: String,
    val message: String,
    val details: List<FieldError> = emptyList(),
)

fun ApiException.toResponse() = ErrorResponse(code, message, details)
