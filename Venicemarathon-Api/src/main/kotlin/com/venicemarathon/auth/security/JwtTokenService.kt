package com.venicemarathon.com.venicemarathon.auth.security

import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession

class JwtTokenService(private val config: JwtConfig) : TokenService {
    override fun issue(session: AuthSession): String = JWT.create()
        .withIssuer(config.issuer)
        .withAudience(config.audience)
        .withSubject(session.userId.toString())
        .withClaim("sid", session.id.toString())
        .withIssuedAt(session.createdAt)
        .withExpiresAt(session.expiresAt)
        .sign(Algorithm.HMAC256(config.secret))
}
