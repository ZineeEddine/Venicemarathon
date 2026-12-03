package com.venicemarathon.com.venicemarathon.auth.dto

import kotlinx.serialization.Serializable

/** Vue publique d'un utilisateur : le hash du mot de passe n'en sort jamais. */
@Serializable
data class UserDto(
    val id: String,
    val email: String,
    val displayName: String,
    val lastLoginAt: String? = null,
    val createdAt: String,
)
