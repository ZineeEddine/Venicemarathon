package com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.domain.ChangePasswordCommand
import com.venicemarathon.com.venicemarathon.auth.validator.ChangePasswordValidator
import com.venicemarathon.com.venicemarathon.common.ValidationException
import java.util.UUID
import kotlin.test.Test
import kotlin.test.assertFailsWith

class ChangePasswordValidatorTest {

    private val valid = ChangePasswordCommand(AuthPrincipal(UUID.randomUUID(), UUID.randomUUID()), "ancien123", "nouveau123")

    @Test
    fun `accepte une requete valide`() = ChangePasswordValidator.validate(valid)

    @Test
    fun `refuse un nouveau mot de passe faible`() {
        assertFailsWith<ValidationException> { ChangePasswordValidator.validate(valid.copy(newPassword = "abc")) }
    }

    @Test
    fun `refuse un mot de passe identique`() {
        assertFailsWith<ValidationException> { ChangePasswordValidator.validate(valid.copy(newPassword = "ancien123")) }
    }
}
