package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.User
import com.venicemarathon.com.venicemarathon.auth.dto.UserDto

fun User.toDto() = UserDto(
    id = id.toString(),
    email = email,
    displayName = displayName,
    lastLoginAt = lastLoginAt?.toString(),
    createdAt = createdAt.toString(),
)
