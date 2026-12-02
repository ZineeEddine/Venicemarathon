package com.venicemarathon.com.venicemarathon.auth.dto.response

import com.venicemarathon.com.venicemarathon.auth.dto.UserDto
import kotlinx.serialization.Serializable

@Serializable
data class LoginResponse(val token: String, val expiresAt: String, val user: UserDto)
