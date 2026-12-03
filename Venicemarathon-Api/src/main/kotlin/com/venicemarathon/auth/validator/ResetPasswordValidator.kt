package com.venicemarathon.com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.ResetPasswordCommand
import com.venicemarathon.com.venicemarathon.common.validate

object ResetPasswordValidator {
    fun validate(command: ResetPasswordCommand) = validate {
        check(command.token.isNotBlank() && command.token.length <= 200, "token", "Token invalide")
        newPassword(command.newPassword, "newPassword")
    }
}
