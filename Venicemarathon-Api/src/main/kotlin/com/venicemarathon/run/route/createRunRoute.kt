package com.venicemarathon.run.route

import com.venicemarathon.com.venicemarathon.auth.security.authPrincipal
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import com.venicemarathon.run.dto.request.CreateRunRequest
import com.venicemarathon.run.dto.response.RunResponse
import com.venicemarathon.run.mapper.toCommand
import com.venicemarathon.run.mapper.toResponse
import com.venicemarathon.run.service.CreateRunService
import io.github.smiley4.ktoropenapi.post
import io.ktor.http.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** POST /runs */
fun Route.createRunRoute(service: CreateRunService) {
    post({
        tags("Runs")
        summary = "Enregistrer une course terminée"
        description = "Sauvegarde la session en une fois. Dates en ISO-8601 avec fuseau. durationS en secondes, caloriesKcal optionnel. La vitesse moyenne est calculée par l'API."
        securitySchemeNames = listOf("bearerAuth")
        request { body<CreateRunRequest>() }
        response {
            HttpStatusCode.Created to { description = "Course enregistrée"; body<RunResponse>() }
            HttpStatusCode.BadRequest to { description = "Validation échouée (VALIDATION_ERROR)"; body<ErrorResponse>() }
            HttpStatusCode.Unauthorized to { description = "Token manquant ou invalide"; body<ErrorResponse>() }
        }
    }) {
        val command = call.receive<CreateRunRequest>().toCommand(call.authPrincipal().userId)
        call.respond(HttpStatusCode.Created, service.create(command).toResponse())
    }
}