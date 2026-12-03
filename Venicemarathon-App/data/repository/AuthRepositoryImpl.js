import AuthRepository from '../../domain/repository/AuthRepository';
import { createChangePasswordRequest } from '../dto/request/ChangePasswordRequest';
import { createForgotPasswordRequest } from '../dto/request/ForgotPasswordRequest';
import { createLoginRequest } from '../dto/request/LoginRequest';
import { createRegisterRequest } from '../dto/request/RegisterRequest';
import { createResetPasswordRequest } from '../dto/request/ResetPasswordRequest';
import { toSession, toStoredSession } from '../mapper/sessionMapper';
import { toUser } from '../mapper/userMapper';

export default class AuthRepositoryImpl extends AuthRepository {
  constructor(remoteDataSource, localDataSource) {
    super();
    this.remote = remoteDataSource;
    this.local = localDataSource;
  }

  async register(params) {
    const response = await this.remote.register(createRegisterRequest(params));
    return toUser(response.user);
  }

  async login(params) {
    const response = await this.remote.login(createLoginRequest(params));
    const session = toSession(response);
    await this.local.save(toStoredSession(session));
    return session;
  }

  async logout() {
    try {
      await this.remote.logout(); // révoque la session côté serveur
    } finally {
      await this.local.clear(); // l'utilisateur est déconnecté même hors ligne
    }
  }

  async forgotPassword(params) {
    const response = await this.remote.forgotPassword(createForgotPasswordRequest(params));
    return response.message;
  }

  async resetPassword(params) {
    const response = await this.remote.resetPassword(createResetPasswordRequest(params));
    await this.local.clear(); // le serveur révoque toutes les sessions
    return response.message;
  }

  async changePassword(params) {
    const response = await this.remote.changePassword(createChangePasswordRequest(params));
    return response.message;
  }

  async getSession() {
    const stored = await this.local.read();
    return stored ? toSession(stored) : null;
  }

  async clearSession() {
    await this.local.clear();
  }
}
