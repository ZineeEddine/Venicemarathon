package com.venicemarathon.com.venicemarathon.auth.route

import com.venicemarathon.com.venicemarathon.auth.dto.request.ForgotPasswordRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.MessageResponse
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import com.venicemarathon.com.venicemarathon.auth.service.ForgotPasswordService
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.*

/** POST /auth/forgot-password */
fun Route.forgotPasswordRoute(service: ForgotPasswordService) {
    post("/forgot-password", {
        tags("Auth")
        summary = "Mot de passe oublié"
        description = "Envoie un lien de réinitialisation (valable 1h). Répond toujours 202, que le compte existe ou non."
        request { body<ForgotPasswordRequest>() }
        response {
            HttpStatusCode.Accepted to { description = "Demande prise en compte"; body<MessageResponse>() }
            HttpStatusCode.BadRequest to { description = "Email invalide"; body<ErrorResponse>() }
        }
    }) {
        service.forgotPassword(call.receive<ForgotPasswordRequest>().toCommand())
        call.respond(HttpStatusCode.Accepted, MessageResponse("Si un compte existe, un email a été envoyé"))
    }
}