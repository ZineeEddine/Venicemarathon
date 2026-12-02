package com.venicemarathon.com.venicemarathon.auth.security

import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import com.venicemarathon.com.venicemarathon.auth.domain.AuthPrincipal
import com.venicemarathon.com.venicemarathon.auth.domain.UnauthorizedException
import com.venicemarathon.com.venicemarathon.auth.mapper.principalFromClaims
import com.venicemarathon.com.venicemarathon.auth.service.SessionValidationService
import com.venicemarathon.com.venicemarathon.common.toResponse
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.jwt.*
import io.ktor.server.response.*
import io.ktor.server.response.respond

const val AUTH_JWT = "auth-jwt"

fun Application.configureJwtAuthentication(config: JwtConfig, validation: SessionValidationService) {
    install(Authentication) {
        jwt(AUTH_JWT) {
            verifier(
                JWT.require(Algorithm.HMAC256(config.secret))
                    .withIssuer(config.issuer)
                    .withAudience(config.audience)
                    .build(),
            )
            validate { credential ->
                principalFromClaims(credential.payload.subject, credential.payload.getClaim("sid").asString())
                    ?.takeIf { validation.isValid(it) }
            }
            challenge { _, _ ->
                call.respond(HttpStatusCode.Unauthorized, UnauthorizedException().toResponse())
            }
        }
    }
}

/** À utiliser uniquement dans un bloc authenticate(AUTH_JWT). */
fun ApplicationCall.authPrincipal(): AuthPrincipal = principal<AuthPrincipal>() ?: throw UnauthorizedException()
