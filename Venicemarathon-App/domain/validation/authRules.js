// Mêmes règles que les validators Kotlin de l'API (AuthRules.kt).
import { AppError, ErrorCode } from '../../core/error/AppError';

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const normalizeEmail = (email) => email.trim().toLowerCase();

const utf8Length = (value) => unescape(encodeURIComponent(value)).length;

export function validate(block) {
  const errors = [];
  const check = (condition, field, message) => {
    if (!condition) errors.push({ field, message });
  };
  block(check);
  if (errors.length > 0) {
    throw new AppError({ code: ErrorCode.VALIDATION, message: 'Requête invalide', details: errors });
  }
}

export function checkEmail(check, email) {
  check(email.length <= 254 && EMAIL_REGEX.test(email), 'email', 'Email invalide.');
}

export function checkNewPassword(check, password, field = 'password') {
  check(password.length >= 8, field, 'Mot de passe : 8 caractères minimum.');
  check(utf8Length(password) <= 72, field, 'Mot de passe : 72 octets maximum.');
  check(/\p{L}/u.test(password) && /\p{Nd}/u.test(password), field, 'Mot de passe : au moins une lettre et un chiffre.');
}
