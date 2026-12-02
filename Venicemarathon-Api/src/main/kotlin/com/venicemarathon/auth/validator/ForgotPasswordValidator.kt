package com.venicemarathon.com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.ForgotPasswordCommand
import com.venicemarathon.com.venicemarathon.common.validate

object ForgotPasswordValidator {
    fun validate(command: ForgotPasswordCommand) = validate { email(command.email) }
}
