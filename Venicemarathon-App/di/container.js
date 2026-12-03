import { API_CONFIG } from '../core/config/apiConfig';
import HttpClient from '../core/network/HttpClient';
import AuthRemoteDataSourceImpl from '../data/datasource/AuthRemoteDataSourceImpl';
import SessionLocalDataSourceImpl from '../data/local/SessionLocalDataSourceImpl';
import ApiCallHandler from '../data/remote/ApiCallHandler';
import AuthApiService from '../data/remote/AuthApiService';
import AuthRepositoryImpl from '../data/repository/AuthRepositoryImpl';
import ChangePasswordUseCase from '../domain/usecase/auth/ChangePasswordUseCase';
import ForgotPasswordUseCase from '../domain/usecase/auth/ForgotPasswordUseCase';
import LoginUseCase from '../domain/usecase/auth/LoginUseCase';
import LogoutUseCase from '../domain/usecase/auth/LogoutUseCase';
import RegisterUseCase from '../domain/usecase/auth/RegisterUseCase';
import ResetPasswordUseCase from '../domain/usecase/auth/ResetPasswordUseCase';
import RestoreSessionUseCase from '../domain/usecase/auth/RestoreSessionUseCase';

// Injection de dépendances manuelle (équivalent de AuthDependencies.kt).
const sessionLocal = new SessionLocalDataSourceImpl();

let sessionExpiredListener = null;
export function onSessionExpired(listener) {
  sessionExpiredListener = listener;
  return () => {
    sessionExpiredListener = null;
  };
}

const httpClient = new HttpClient({
  ...API_CONFIG,
  tokenProvider: async () => (await sessionLocal.read())?.token ?? null,
});

const apiCallHandler = new ApiCallHandler({
  onUnauthorized: async () => {
    await sessionLocal.clear();
    sessionExpiredListener?.();
  },
});

const authRepository = new AuthRepositoryImpl(
  new AuthRemoteDataSourceImpl(new AuthApiService(httpClient), apiCallHandler),
  sessionLocal,
);

export const authUseCases = {
  login: new LoginUseCase(authRepository),
  register: new RegisterUseCase(authRepository),
  logout: new LogoutUseCase(authRepository),
  forgotPassword: new ForgotPasswordUseCase(authRepository),
  resetPassword: new ResetPasswordUseCase(authRepository),
  changePassword: new ChangePasswordUseCase(authRepository),
  restoreSession: new RestoreSessionUseCase(authRepository),
};
