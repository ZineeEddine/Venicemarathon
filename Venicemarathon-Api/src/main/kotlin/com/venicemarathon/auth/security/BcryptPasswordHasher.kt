package com.venicemarathon.com.venicemarathon.auth.security

import at.favre.lib.crypto.bcrypt.BCrypt

class BcryptPasswordHasher(private val cost: Int = 12) : PasswordHasher {
    override fun hash(password: String): String =
        BCrypt.withDefaults().hashToString(cost, password.toCharArray())

    override fun verify(password: String, hash: String): Boolean =
        BCrypt.verifyer().verify(password.toCharArray(), hash).verified
}
