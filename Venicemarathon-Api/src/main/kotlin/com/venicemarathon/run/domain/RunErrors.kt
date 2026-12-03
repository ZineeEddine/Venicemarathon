package com.venicemarathon.run.domain

import com.venicemarathon.com.venicemarathon.common.ApiException

/** Aussi utilisée pour la course d'un autre utilisateur : on ne révèle pas son existence. */
class RunNotFoundException : ApiException(404, "RUN_NOT_FOUND", "Course introuvable")