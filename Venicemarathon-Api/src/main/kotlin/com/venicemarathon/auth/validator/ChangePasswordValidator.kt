package com.venicemarathon.com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.ChangePasswordCommand
import com.venicemarathon.com.venicemarathon.common.validate

object ChangePasswordValidator {
    fun validate(command: ChangePasswordCommand) = validate {
        check(command.currentPassword.isNotEmpty(), "currentPassword", "Obligatoire")
        newPassword(command.newPassword, "newPassword")
        check(command.newPassword != command.currentPassword, "newPassword", "Doit être différent de l'actuel")
    }
}
