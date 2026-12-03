package com.venicemarathon.com.venicemarathon.auth.security

interface PasswordHasher {
    fun hash(password: String): String
    fun verify(password: String, hash: String): Boolean
}
