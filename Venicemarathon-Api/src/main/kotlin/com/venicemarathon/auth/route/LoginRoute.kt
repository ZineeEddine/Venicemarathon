package com.venicemarathon.com.venicemarathon.auth.route

import com.venicemarathon.com.venicemarathon.auth.dto.request.LoginRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.LoginResponse
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import com.venicemarathon.com.venicemarathon.auth.mapper.toResponse
import com.venicemarathon.com.venicemarathon.auth.service.LoginService
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.plugins.*
import io.ktor.server.request.receive
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** POST /auth/login */
fun Route.loginRoute(service: LoginService) {
    post("/login", {
        tags("Auth")
        summary = "Connexion"
        description = "Retourne un JWT (valable 30 jours) à envoyer ensuite dans l'en-tête Authorization: Bearer <token>."
        request { body<LoginRequest>() }
        response {
            HttpStatusCode.OK to { description = "Connecté"; body<LoginResponse>() }
            HttpStatusCode.BadRequest to { description = "Validation échouée"; body<ErrorResponse>() }
            HttpStatusCode.Unauthorized to { description = "Email ou mot de passe incorrect (INVALID_CREDENTIALS)"; body<ErrorResponse>() }
        }
    }) {
        val command = call.receive<LoginRequest>().toCommand(
            userAgent = call.request.headers[HttpHeaders.UserAgent],
            remoteAddress = call.request.origin.remoteAddress,
        )
        call.respond(service.login(command).toResponse())
    }
}