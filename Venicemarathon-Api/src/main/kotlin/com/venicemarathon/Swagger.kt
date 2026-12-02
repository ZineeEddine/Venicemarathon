package com.venicemarathon.com.venicemarathon

import io.github.smiley4.ktoropenapi.OpenApi
import io.github.smiley4.ktoropenapi.config.AuthScheme
import io.github.smiley4.ktoropenapi.config.AuthType
import io.github.smiley4.ktoropenapi.openApi
import io.github.smiley4.ktorswaggerui.swaggerUI
import io.ktor.server.application.*
import io.ktor.server.routing.*

fun Application.configureSwagger() {
    install(OpenApi) {
        info {
            title = "Venicemarathon API"
            version = "1.0.0"
            description = "API Backend - Venice Marathon"
        }
        security {
            securityScheme("bearerAuth") {
                type = AuthType.HTTP
                scheme = AuthScheme.BEARER
                bearerFormat = "JWT"
            }
        }
    }

    routing {
        route("api.json") { openApi() }
        route("swagger") { swaggerUI("/api.json") }
    }
}