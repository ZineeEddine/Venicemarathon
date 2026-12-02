package com.venicemarathon.com.venicemarathon.auth.domain

import java.util.UUID

/** Utilisateur authentifié d'une requête. */
data class AuthPrincipal(val userId: UUID, val sessionId: UUID)
