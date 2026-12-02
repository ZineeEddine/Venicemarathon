package com.venicemarathon

import io.ktor.client.request.get
import io.ktor.client.statement.bodyAsText
import io.ktor.http.HttpStatusCode
import io.ktor.server.testing.testApplication
import kotlin.test.Test
import kotlin.test.assertEquals

class HealthTest {

    @Test
    fun `up returns 200 and UP`() = testApplication {
        configure()
        val response = client.get("/health/up")
        assertEquals(HttpStatusCode.OK, response.status)
        assertEquals("""{"status":"UP"}""", response.bodyAsText())
    }

    @Test
    fun `ready returns 200 once the application is started`() = testApplication {
        configure()
        val response = client.get("/health/ready")
        assertEquals(HttpStatusCode.OK, response.status)
        assertEquals("""{"status":"READY"}""", response.bodyAsText())
    }

    @Test
    fun `down returns 503 and DOWN`() = testApplication {
        configure()
        val response = client.get("/health/down")
        assertEquals(HttpStatusCode.ServiceUnavailable, response.status)
        assertEquals("""{"status":"DOWN"}""", response.bodyAsText())
    }

    @Test
    fun `swagger ui is served`() = testApplication {
        configure()
        assertEquals(HttpStatusCode.OK, client.get("/swagger").status)
    }
}
