package com.venicemarathon.run.route

import com.venicemarathon.com.venicemarathon.auth.security.authPrincipal
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import com.venicemarathon.run.domain.DeleteRunCommand
import com.venicemarathon.run.mapper.toRunId
import com.venicemarathon.run.service.DeleteRunService
import io.github.smiley4.ktoropenapi.delete
import io.ktor.http.*
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** DELETE /runs/{id} */
fun Route.deleteRunRoute(service: DeleteRunService) {
    delete("/{id}", {
        tags("Runs")
        summary = "Supprimer une course"
        description = "Supprime la course et tous ses points GPS."
        securitySchemeNames = listOf("bearerAuth")
        request { pathParameter<String>("id") { description = "UUID de la course" } }
        response {
            HttpStatusCode.NoContent to { description = "Supprimée" }
            HttpStatusCode.NotFound to { description = "Course introuvable (RUN_NOT_FOUND)"; body<ErrorResponse>() }
            HttpStatusCode.Unauthorized to { description = "Token manquant ou invalide"; body<ErrorResponse>() }
        }
    }) {
        service.delete(DeleteRunCommand(call.authPrincipal().userId, call.parameters["id"].toRunId()))
        call.respond(HttpStatusCode.NoContent)
    }
}