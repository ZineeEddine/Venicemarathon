import { AppError, ErrorCode } from '../error/AppError';

/** Enveloppe de fetch : URL de base, JSON, token Bearer et timeout. */
export default class HttpClient {
  constructor({ baseUrl, timeoutMs, tokenProvider }) {
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
    this.tokenProvider = tokenProvider;
  }

  async request(method, path, { body, authenticated = false } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    if (authenticated) {
      const token = await this.tokenProvider();
      if (token) headers.Authorization = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      // Le corps est lu ici pour que le timeout couvre aussi sa réception.
      const text = await response.text();
      return { status: response.status, ok: response.ok, text };
    } catch (e) {
      if (controller.signal.aborted) {
        throw new AppError({ code: ErrorCode.TIMEOUT, message: 'Le serveur met trop de temps à répondre.' });
      }
      throw new AppError({ code: ErrorCode.NETWORK, message: `Impossible de joindre le serveur (${this.baseUrl}).` });
    } finally {
      clearTimeout(timer);
    }
  }
}
