package com.venicemarathon.com.venicemarathon.auth.dto.request

import kotlinx.serialization.Serializable

@Serializable
data class ChangePasswordRequest(val currentPassword: String, val newPassword: String)
