package com.venicemarathon.run.validator

import com.venicemarathon.com.venicemarathon.common.validate
import com.venicemarathon.run.domain.ListRunsQuery

object ListRunsValidator {
    fun validate(query: ListRunsQuery) = validate {
        check(query.limit in 1..100, "limit", "Entre 1 et 100")
        check(query.offset >= 0, "offset", "Doit être positif")
    }
}
