package com.venicemarathon.com.venicemarathon

import com.venicemarathon.com.venicemarathon.auth.di.configureAuth
import com.venicemarathon.com.venicemarathon.database.configureDatabase
import com.venicemarathon.run.di.configureRuns
import io.ktor.server.application.*
import io.ktor.server.netty.EngineMain

fun main(args: Array<String>) {
    EngineMain.main(args)
}

fun Application.module() {
    configureMonitoring()
    configureSerialization()
    configureErrorHandling()
    configureDatabase()
    configureHealth()
    configureSwagger()
    configureAuth()
    configureRuns()
}