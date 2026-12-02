package com.venicemarathon

import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Endpoints de supervision (publics, sans authentification) :
 *  - GET /health/up    -> 200 : le process tourne (liveness)
 *  - GET /health/ready -> 200 si l'API est prête, 503 sinon (readiness)
 *  - GET /health/down  -> 503 : simule une API indisponible
 *
 * Plus tard, /health/ready vérifiera aussi la connexion à la base de données.
 */
fun Application.configureHealth() {
    val ready = AtomicBoolean(false)

    monitor.subscribe(ApplicationStarted) {
        ready.set(true)
        log.info("Venicemarathon API is ready")
    }
    monitor.subscribe(ApplicationStopping) {
        ready.set(false)
        log.info("Venicemarathon API is stopping")
    }

    routing {
        route("/health") {
            get("/up") {
                call.respondText("""{"status":"UP"}""", ContentType.Application.Json)
            }
            get("/ready") {
                if (ready.get()) {
                    call.respondText("""{"status":"READY"}""", ContentType.Application.Json)
                } else {
                    call.respondText(
                        """{"status":"NOT_READY"}""",
                        ContentType.Application.Json,
                        HttpStatusCode.ServiceUnavailable,
                    )
                }
            }
            get("/down") {
                call.respondText(
                    """{"status":"DOWN"}""",
                    ContentType.Application.Json,
                    HttpStatusCode.ServiceUnavailable,
                )
            }
        }
    }
}
