package com.venicemarathon.run.mapper

import com.venicemarathon.com.venicemarathon.common.ValidationException

import java.util.UUID
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class RunQueryMapperTest {

    @Test
    fun `lit la pagination avec des valeurs par defaut`() {
        val query = listRunsQuery(UUID.randomUUID(), "5", null)
        assertEquals(5, query.limit)
        assertEquals(0L, query.offset)
    }

    @Test
    fun `refuse un parametre non numerique`() {
        assertFailsWith<ValidationException> { listRunsQuery(UUID.randomUUID(), "abc", null) }
    }
}
