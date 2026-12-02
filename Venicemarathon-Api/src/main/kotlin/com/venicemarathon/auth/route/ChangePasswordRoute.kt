package com.venicemarathon.com.venicemarathon.auth.route

import com.venicemarathon.com.venicemarathon.auth.dto.request.ChangePasswordRequest
import com.venicemarathon.com.venicemarathon.auth.dto.response.MessageResponse
import com.venicemarathon.com.venicemarathon.auth.mapper.toCommand
import com.venicemarathon.com.venicemarathon.auth.security.authPrincipal
import com.venicemarathon.com.venicemarathon.auth.service.ChangePasswordService
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.request.receive
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** POST /auth/change-password (authentifié) */
fun Route.changePasswordRoute(service: ChangePasswordService) {
    post("/change-password", {
        tags("Auth")
        summary = "Changer le mot de passe"
        description = "Les autres appareils sont déconnectés, la session courante reste ouverte."
        securitySchemeNames = listOf("bearerAuth")
        request { body<ChangePasswordRequest>() }
        response {
            HttpStatusCode.OK to { description = "Mot de passe modifié"; body<MessageResponse>() }
            HttpStatusCode.BadRequest to { description = "Validation échouée ou mot de passe actuel incorrect (WRONG_CURRENT_PASSWORD)"; body<ErrorResponse>() }
            HttpStatusCode.Unauthorized to { description = "Token manquant ou invalide"; body<ErrorResponse>() }
        }
    }) {
        val command = call.receive<ChangePasswordRequest>().toCommand(call.authPrincipal())
        service.changePassword(command)
        call.respond(MessageResponse("Mot de passe modifié"))
    }
}