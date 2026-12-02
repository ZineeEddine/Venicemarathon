package com.venicemarathon.com.venicemarathon.auth.dto.response

import com.venicemarathon.com.venicemarathon.auth.dto.UserDto
import kotlinx.serialization.Serializable

@Serializable
data class RegisterResponse(val user: UserDto)
