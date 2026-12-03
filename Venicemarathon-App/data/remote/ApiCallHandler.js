import { AppError, ErrorCode } from '../../core/error/AppError';
import { toAppError } from '../mapper/errorMapper';

/** Point de passage unique des appels : parse le JSON et transforme les échecs en AppError. */
export default class ApiCallHandler {
  constructor({ onUnauthorized } = {}) {
    this.onUnauthorized = onUnauthorized;
  }

  async execute(apiCall) {
    const response = await apiCall();
    const json = parseJson(response.text);

    if (response.ok) {
      if (json === null) {
        throw new AppError({ code: ErrorCode.UNKNOWN, message: 'Réponse du serveur illisible.', status: response.status });
      }
      return json;
    }

    const error = toAppError(response.status, json);
    // UNAUTHORIZED = session expirée ou révoquée (différent de INVALID_CREDENTIALS au login).
    if (error.code === ErrorCode.UNAUTHORIZED) await this.onUnauthorized?.();
    throw error;
  }
}

function parseJson(text) {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}
