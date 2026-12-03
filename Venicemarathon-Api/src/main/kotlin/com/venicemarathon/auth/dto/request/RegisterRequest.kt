package com.venicemarathon.com.venicemarathon.auth.dto.request

import kotlinx.serialization.Serializable

@Serializable
data class RegisterRequest(val email: String, val password: String, val displayName: String)
