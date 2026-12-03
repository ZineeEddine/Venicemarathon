package com.venicemarathon.com.venicemarathon.auth.domain

data class ChangePasswordCommand(
    val principal: AuthPrincipal,
    val currentPassword: String,
    val newPassword: String,
)
