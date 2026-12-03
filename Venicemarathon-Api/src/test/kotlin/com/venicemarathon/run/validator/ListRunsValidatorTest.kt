package com.venicemarathon.run.validator

 import com.venicemarathon.com.venicemarathon.common.ValidationException

import com.venicemarathon.run.domain.ListRunsQuery
import java.util.UUID
import kotlin.test.Test
import kotlin.test.assertFailsWith

class ListRunsValidatorTest {

    private val valid = ListRunsQuery(UUID.randomUUID())

    @Test
    fun `accepte les valeurs par defaut`() = ListRunsValidator.validate(valid)

    @Test
    fun `refuse limit ou offset hors bornes`() {
        listOf(valid.copy(limit = 0), valid.copy(limit = 101), valid.copy(offset = -1)).forEach {
            assertFailsWith<ValidationException> { ListRunsValidator.validate(it) }
        }
    }
}
