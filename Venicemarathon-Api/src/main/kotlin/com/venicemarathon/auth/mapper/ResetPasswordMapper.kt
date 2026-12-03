package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.ResetPasswordCommand
import com.venicemarathon.com.venicemarathon.auth.dto.request.ResetPasswordRequest

fun ResetPasswordRequest.toCommand() = ResetPasswordCommand(token.trim(), newPassword)
