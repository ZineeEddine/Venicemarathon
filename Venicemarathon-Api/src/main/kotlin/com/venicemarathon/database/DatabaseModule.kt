
package com.venicemarathon.com.venicemarathon.database

import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import io.ktor.server.application.*
import org.jetbrains.exposed.sql.Database

fun Application.configureDatabase() {

    val databaseUrl = System.getenv("DATABASE_URL")
        ?: error("DATABASE_URL environment variable is missing")

    val databaseUser = System.getenv("DATABASE_USER")
        ?: error("DATABASE_USER environment variable is missing")

    val databasePassword = System.getenv("DATABASE_PASSWORD")
        ?: error("DATABASE_PASSWORD environment variable is missing")

    val dataSource = HikariDataSource(
        HikariConfig().apply {
            jdbcUrl = databaseUrl
            username = databaseUser
            password = databasePassword

            maximumPoolSize = 5
            minimumIdle = 0

            initializationFailTimeout = -1
            connectionTimeout = 10_000
            validationTimeout = 5_000
        }
    )

    Database.connect(dataSource)

    monitor.subscribe(ApplicationStopped) {
        dataSource.close()
    }
}
