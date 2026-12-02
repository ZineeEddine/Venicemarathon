package com.venicemarathon.com.venicemarathon.auth.security

data class JwtConfig(
    val secret: String,
    val issuer: String = "venicemarathon",
    val audience: String = "venicemarathon-app",
)
