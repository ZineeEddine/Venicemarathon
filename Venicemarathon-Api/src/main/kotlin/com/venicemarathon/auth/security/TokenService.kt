package com.venicemarathon.com.venicemarathon.auth.security

import com.venicemarathon.com.venicemarathon.auth.domain.AuthSession

interface TokenService {
    /** Le token porte l'id de la session (claim "sid") et expire avec elle. */
    fun issue(session: AuthSession): String
}
