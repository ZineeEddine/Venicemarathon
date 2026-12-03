package com.venicemarathon.auth.fake

import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession
import com.venicemarathon.com.venicemarathon.auth.security.TokenService

class FakeTokenService : TokenService {
    override fun issue(session: AuthSession) = "token:${session.id}"
}
