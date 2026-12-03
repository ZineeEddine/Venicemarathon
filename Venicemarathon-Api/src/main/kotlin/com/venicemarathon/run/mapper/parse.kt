package com.venicemarathon.run.mapper

import com.venicemarathon.com.venicemarathon.common.FieldError
import com.venicemarathon.com.venicemarathon.common.ValidationException
import com.venicemarathon.run.domain.ListRunsQuery
import com.venicemarathon.run.domain.Run
import com.venicemarathon.run.dto.response.RunListResponse
import java.util.UUID

private fun <T> String.parse(field: String, convert: (String) -> T?): T =
    convert(this) ?: throw ValidationException(listOf(FieldError(field, "Nombre entier attendu")))

/** Paramètres ?limit=&offset= */
fun listRunsQuery(userId: UUID, limit: String?, offset: String?) = ListRunsQuery(
    userId = userId,
    limit = limit?.parse("limit", String::toIntOrNull) ?: 20,
    offset = offset?.parse("offset", String::toLongOrNull) ?: 0,
)

fun List<Run>.toResponse(query: ListRunsQuery) = RunListResponse(map { it.toDto() }, query.limit, query.offset)