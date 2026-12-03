package com.venicemarathon.com.venicemarathon.auth.mapper

/** Le driver JDBC compare un paramètre VARCHAR à un CITEXT en tenant compte de la casse : on normalise. */
fun String.normalizeEmail(): String = trim().lowercase()
