import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Text, TouchableOpacity, View } from 'react-native';

import AuthStyles from '../../styles/AuthStyles';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import FloatingThemeButton from '../components/FloatingThemeButton';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import useAsyncAction from '../hooks/useAsyncAction';

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error, run } = useAsyncAction();

  // Email pré-rempli au retour de l'inscription
  useEffect(() => {
    if (route.params?.email) setEmail(route.params.email);
  }, [route.params?.email]);

  // Pas de navigation.replace('Main') : App.js bascule seul quand la session existe.
  const submit = () => run(() => login({ email, password }));

  return (
    <View style={[AuthStyles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <FloatingThemeButton />

      <View style={[AuthStyles.form, { backgroundColor: colors.card }]}>
        <Text style={[AuthStyles.title, { color: colors.primary }]}>{t('auth.welcome')}</Text>
        <Text style={[AuthStyles.title, { color: colors.primary }]}>{t('auth.appTitle')}</Text>
        <Text style={[AuthStyles.subtitle, { color: colors.subText }]}>{t('auth.loginSubtitle')}</Text>

        <FormField
          label={t('auth.email')}
          placeholder={t('auth.emailPlaceholder')}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <FormField
          label={t('auth.password')}
          placeholder={t('auth.passwordPlaceholder')}
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />

        <FormError message={error} />
        <SubmitButton title={t('auth.loginButton')} loading={loading} onPress={submit} />

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={[AuthStyles.secondaryButtonText, { color: colors.primary }]}>{t('auth.forgotPassword')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.navigate('Register')}>
          <Text style={[AuthStyles.secondaryButtonText, { color: colors.primary }]}>{t('auth.createAccount')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
