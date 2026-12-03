/** Erreur unique remontée jusqu'à l'UI. Reprend le format ErrorResponse de l'API. */
export class AppError extends Error {
  constructor({ code, message, status = null, details = [] }) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details; // [{ field, message }]
  }
}

export const ErrorCode = {
  VALIDATION: 'VALIDATION_ERROR',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_ALREADY_USED: 'EMAIL_ALREADY_USED',
  WRONG_CURRENT_PASSWORD: 'WRONG_CURRENT_PASSWORD',
  INVALID_RESET_TOKEN: 'INVALID_RESET_TOKEN',
  UNAUTHORIZED: 'UNAUTHORIZED',
  NETWORK: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  UNKNOWN: 'UNKNOWN_ERROR',
};

/** Message affichable, avec le détail des champs en cas d'erreur de validation. */
export function toUserMessage(error) {
  if (!(error instanceof AppError)) return 'Une erreur inattendue est survenue.';
  if (error.details.length > 0) {
    return error.details.map((d) => d.message).join('\n');
  }
  return error.message;
}
