
import { AppError, ErrorCode } from '../../core/error/AppError';
import { toAppError } from '../mapper/errorMapper';

/**
 * Point de passage unique des appels API :
 * - gère les réponses HTTP ;
 * - parse le JSON ;
 * - transforme les erreurs en AppError.
 */
export default class ApiCallHandler {
  constructor({ onUnauthorized } = {}) {
    this.onUnauthorized = onUnauthorized;
  }

  async execute(apiCall) {
    try {
      const response = await apiCall();

      if (!response) {
        throw new AppError({
          code: ErrorCode.UNKNOWN,
          message: 'Réponse du serveur invalide.',
        });
      }

      // HTTP 204 = succès sans contenu.
      // Aucun JSON ne doit être attendu.
      if (response.status === 204) {
        return null;
      }

      const json = parseJson(response.text);

      if (response.ok) {
        if (json === null) {
          throw new AppError({
            code: ErrorCode.UNKNOWN,
            message: 'Réponse du serveur illisible.',
            status: response.status,
          });
        }

        return json;
      }

      const error = toAppError(response.status, json);

      // Session expirée ou révoquée.
      if (error.code === ErrorCode.UNAUTHORIZED) {
        await this.onUnauthorized?.();
      }

      throw error;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError({
        code: ErrorCode.UNKNOWN,
        message: error?.message || 'Une erreur inattendue est survenue.',
      });
    }
  }
}

function parseJson(text) {
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
