package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.domain.ChangePasswordCommand
import com.venicemarathon.com.venicemarathon.auth.dto.request.ChangePasswordRequest

fun ChangePasswordRequest.toCommand(principal: AuthPrincipal) =
    ChangePasswordCommand(principal, currentPassword, newPassword)
