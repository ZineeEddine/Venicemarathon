package com.venicemarathon.com.venicemarathon.auth.domain

data class RegisterCommand(val email: String, val password: String, val displayName: String)
