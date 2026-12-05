import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Text, View } from 'react-native';

import { authUseCases } from '../../di/container';
import AuthStyles from '../../styles/AuthStyles';
import FloatingBackButton from '../components/FloatingBackButton';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import useAsyncAction from '../hooks/useAsyncAction';

export default function ChangePasswordScreen({ navigation }) {
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const message = await authUseCases.changePassword.execute({ currentPassword, newPassword, confirmation });
      Alert.alert(t('auth.success'), message);
      navigation.goBack();
    });

  return (
    <View style={[AuthStyles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={[AuthStyles.form, { backgroundColor: colors.card }]}>
        <Text style={[AuthStyles.title, { color: colors.primary }]}>{t('auth.changePasswordTitle')}</Text>
        <Text style={[AuthStyles.subtitle, { color: colors.subText }]}>{t('auth.changePasswordSubtitle')}</Text>

        <FormField label={t('auth.currentPassword')} placeholder={t('auth.currentPasswordPlaceholder')} secureTextEntry autoCapitalize="none" value={currentPassword} onChangeText={setCurrentPassword} />
        <FormField label={t('auth.newPassword')} placeholder={t('auth.newPasswordPlaceholder')} secureTextEntry autoCapitalize="none" value={newPassword} onChangeText={setNewPassword} />
        <FormField label={t('auth.confirmation')} placeholder={t('auth.confirmPasswordPlaceholder')} secureTextEntry autoCapitalize="none" value={confirmation} onChangeText={setConfirmation} />

        <FormError message={error} />
        <SubmitButton title={t('auth.save')} loading={loading} onPress={submit} />
      </View>
    </View>
  );
}
