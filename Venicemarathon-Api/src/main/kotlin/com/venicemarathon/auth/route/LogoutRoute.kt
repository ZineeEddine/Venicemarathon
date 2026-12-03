package com.venicemarathon.com.venicemarathon.auth.route

import com.venicemarathon.com.venicemarathon.auth.dto.response.MessageResponse
import com.venicemarathon.com.venicemarathon.auth.security.authPrincipal
import com.venicemarathon.com.venicemarathon.auth.service.LogoutService
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** POST /auth/logout (authentifié) */
fun Route.logoutRoute(service: LogoutService) {
    post("/logout", {
        tags("Auth")
        summary = "Déconnexion"
        description = "Révoque la session courante (le JWT devient inutilisable)."
        securitySchemeNames = listOf("bearerAuth")
        response {
            HttpStatusCode.OK to { description = "Déconnecté"; body<MessageResponse>() }
            HttpStatusCode.Unauthorized to { description = "Token manquant ou invalide"; body<ErrorResponse>() }
        }
    }) {
        service.logout(call.authPrincipal())
        call.respond(MessageResponse("Déconnecté"))
    }
}