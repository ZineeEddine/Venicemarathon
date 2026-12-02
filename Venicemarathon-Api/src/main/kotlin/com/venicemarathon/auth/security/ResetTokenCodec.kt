package com.venicemarathon.com.venicemarathon.auth.security

import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64

/** Seul le hash est stocké en base ; le token brut ne part que par mail. */
object ResetTokenCodec {
    private val random = SecureRandom()

    fun generate(): String {
        val bytes = ByteArray(32).also(random::nextBytes)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    }

    fun hash(token: String): String =
        MessageDigest.getInstance("SHA-256").digest(token.toByteArray())
            .joinToString("") { "%02x".format(it) }
}
