package com.venicemarathon.com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.LoginCommand
import com.venicemarathon.com.venicemarathon.common.validate

object LoginValidator {
    fun validate(command: LoginCommand) = validate {
        email(command.email)
        check(command.password.isNotEmpty(), "password", "Obligatoire")
        check(command.password.toByteArray().size <= 72, "password", "72 octets maximum")
    }
}
