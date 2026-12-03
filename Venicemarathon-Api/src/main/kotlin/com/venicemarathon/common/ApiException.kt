package com.venicemarathon.com.venicemarathon.common

/** Erreurs métier. Le statut HTTP est un simple entier pour garder cette couche sans dépendance Ktor. */
open class ApiException(
    val status: Int,
    val code: String,
    override val message: String,
    val details: List<FieldError> = emptyList(),
) : RuntimeException(message)

class ValidationException(errors: List<FieldError>) :
    ApiException(400, "VALIDATION_ERROR", "Requête invalide", errors)
