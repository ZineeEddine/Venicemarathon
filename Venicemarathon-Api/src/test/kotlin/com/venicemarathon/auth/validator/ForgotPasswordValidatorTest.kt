package com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.ForgotPasswordCommand
import com.venicemarathon.com.venicemarathon.auth.validator.ForgotPasswordValidator
import com.venicemarathon.com.venicemarathon.common.ValidationException
import kotlin.test.Test
import kotlin.test.assertFailsWith

class ForgotPasswordValidatorTest {

    @Test
    fun `accepte un email valide`() = ForgotPasswordValidator.validate(ForgotPasswordCommand("anna@example.com"))

    @Test
    fun `refuse un email invalide`() {
        assertFailsWith<ValidationException> { ForgotPasswordValidator.validate(ForgotPasswordCommand("anna")) }
    }
}
