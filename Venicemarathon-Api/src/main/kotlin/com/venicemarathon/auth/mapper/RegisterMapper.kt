package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.auth.domain.User
import com.venicemarathon.com.venicemarathon.auth.dto.request.RegisterRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.RegisterResponse

fun RegisterRequest.toCommand() = RegisterCommand(
    email = email.normalizeEmail(),
    password = password,
    displayName = displayName.trim(),
)

fun User.toRegisterResponse() = RegisterResponse(toDto())
