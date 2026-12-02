package com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.auth.domain.RegisterCommand
import com.venicemarathon.com.venicemarathon.auth.validator.RegisterValidator
import com.venicemarathon.com.venicemarathon.common.ValidationException
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class RegisterValidatorTest {

    private val valid = RegisterCommand("anna@example.com", "motdepasse1", "Anna")

    private fun fields(command: RegisterCommand) =
        assertFailsWith<ValidationException> { RegisterValidator.validate(command) }.details.map { it.field }.distinct()

    @Test
    fun `accepte une inscription valide`() = RegisterValidator.validate(valid)

    @Test
    fun `refuse un email invalide`() = assertEquals(listOf("email"), fields(valid.copy(email = "anna@")))

    @Test
    fun `refuse un mot de passe trop court`() = assertEquals(listOf("password"), fields(valid.copy(password = "ab1")))

    @Test
    fun `refuse un mot de passe sans chiffre`() =
        assertEquals(listOf("password"), fields(valid.copy(password = "motdepasse")))

    @Test
    fun `refuse un mot de passe de plus de 72 octets`() =
        assertEquals(listOf("password"), fields(valid.copy(password = "a1".repeat(37))))

    @Test
    fun `refuse un displayName vide ou trop long`() {
        assertEquals(listOf("displayName"), fields(valid.copy(displayName = "")))
        assertEquals(listOf("displayName"), fields(valid.copy(displayName = "a".repeat(51))))
    }
}
