package com.venicemarathon.auth.fake


import com.venicemarathon.com.venicemarathon.auth.security.PasswordHasher

class FakePasswordHasher : PasswordHasher {
    override fun hash(password: String) = "hashed:$password"
    override fun verify(password: String, hash: String) = hash == hash(password)
}
