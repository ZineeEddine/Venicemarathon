package com.venicemarathon.com.venicemarathon.auth.di

import com.venicemarathon.com.venicemarathon.auth.repository.ExposedPasswordResetTokenRepository
import com.venicemarathon.com.venicemarathon.auth.repository.ExposedSessionRepository
import com.venicemarathon.com.venicemarathon.auth.repository.ExposedUserRepository
import com.venicemarathon.com.venicemarathon.auth.security.BcryptPasswordHasher
import com.venicemarathon.com.venicemarathon.auth.security.JwtConfig
import com.venicemarathon.com.venicemarathon.auth.security.JwtTokenService
import com.venicemarathon.com.venicemarathon.auth.service.ChangePasswordService
import com.venicemarathon.com.venicemarathon.auth.service.ForgotPasswordService
import com.venicemarathon.com.venicemarathon.auth.service.LoggingResetMailSender
import com.venicemarathon.com.venicemarathon.auth.service.LoginService
import com.venicemarathon.com.venicemarathon.auth.service.LogoutService
import com.venicemarathon.com.venicemarathon.auth.service.RegisterService
import com.venicemarathon.com.venicemarathon.auth.service.ResetPasswordService
import com.venicemarathon.com.venicemarathon.auth.service.SessionValidationService
import java.time.Clock

/** Injection de dépendances manuelle de la partie Auth. */
class AuthDependencies(val jwtConfig: JwtConfig, clock: Clock = Clock.systemUTC()) {
    private val users = ExposedUserRepository()
    private val sessions = ExposedSessionRepository()
    private val resetTokens = ExposedPasswordResetTokenRepository()
    private val mailSender = LoggingResetMailSender()
    private val hasher = BcryptPasswordHasher()
    private val tokens = JwtTokenService(jwtConfig)

    val registerService = RegisterService(users, hasher, clock)
    val sessionValidationService = SessionValidationService(sessions, clock)
    val logoutService = LogoutService(sessions, clock)
    val changePasswordService = ChangePasswordService(users, sessions, hasher, clock)
    val forgotPasswordService = ForgotPasswordService(users, resetTokens, mailSender, clock)
    val resetPasswordService = ResetPasswordService(users, sessions, resetTokens, hasher, clock)
    val loginService = LoginService(users, sessions, hasher, tokens, clock)
}
