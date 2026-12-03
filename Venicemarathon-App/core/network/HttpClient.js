
import { AppError, ErrorCode } from '../error/AppError';

const SECRETS = ['password', 'currentPassword', 'newPassword', 'token'];

function log(...args) {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.log('[API]', ...args.filter((a) => a !== undefined));
  }
}

function mask(data) {
  if (!data || typeof data !== 'object') return data;

  return JSON.stringify(data, (key, value) =>
      SECRETS.includes(key) ? '***' : value
  );
}

function parse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export default class HttpClient {
  constructor({ baseUrl, timeoutMs, tokenProvider }) {
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
    this.tokenProvider = tokenProvider;
  }

  async request(method, path, { body, authenticated = false } = {}) {
    const headers = {
      Accept: 'application/json',
    };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (authenticated) {
      const token = await this.tokenProvider();

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(
        () => controller.abort(),
        this.timeoutMs
    );

    const url = `${this.baseUrl}${path}`;
    const start = Date.now();

    log(`--> ${method} ${url}`, mask(body));

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });

      const text = await response.text();

      log(
          `<-- ${response.status} ${method} ${url} (${Date.now() - start} ms)`,
          mask(parse(text))
      );

      // Toujours retourner la même structure, même pour HTTP 204.
      return {
        status: response.status,
        ok: response.ok,
        text,
      };
    } catch (e) {
      log(
          `xxx ${method} ${url} (${Date.now() - start} ms)`,
          String(e)
      );

      if (controller.signal.aborted) {
        throw new AppError({
          code: ErrorCode.TIMEOUT,
          message: `Le serveur met trop de temps à répondre (${this.baseUrl}).`,
        });
      }

      throw new AppError({
        code: ErrorCode.NETWORK,
        message: `Impossible de joindre le serveur (${this.baseUrl}).`,
      });
    } finally {
      clearTimeout(timer);
    }
  }
}
