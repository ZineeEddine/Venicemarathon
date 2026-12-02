package com.venicemarathon.com.venicemarathon.common

import kotlinx.serialization.Serializable

@Serializable
data class FieldError(val field: String, val message: String)

class ValidationScope {
    val errors = mutableListOf<FieldError>()

    fun check(condition: Boolean, field: String, message: String) {
        if (!condition) errors += FieldError(field, message)
    }
}

/** Collecte toutes les erreurs puis lève une [ValidationException] s'il y en a. */
fun validate(block: ValidationScope.() -> Unit) {
    val scope = ValidationScope().apply(block)
    if (scope.errors.isNotEmpty()) throw ValidationException(scope.errors)
}
