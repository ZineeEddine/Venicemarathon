package com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.ResetPasswordCommand
import com.venicemarathon.com.venicemarathon.auth.validator.ResetPasswordValidator
import com.venicemarathon.com.venicemarathon.common.ValidationException
import kotlin.test.Test
import kotlin.test.assertFailsWith

class ResetPasswordValidatorTest {

    @Test
    fun `accepte une requete valide`() = ResetPasswordValidator.validate(ResetPasswordCommand("abc", "nouveau123"))

    @Test
    fun `refuse un token vide ou un mot de passe faible`() {
        assertFailsWith<ValidationException> { ResetPasswordValidator.validate(ResetPasswordCommand("", "nouveau123")) }
        assertFailsWith<ValidationException> { ResetPasswordValidator.validate(ResetPasswordCommand("abc", "abc")) }
    }
}
