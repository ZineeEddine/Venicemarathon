package com.venicemarathon.run.di

import com.venicemarathon.com.venicemarathon.auth.security.AUTH_JWT
import com.venicemarathon.run.route.createRunRoute
import com.venicemarathon.run.route.deleteRunRoute
import com.venicemarathon.run.route.getRunsRoute
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.routing.*

fun Application.configureRuns() {
    val deps = RunDependencies()

    routing {
        authenticate(AUTH_JWT) {
            route("/runs") {
                createRunRoute(deps.createRunService)
                getRunsRoute(deps.getRunsService)
                deleteRunRoute(deps.deleteRunService)
            }
        }
    }
}