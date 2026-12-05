import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Text, TouchableOpacity, View } from 'react-native';

import { authUseCases } from '../../di/container';
import AuthStyles from '../../styles/AuthStyles';
import FloatingBackButton from '../components/FloatingBackButton';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import useAsyncAction from '../hooks/useAsyncAction';

export default function RegisterScreen({ navigation }) {
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const user = await authUseCases.register.execute({ email, password, displayName });
      Alert.alert(t('auth.accountCreatedTitle'), t('auth.accountCreatedMessage'));
      navigation.popTo('Login', { email: user.email });
    });

  return (
    <View style={[AuthStyles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={[AuthStyles.form, { backgroundColor: colors.card }]}>
        <Text style={[AuthStyles.title, { color: colors.primary }]}>{t('auth.registerTitle')}</Text>
        <Text style={[AuthStyles.subtitle, { color: colors.subText }]}>{t('auth.registerSubtitle')}</Text>

        <FormField
          label={t('auth.fullName')}
          placeholder={t('auth.fullNamePlaceholder')}
          autoCapitalize="words"
          maxLength={50}
          value={displayName}
          onChangeText={setDisplayName}
        />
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
          placeholder={t('auth.registerPasswordPlaceholder')}
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />

        <FormError message={error} />
        <SubmitButton title={t('auth.registerButton')} loading={loading} onPress={submit} />

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.popTo('Login')}>
          <Text style={[AuthStyles.secondaryButtonText, { color: colors.primary }]}>{t('auth.hasAccount')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
