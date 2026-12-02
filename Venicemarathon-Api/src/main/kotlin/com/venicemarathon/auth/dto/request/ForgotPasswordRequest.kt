package com.venicemarathon.com.venicemarathon.auth.dto.request

import kotlinx.serialization.Serializable

@Serializable
data class ForgotPasswordRequest(val email: String)
