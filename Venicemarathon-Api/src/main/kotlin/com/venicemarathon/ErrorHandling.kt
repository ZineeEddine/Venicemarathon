package com.venicemarathon.com.venicemarathon

import com.venicemarathon.com.venicemarathon.common.ApiException
import com.venicemarathon.com.venicemarathon.common.ErrorResponse
import com.venicemarathon.com.venicemarathon.common.toResponse
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.*
import io.ktor.server.plugins.statuspages.*
import io.ktor.server.response.*

fun Application.configureErrorHandling() {
    install(StatusPages) {
        exception<ApiException> { call, cause ->
            call.respond(HttpStatusCode.fromValue(cause.status), cause.toResponse())
        }
        exception<BadRequestException> { call, cause ->
            call.application.log.warn("Requête invalide: ${cause.message}", cause)
            call.respond(HttpStatusCode.BadRequest, ErrorResponse("BAD_REQUEST", "Corps de requête invalide"))
        }
        exception<Throwable> { call, cause ->
            call.application.log.error("Erreur non gérée", cause)
            call.respond(HttpStatusCode.InternalServerError, ErrorResponse("INTERNAL_ERROR", "Erreur interne"))
        }
    }
}
