import { API_CONFIG } from '../core/config/apiConfig';
import HttpClient from '../core/network/HttpClient';

// AUTH
import AuthRemoteDataSourceImpl from '../data/datasource/AuthRemoteDataSourceImpl';
import SessionLocalDataSourceImpl from '../data/local/SessionLocalDataSourceImpl';
import ApiCallHandler from '../data/remote/ApiCallHandler';
import AuthApiService from '../data/remote/AuthApiService';
import AuthRepositoryImpl from '../data/repository/AuthRepositoryImpl';

// AUTH USE CASES
import ChangePasswordUseCase from '../domain/usecase/auth/ChangePasswordUseCase';
import ForgotPasswordUseCase from '../domain/usecase/auth/ForgotPasswordUseCase';
import LoginUseCase from '../domain/usecase/auth/LoginUseCase';
import LogoutUseCase from '../domain/usecase/auth/LogoutUseCase';
import RegisterUseCase from '../domain/usecase/auth/RegisterUseCase';
import ResetPasswordUseCase from '../domain/usecase/auth/ResetPasswordUseCase';
import RestoreSessionUseCase from '../domain/usecase/auth/RestoreSessionUseCase';

// RUN
import RunApiService from '../data/remote/RunApiService';
import RunRemoteDataSourceImpl from '../data/datasource/RunRemoteDataSourceImpl';
import RunRepositoryImpl from '../data/repository/RunRepositoryImpl';

// RUN USE CASES
import CreateRunUseCase from '../domain/usecase/run/CreateRunUseCase';
import GetRunsUseCase from '../domain/usecase/run/GetRunsUseCase';
import GetRunByIdUseCase from '../domain/usecase/run/GetRunByIdUseCase';
import DeleteRunUseCase from '../domain/usecase/run/DeleteRunUseCase';

// ==================================================
// SESSION
// ==================================================

const sessionLocal = new SessionLocalDataSourceImpl();

let sessionExpiredListener = null;

export function onSessionExpired(listener) {
  sessionExpiredListener = listener;

  return () => {
    sessionExpiredListener = null;
  };
}

// ==================================================
// HTTP CLIENT
// ==================================================

const httpClient = new HttpClient({
  ...API_CONFIG,
  tokenProvider: async () => (await sessionLocal.read())?.token ?? null,
});

// ==================================================
// API CALL HANDLER
// ==================================================

const apiCallHandler = new ApiCallHandler({
  onUnauthorized: async () => {
    await sessionLocal.clear();
    sessionExpiredListener?.();
  },
});

// ==================================================
// AUTH DEPENDENCIES
// ==================================================

const authApi = new AuthApiService(httpClient);

const authRemote = new AuthRemoteDataSourceImpl(
  authApi,
  apiCallHandler
);

const authRepository = new AuthRepositoryImpl(
  authRemote,
  sessionLocal
);

// ==================================================
// AUTH USE CASES
// ==================================================

export const authUseCases = {
  login: new LoginUseCase(authRepository),
  register: new RegisterUseCase(authRepository),
  logout: new LogoutUseCase(authRepository),
  forgotPassword: new ForgotPasswordUseCase(authRepository),
  resetPassword: new ResetPasswordUseCase(authRepository),
  changePassword: new ChangePasswordUseCase(authRepository),
  restoreSession: new RestoreSessionUseCase(authRepository),
};

// ==================================================
// RUN DEPENDENCIES
// ==================================================

const runApi = new RunApiService(httpClient);

const runRemote = new RunRemoteDataSourceImpl(
  runApi,
  apiCallHandler
);

const runRepository = new RunRepositoryImpl(runRemote);

// ==================================================
// RUN USE CASES
// ==================================================

export const runUseCases = {
  create: new CreateRunUseCase(runRepository),
  list: new GetRunsUseCase(runRepository),
  getById: new GetRunByIdUseCase(runRepository),
  delete: new DeleteRunUseCase(runRepository),
};



