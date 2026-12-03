import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AppError, ErrorCode } from '../../core/error/AppError';
import { authUseCases } from '../../di/container';
import { useAuth } from '../../presentation/context/AuthContext';
import ChangePasswordScreen from '../../presentation/screens/ChangePasswordScreen';
import ForgotPasswordScreen from '../../presentation/screens/ForgotPasswordScreen';
import LoginScreen from '../../presentation/screens/LoginScreen';
import RegisterScreen from '../../presentation/screens/RegisterScreen';
import ResetPasswordScreen from '../../presentation/screens/ResetPasswordScreen';
import SettingsView from '../../presentation/components/SettingsView';

jest.mock('../../di/container', () => ({
  authUseCases: {
    register: { execute: jest.fn() },
    forgotPassword: { execute: jest.fn() },
    resetPassword: { execute: jest.fn() },
    changePassword: { execute: jest.fn() },
  },
  onSessionExpired: jest.fn(() => jest.fn()),
}));

jest.mock('../../presentation/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

const makeNavigation = () => ({
  navigate: jest.fn(),
  popTo: jest.fn(),
  goBack: jest.fn(),
});

describe('Auth Screens & Logout Trigger', () => {
  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('LoginScreen', () => {
    test('pre-fills email from route params, submits credentials, and navigates to auth links', async () => {
      const loginMock = jest.fn().mockResolvedValue(undefined);
      useAuth.mockReturnValue({ login: loginMock });
      const navigation = makeNavigation();

      await render(
        <LoginScreen
          navigation={navigation}
          route={{ params: { email: 'registered@venice.it' } }}
        />,
      );

      const emailInput = screen.getByPlaceholderText('Votre adresse email');
      expect(emailInput.props.value).toBe('registered@venice.it');

      await fireEvent.changeText(screen.getByPlaceholderText('Votre mot de passe'), 'Password1');
      await fireEvent.press(screen.getByText('Se connecter'));

      await waitFor(() => {
        expect(loginMock).toHaveBeenCalledWith({
          email: 'registered@venice.it',
          password: 'Password1',
        });
      });

      await fireEvent.press(screen.getByText('Mot de passe oublié ?'));
      expect(navigation.navigate).toHaveBeenCalledWith('ForgotPassword');

      await fireEvent.press(screen.getByText('Créer un compte'));
      expect(navigation.navigate).toHaveBeenCalledWith('Register');
    });

    test('displays error message when login rejects with AppError', async () => {
      const loginMock = jest.fn().mockRejectedValue(
        new AppError({
          code: ErrorCode.INVALID_CREDENTIALS,
          message: 'Email ou mot de passe incorrect.',
        }),
      );
      useAuth.mockReturnValue({ login: loginMock });

      await render(<LoginScreen navigation={makeNavigation()} route={{}} />);

      await fireEvent.changeText(screen.getByPlaceholderText('Votre adresse email'), 'marco@venice.it');
      await fireEvent.changeText(screen.getByPlaceholderText('Votre mot de passe'), 'Wrong123');
      await fireEvent.press(screen.getByText('Se connecter'));

      await waitFor(() => {
        expect(screen.getByText('Email ou mot de passe incorrect.')).toBeTruthy();
      });
    });
  });

  describe('RegisterScreen', () => {
    test('registers user, alerts, and pops back to Login with normalized email', async () => {
      const navigation = makeNavigation();
      authUseCases.register.execute.mockResolvedValue({
        id: 1,
        email: 'marco@venice.it',
        displayName: 'Marco',
      });

      await render(<RegisterScreen navigation={navigation} />);

      await fireEvent.changeText(screen.getByPlaceholderText('Votre nom complet'), 'Marco');
      await fireEvent.changeText(screen.getByPlaceholderText('Votre adresse email'), 'Marco@Venice.it');
      await fireEvent.changeText(
        screen.getByPlaceholderText('8 caractères, 1 lettre, 1 chiffre'),
        'Password1',
      );
      await fireEvent.press(screen.getByText('Créer mon compte'));

      await waitFor(() => {
        expect(authUseCases.register.execute).toHaveBeenCalledWith({
          displayName: 'Marco',
          email: 'Marco@Venice.it',
          password: 'Password1',
        });
      });

      expect(Alert.alert).toHaveBeenCalledWith('Compte créé', 'Tu peux maintenant te connecter.');
      expect(navigation.popTo).toHaveBeenCalledWith('Login', { email: 'marco@venice.it' });
    });

    test('shows validation error and allows navigating back to Login', async () => {
      const navigation = makeNavigation();
      authUseCases.register.execute.mockRejectedValue(
        new AppError({
          code: ErrorCode.EMAIL_ALREADY_USED,
          message: 'Cet email est déjà utilisé.',
        }),
      );

      await render(<RegisterScreen navigation={navigation} />);
      await fireEvent.press(screen.getByText('Créer mon compte'));

      await waitFor(() => {
        expect(screen.getByText('Cet email est déjà utilisé.')).toBeTruthy();
      });

      await fireEvent.press(screen.getByText('Déjà un compte ? Se connecter'));
      expect(navigation.popTo).toHaveBeenCalledWith('Login');
    });
  });

  describe('ForgotPasswordScreen', () => {
    test('submits email, alerts message, and navigates to ResetPassword', async () => {
      const navigation = makeNavigation();
      authUseCases.forgotPassword.execute.mockResolvedValue('Code envoyé par email.');

      await render(<ForgotPasswordScreen navigation={navigation} />);

      await fireEvent.changeText(screen.getByPlaceholderText('Votre adresse email'), 'marco@venice.it');
      await fireEvent.press(screen.getByText('Envoyer'));

      await waitFor(() => {
        expect(authUseCases.forgotPassword.execute).toHaveBeenCalledWith({
          email: 'marco@venice.it',
        });
      });
      expect(Alert.alert).toHaveBeenCalledWith('Demande envoyée', 'Code envoyé par email.');
      expect(navigation.navigate).toHaveBeenCalledWith('ResetPassword');

      await fireEvent.press(screen.getByText("J'ai déjà un code"));
      expect(navigation.navigate).toHaveBeenCalledWith('ResetPassword');
    });
  });

  describe('ResetPasswordScreen', () => {
    test('submits reset token and passwords, alerts, and pops to Login', async () => {
      const navigation = makeNavigation();
      authUseCases.resetPassword.execute.mockResolvedValue('Mot de passe réinitialisé.');

      await render(<ResetPasswordScreen navigation={navigation} />);

      await fireEvent.changeText(screen.getByPlaceholderText('Code de réinitialisation'), 'CODE123');
      await fireEvent.changeText(screen.getByPlaceholderText('Nouveau mot de passe'), 'NewPass1');
      await fireEvent.changeText(screen.getByPlaceholderText('Confirmer le mot de passe'), 'NewPass1');
      await fireEvent.press(screen.getAllByText('Réinitialiser')[1]);

      await waitFor(() => {
        expect(authUseCases.resetPassword.execute).toHaveBeenCalledWith({
          token: 'CODE123',
          newPassword: 'NewPass1',
          confirmation: 'NewPass1',
        });
      });
      expect(Alert.alert).toHaveBeenCalledWith('Succès', 'Mot de passe réinitialisé.');
      expect(navigation.popTo).toHaveBeenCalledWith('Login');
    });
  });

  describe('ChangePasswordScreen', () => {
    test('submits password change, alerts, and navigates back', async () => {
      const navigation = makeNavigation();
      authUseCases.changePassword.execute.mockResolvedValue('Mot de passe modifié.');

      await render(<ChangePasswordScreen navigation={navigation} />);

      await fireEvent.changeText(screen.getByPlaceholderText('Mot de passe actuel'), 'OldPass1');
      await fireEvent.changeText(screen.getByPlaceholderText('Nouveau mot de passe'), 'NewPass2');
      await fireEvent.changeText(screen.getByPlaceholderText('Confirmer le mot de passe'), 'NewPass2');
      await fireEvent.press(screen.getByText('Enregistrer'));

      await waitFor(() => {
        expect(authUseCases.changePassword.execute).toHaveBeenCalledWith({
          currentPassword: 'OldPass1',
          newPassword: 'NewPass2',
          confirmation: 'NewPass2',
        });
      });
      expect(Alert.alert).toHaveBeenCalledWith('Succès', 'Mot de passe modifié.');
      expect(navigation.goBack).toHaveBeenCalledTimes(1);
    });
  });

  describe('SettingsView logout action', () => {
    test('calls onLogout when pressing Se déconnecter', async () => {
      const onLogout = jest.fn();
      await render(
        <SettingsView onLanguage={jest.fn()} onPassword={jest.fn()} onLogout={onLogout} />,
      );

      await fireEvent.press(screen.getByText('Se déconnecter'));
      expect(onLogout).toHaveBeenCalledTimes(1);
    });
  });
});
