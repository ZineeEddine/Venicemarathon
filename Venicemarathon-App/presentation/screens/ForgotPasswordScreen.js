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

export default function ForgotPasswordScreen({ navigation }) {
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const message = await authUseCases.forgotPassword.execute({ email });
      Alert.alert(t('auth.requestSent'), message);
      navigation.navigate('ResetPassword');
    });

  return (
    <View style={[AuthStyles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={[AuthStyles.form, { backgroundColor: colors.card }]}>
        <Text style={[AuthStyles.title, { color: colors.primary }]}>{t('auth.forgotTitle')}</Text>
        <Text style={[AuthStyles.subtitle, { color: colors.subText }]}>{t('auth.forgotSubtitle')}</Text>

        <FormField
          label={t('auth.email')}
          placeholder={t('auth.emailPlaceholder')}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <FormError message={error} />
        <SubmitButton title={t('auth.send')} loading={loading} onPress={submit} />

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.navigate('ResetPassword')}>
          <Text style={[AuthStyles.secondaryButtonText, { color: colors.primary }]}>{t('auth.hasCode')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
