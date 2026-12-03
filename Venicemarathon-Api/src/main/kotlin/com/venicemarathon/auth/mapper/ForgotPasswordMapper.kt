package com.venicemarathon.com.venicemarathon.auth.mapper

import com.venicemarathon.com.venicemarathon.auth.domain.ForgotPasswordCommand
import com.venicemarathon.auth.dto.request.ForgotPasswordRequest

fun ForgotPasswordRequest.toCommand() = ForgotPasswordCommand(email.normalizeEmail())
