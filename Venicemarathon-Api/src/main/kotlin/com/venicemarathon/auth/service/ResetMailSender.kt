package com.venicemarathon.com.venicemarathon.auth.service

import org.slf4j.LoggerFactory

interface ResetMailSender {
    suspend fun send(email: String, token: String)
}

/** DÉVELOPPEMENT UNIQUEMENT : écrit le token dans les logs. À remplacer par un vrai envoi (SMTP, Resend...). */
class LoggingResetMailSender : ResetMailSender {
    private val log = LoggerFactory.getLogger(LoggingResetMailSender::class.java)

    override suspend fun send(email: String, token: String) {
        log.warn("[DEV] Token de réinitialisation pour {} : {}", email, token)
    }
}
