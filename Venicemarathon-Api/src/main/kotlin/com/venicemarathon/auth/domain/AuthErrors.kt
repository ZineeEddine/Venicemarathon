package com.venicemarathon.com.venicemarathon.auth.domain

import com.venicemarathon.com.venicemarathon.common.ApiException

class EmailAlreadyUsedException : ApiException(409, "EMAIL_ALREADY_USED", "Cet email est déjà utilisé")

class InvalidCredentialsException : ApiException(401, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect")

class UnauthorizedException : ApiException(401, "UNAUTHORIZED", "Authentification requise")

class WrongCurrentPasswordException : ApiException(400, "WRONG_CURRENT_PASSWORD", "Mot de passe actuel incorrect")

class InvalidResetTokenException : ApiException(400, "INVALID_RESET_TOKEN", "Lien de réinitialisation invalide ou expiré")
