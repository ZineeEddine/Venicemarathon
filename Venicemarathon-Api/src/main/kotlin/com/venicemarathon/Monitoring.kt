package com.venicemarathon.com.venicemarathon

import io.ktor.server.application.*
import io.ktor.server.plugins.calllogging.*
import org.slf4j.event.Level

/** Affiche une ligne de log pour chaque requête HTTP (méthode, chemin, statut, durée). */
fun Application.configureMonitoring() {
    install(CallLogging) {
        level = Level.INFO
    }
}
