package com.venicemarathon.auth.fake

import java.time.Clock
import java.time.Instant
import java.time.ZoneOffset

val NOW: Instant = Instant.parse("2026-01-15T10:00:00Z")
val fixedClock: Clock = Clock.fixed(NOW, ZoneOffset.UTC)
