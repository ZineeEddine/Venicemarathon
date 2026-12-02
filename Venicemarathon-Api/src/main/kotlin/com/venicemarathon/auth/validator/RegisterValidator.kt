package com.venicemarathon.com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.common.validate

object RegisterValidator {
    fun validate(command: RegisterCommand) = validate {
        email(command.email)
        newPassword(command.password)
        check(command.displayName.isNotBlank(), "displayName", "Obligatoire")
        check(command.displayName.length <= 50, "displayName", "50 caractères maximum") // VARCHAR(50)
    }
}
