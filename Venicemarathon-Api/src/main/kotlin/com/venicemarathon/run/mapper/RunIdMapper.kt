package com.venicemarathon.run.mapper

import com.venicemarathon.run.domain.RunNotFoundException
import java.util.UUID

fun String?.toRunId(): UUID =
    runCatching { UUID.fromString(this) }.getOrElse { throw RunNotFoundException() }
