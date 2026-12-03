package com.venicemarathon.com.venicemarathon.auth.route

import com.venicemarathon.com.venicemarathon.auth.dto.request.ResetPasswordRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.MessageResponse
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import com.venicemarathon.com.venicemarathon.auth.service.ResetPasswordService
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.request.receive
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** POST /auth/reset-password */
fun Route.resetPasswordRoute(service: ResetPasswordService) {
    post("/reset-password", {
        tags("Auth")
        summary = "Réinitialiser le mot de passe"
        description = "Utilise le token reçu par email. Toutes les sessions de l'utilisateur sont révoquées."
        request { body<ResetPasswordRequest>() }
        response {
            HttpStatusCode.OK to { description = "Mot de passe réinitialisé"; body<MessageResponse>() }
            HttpStatusCode.BadRequest to { description = "Validation échouée ou token invalide/expiré (INVALID_RESET_TOKEN)"; body<ErrorResponse>() }
        }
    }) {
        service.resetPassword(call.receive<ResetPasswordRequest>().toCommand())
        call.respond(MessageResponse("Mot de passe réinitialisé"))
    }
}