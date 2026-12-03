package com.venicemarathon.com.venicemarathon.auth.validator

import com.venicemarathon.com.venicemarathon.common.ValidationScope

private val EMAIL_REGEX = Regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")

fun ValidationScope.email(value: String, field: String = "email") {
    check(value.length <= 254 && EMAIL_REGEX.matches(value), field, "Email invalide")
}

/** Règle pour un NOUVEAU mot de passe. bcrypt ignore tout au-delà de 72 octets. */
fun ValidationScope.newPassword(value: String, field: String = "password") {
    check(value.length >= 8, field, "8 caractères minimum")
    check(value.toByteArray().size <= 72, field, "72 octets maximum")
    check(value.any { it.isLetter() } && value.any { it.isDigit() }, field, "Au moins une lettre et un chiffre")
}
