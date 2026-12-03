package com.venicemarathon.com.venicemarathon.auth.domain

data class ResetPasswordCommand(val token: String, val newPassword: String)
