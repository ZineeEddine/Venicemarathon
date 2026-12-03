package com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.LoginCommand
import com.venicemarathon.com.venicemarathon.auth.validator.LoginValidator
import com.venicemarathon.com.venicemarathon.common.ValidationException
import kotlin.test.Test
import kotlin.test.assertFailsWith

class LoginValidatorTest {

    private val valid = LoginCommand("anna@example.com", "motdepasse1", null, null)

    @Test
    fun `accepte une requete valide`() = LoginValidator.validate(valid)

    @Test
    fun `refuse un email invalide`() {
        assertFailsWith<ValidationException> { LoginValidator.validate(valid.copy(email = "anna")) }
    }

    @Test
    fun `refuse un mot de passe vide`() {
        assertFailsWith<ValidationException> { LoginValidator.validate(valid.copy(password = "")) }
    }
}
