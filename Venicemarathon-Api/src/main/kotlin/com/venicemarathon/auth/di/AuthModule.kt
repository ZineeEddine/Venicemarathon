package com.venicemarathon.com.venicemarathon.auth.di

import com.venicemarathon.com.venicemarathon.auth.route.changePasswordRoute
import com.venicemarathon.com.venicemarathon.auth.route.forgotPasswordRoute
import com.venicemarathon.com.venicemarathon.auth.route.loginRoute
import com.venicemarathon.com.venicemarathon.auth.route.logoutRoute
import com.venicemarathon.com.venicemarathon.auth.route.registerRoute
import com.venicemarathon.com.venicemarathon.auth.route.resetPasswordRoute
import com.venicemarathon.com.venicemarathon.auth.security.AUTH_JWT
import com.venicemarathon.com.venicemarathon.auth.security.JwtConfig
import com.venicemarathon.com.venicemarathon.auth.security.configureJwtAuthentication
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.routing.*
import java.util.UUID

fun Application.configureAuth() {
    val deps = AuthDependencies(jwtConfig())
    configureJwtAuthentication(deps.jwtConfig, deps.sessionValidationService)

    routing {
        route("/auth") {
            registerRoute(deps.registerService)
            loginRoute(deps.loginService)
            forgotPasswordRoute(deps.forgotPasswordService)
            resetPasswordRoute(deps.resetPasswordService)

            authenticate(AUTH_JWT) {
                logoutRoute(deps.logoutService)
                changePasswordRoute(deps.changePasswordService)
            }
        }
    }
}

private fun Application.jwtConfig(): JwtConfig {
    val secret = System.getenv("JWT_SECRET")?.takeIf { it.length >= 32 } ?: run {
        log.warn("JWT_SECRET absent ou < 32 caractères : secret aléatoire, les tokens expireront au redémarrage")
        UUID.randomUUID().toString() + UUID.randomUUID().toString()
    }
    return JwtConfig(secret)
}
