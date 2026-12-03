import { AppError, ErrorCode } from '../../core/error/AppError';

/** ErrorResponse (API) -> AppError. `details` est absent quand la liste est vide. */
export const toAppError = (status, body) =>
  new AppError({
    status,
    code: body?.code ?? ErrorCode.UNKNOWN,
    message: body?.message ?? `Erreur serveur (${status}).`,
    details: body?.details ?? [],
  });
