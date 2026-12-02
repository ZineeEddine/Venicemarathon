package com.venicemarathon.common

import com.venicemarathon.com.venicemarathon.common.ValidationException
import com.venicemarathon.com.venicemarathon.common.validate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class ValidationTest {

    @Test
    fun `ne leve rien quand tout est valide`() {
        validate { check(true, "a", "x") }
    }

    @Test
    fun `collecte toutes les erreurs`() {
        val error = assertFailsWith<ValidationException> {
            validate {
                check(false, "email", "invalide")
                check(false, "password", "trop court")
            }
        }
        assertEquals(400, error.status)
        assertEquals(listOf("email", "password"), error.details.map { it.field })
    }
}
