package com.venicemarathon.com.venicemarathon.auth.domain

data class LoginCommand(
    val email: String,
    val password: String,
    val userAgent: String?,
    val ipAddress: String?,
)

data class LoginResult(val token: String, val session: AuthSession, val user: User)
