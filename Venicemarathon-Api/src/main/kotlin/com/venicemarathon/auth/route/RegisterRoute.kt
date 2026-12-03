package com.venicemarathon.com.venicemarathon.auth.route

import com.venicemarathon.com.venicemarathon.auth.dto.request.RegisterRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.RegisterResponse
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import com.venicemarathon.com.venicemarathon.auth.mapper.toRegisterResponse
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.*

/** POST /auth/register */
fun Route.registerRoute(service: RegisterService) {
    post("/register", {
        tags("Auth")
        summary = "Inscription"
        description = "Crée un compte. Mot de passe : 8 caractères min, au moins une lettre et un chiffre, 72 octets max. Nom affiché : 50 caractères max."
        request { body<RegisterRequest>() }
        response {
            HttpStatusCode.Created to { description = "Compte créé"; body<RegisterResponse>() }
            HttpStatusCode.BadRequest to { description = "Validation échouée (VALIDATION_ERROR)"; body<ErrorResponse>() }
            HttpStatusCode.Conflict to { description = "Email déjà utilisé (EMAIL_ALREADY_USED)"; body<ErrorResponse>() }
        }
    }) {
        val user = service.register(call.receive<RegisterRequest>().toCommand())
        call.respond(HttpStatusCode.Created, user.toRegisterResponse())
    }
}