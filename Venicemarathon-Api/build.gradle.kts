plugins {
    kotlin("jvm") version "2.1.21"
    kotlin("plugin.serialization") version "2.1.21"
    id("io.ktor.plugin") version "3.1.3"

    id("com.gradleup.shadow") version "8.3.7"
}

group = "com.venicemarathon"
version = "1.0.0"

application {
    mainClass.set("com.venicemarathon.com.venicemarathon.ApplicationKt")
}

repositories {
    mavenCentral()
}

val exposedVersion = "0.61.0"

dependencies {
    // Ktor BOM : version commune de Ktor
    implementation(platform("io.ktor:ktor-bom:3.1.3"))

    // Ktor
    implementation("io.ktor:ktor-server-core")
    implementation("io.ktor:ktor-server-netty")
    implementation("io.ktor:ktor-server-config-yaml")
    implementation("io.ktor:ktor-server-call-logging")
    implementation("io.ktor:ktor-server-content-negotiation")
    implementation("io.ktor:ktor-serialization-kotlinx-json")
    implementation("io.ktor:ktor-server-status-pages")
    implementation("io.ktor:ktor-server-auth")
    implementation("io.ktor:ktor-server-auth-jwt")
    implementation("io.github.smiley4:ktor-openapi:5.0.2")
    implementation("io.github.smiley4:ktor-swagger-ui:5.0.2")
    // Exposed
    implementation("org.jetbrains.exposed:exposed-core:$exposedVersion")
    implementation("org.jetbrains.exposed:exposed-jdbc:$exposedVersion")
    implementation("org.jetbrains.exposed:exposed-java-time:$exposedVersion")

    // Database
    implementation("com.zaxxer:HikariCP:6.3.0")
    implementation("org.postgresql:postgresql:42.7.7")

    // Security
    implementation("at.favre.lib:bcrypt:0.10.2")

    // Logging
    implementation("ch.qos.logback:logback-classic:1.5.18")

    // Tests
    testImplementation("io.ktor:ktor-server-test-host")
    testImplementation(kotlin("test"))
}

kotlin {
    jvmToolchain(21)
}

// charge-env : variables lues dans ../launch puis .env
tasks.named<JavaExec>("run") {
    val pattern = Regex("""(DATABASE_URL|DATABASE_USER|DATABASE_PASSWORD|JWT_SECRET)=("[^"]*"|'[^']*'|[^\s]+)""")
    val found = mutableMapOf<String, String>()
    listOf(file("../launch"), file(".env")).filter { it.isFile }.forEach { source ->
        source.readLines().filterNot { it.trim().startsWith("#") }.forEach { line ->
            pattern.findAll(line).forEach { m ->
                val value = m.groupValues[2].removeSurrounding("\"").removeSurrounding("'")
                if (value.isNotEmpty()) found.putIfAbsent(m.groupValues[1], value)
            }
        }
    }
    found.forEach { (key, value) -> environment(key, value) }
    println("Variables chargées : " + found.keys)
}
