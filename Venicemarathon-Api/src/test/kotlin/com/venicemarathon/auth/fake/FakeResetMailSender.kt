package com.venicemarathon.auth.fake

import com.venicemarathon.com.venicemarathon.auth.service.ResetMailSender

class FakeResetMailSender : ResetMailSender {
    val sent = mutableListOf<Pair<String, String>>()

    override suspend fun send(email: String, token: String) {
        sent += email to token
    }
}
