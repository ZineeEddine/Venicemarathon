package com.venicemarathon.run.mapper

import com.venicemarathon.com.venicemarathon.common.FieldError
import com.venicemarathon.com.venicemarathon.common.ValidationException

 private fun <T> String.parse(field: String, convert: (String) -> T?): T =
    convert(this) ?: throw ValidationException(listOf(FieldError(field, "Nombre entier attendu")))

