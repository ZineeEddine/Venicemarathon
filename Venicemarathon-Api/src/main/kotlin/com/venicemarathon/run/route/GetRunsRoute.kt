package com.venicemarathon.run.route

import com.venicemarathon.com.venicemarathon.auth.security.authPrincipal
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import com.venicemarathon.run.dto.response.RunDetailsResponse
import com.venicemarathon.run.dto.response.RunListResponse
import com.venicemarathon.run.mapper.listRunsQuery
import com.venicemarathon.run.mapper.toDetailsResponse
import com.venicemarathon.run.mapper.toResponse
import com.venicemarathon.run.mapper.toRunId
import com.venicemarathon.run.service.GetRunsService
import io.github.smiley4.ktoropenapi.get
import io.ktor.http.*
import io.ktor.server.response.*
import io.ktor.server.routing.*

/** GET /runs et GET /runs/{id} */
fun Route.getRunsRoute(service: GetRunsService) {
    get({
        tags("Runs")
        summary = "Lister mes courses"
        description = "Les plus récentes d'abord. limit : 1 à 100 (défaut 20). offset : défaut 0."
        securitySchemeNames = listOf("bearerAuth")
        request {
            queryParameter<Int>("limit") { description = "Entre 1 et 100"; required = false }
            queryParameter<Long>("offset") { description = "Décalage, >= 0"; required = false }
        }
        response {
            HttpStatusCode.OK to { description = "Liste"; body<RunListResponse>() }
            HttpStatusCode.BadRequest to { description = "limit/offset invalide"; body<ErrorResponse>() }
            HttpStatusCode.Unauthorized to { description = "Token manquant ou invalide"; body<ErrorResponse>() }
        }
    }) {
        val query = listRunsQuery(
            call.authPrincipal().userId,
            call.request.queryParameters["limit"],
            call.request.queryParameters["offset"],
        )
        call.respond(service.list(query).toResponse(query))
    }

    get("/{id}", {
        tags("Runs")
        summary = "Détail d'une course"
        securitySchemeNames = listOf("bearerAuth")
        request { pathParameter<String>("id") { description = "UUID de la course" } }
        response {
            HttpStatusCode.OK to { description = "Course avec ses points GPS"; body<RunDetailsResponse>() }
            HttpStatusCode.NotFound to { description = "Course introuvable (RUN_NOT_FOUND)"; body<ErrorResponse>() }
            HttpStatusCode.Unauthorized to { description = "Token manquant ou invalide"; body<ErrorResponse>() }
        }
    }) {
        val runId = call.parameters["id"].toRunId()
        val userId = call.authPrincipal().userId
        val run = service.get(runId, userId)
        val points = service.getPoints(runId)
        call.respond(run.toDetailsResponse(points))
    }
}
