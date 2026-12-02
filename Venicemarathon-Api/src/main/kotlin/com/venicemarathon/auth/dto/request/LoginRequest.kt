package com.venicemarathon.com.venicemarathon.auth.dto.request

import kotlinx.serialization.Serializable

@Serializable
data class LoginRequest(val email: String, val password: String)
