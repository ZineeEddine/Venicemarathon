package com.venicemarathon.run.mapper

import com.venicemarathon.com.venicemarathon.common.FieldError
import com.venicemarathon.com.venicemarathon.common.ValidationException

import java.time.OffsetDateTime
import java.time.Instant
import java.time.temporal.ChronoUnit

/** Date ISO-8601 avec fuseau, ex. 2026-01-15T10:00:00Z ou 2026-01-15T11:00:00+01:00. */
fun String.toInstant(field: String): Instant = try {
    OffsetDateTime.parse(this).toInstant().truncatedTo(ChronoUnit.MICROS)
} catch (e: java.time.format.DateTimeParseException) {
    throw ValidationException(listOf(FieldError(field, "Date ISO-8601 attendue")))
}

fun String?.toInstantOrNull(): Instant? = if (this.isNullOrBlank()) null else try {
    OffsetDateTime.parse(this).toInstant().truncatedTo(ChronoUnit.MICROS)
} catch (e: Exception) {
    null
}
